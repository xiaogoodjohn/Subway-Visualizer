import { LineDataSchema, type LineData } from '@subway/shared';

export type MergeCollection =
  | 'root'
  | 'stations'
  | 'segments'
  | 'facilities'
  | 'depots'
  | 'customTracks';

export interface MergeConflict {
  collection: MergeCollection;
  itemId?: string;
  field?: string;
  localValue: unknown;
  seedValue: unknown;
  resolution: 'kept-local';
}

export interface MergeLineResult {
  data: LineData;
  changed: boolean;
  seedChangesApplied: number;
  localEditsPreserved: number;
  conflicts: MergeConflict[];
}

export interface LineDiffEntry {
  collection: MergeCollection;
  kind: 'added' | 'removed' | 'changed';
  itemId?: string;
  field?: string;
  seedValue?: unknown;
  localValue?: unknown;
}

type IdCollection = Exclude<MergeCollection, 'root'>;

const ID_COLLECTIONS: readonly IdCollection[] = [
  'stations',
  'segments',
  'facilities',
  'depots',
  'customTracks',
];

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (a === null || b === null || a === undefined || b === undefined) {
    return a === b;
  }
  if (typeof a !== typeof b) return false;

  if (Array.isArray(a)) {
    if (!Array.isArray(b) || a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (!deepEqual(a[i], b[i])) return false;
    }
    return true;
  }

  if (isPlainObject(a) && isPlainObject(b)) {
    const keysA = Object.keys(a).filter((k) => a[k] !== undefined);
    const keysB = Object.keys(b).filter((k) => b[k] !== undefined);
    if (keysA.length !== keysB.length) return false;
    for (const key of keysA) {
      if (!Object.prototype.hasOwnProperty.call(b, key)) return false;
      if (!deepEqual(a[key], b[key])) return false;
    }
    return true;
  }

  return false;
}

function cloneValue<T>(value: T): T {
  return value === undefined ? value : structuredClone(value);
}

interface MergeCounters {
  seedChangesApplied: number;
  localEditsPreserved: number;
}

function threeWayScalar(
  baseVal: unknown,
  localVal: unknown,
  seedVal: unknown,
  collection: MergeCollection,
  itemId: string | undefined,
  field: string,
  conflicts: MergeConflict[],
  counters: MergeCounters,
): unknown {
  const seedChanged = !deepEqual(baseVal, seedVal);
  const localChanged = !deepEqual(baseVal, localVal);

  if (!seedChanged && !localChanged) {
    return cloneValue(localVal);
  }
  if (!seedChanged) {
    counters.localEditsPreserved++;
    return cloneValue(localVal);
  }
  if (!localChanged) {
    counters.seedChangesApplied++;
    return cloneValue(seedVal);
  }
  if (deepEqual(localVal, seedVal)) {
    return cloneValue(localVal);
  }

  counters.localEditsPreserved++;
  conflicts.push({
    collection,
    itemId,
    field,
    localValue: cloneValue(localVal),
    seedValue: cloneValue(seedVal),
    resolution: 'kept-local',
  });
  return cloneValue(localVal);
}

function mergeObjectFields(
  baseObj: Record<string, unknown>,
  localObj: Record<string, unknown>,
  seedObj: Record<string, unknown>,
  collection: MergeCollection,
  itemId: string | undefined,
  conflicts: MergeConflict[],
  counters: MergeCounters,
  prefix = '',
): Record<string, unknown> {
  const keys = new Set([
    ...Object.keys(baseObj),
    ...Object.keys(localObj),
    ...Object.keys(seedObj),
  ]);
  const out: Record<string, unknown> = {};

  for (const key of keys) {
    const bVal = baseObj[key];
    const lVal = localObj[key];
    const sVal = seedObj[key];
    const fieldPath = prefix ? `${prefix}.${key}` : key;

    if (
      key === 'anchor' &&
      isPlainObject(bVal) &&
      isPlainObject(lVal) &&
      isPlainObject(sVal) &&
      bVal.type === lVal.type &&
      bVal.type === sVal.type
    ) {
      out[key] = mergeObjectFields(
        bVal,
        lVal,
        sVal,
        collection,
        itemId,
        conflicts,
        counters,
        fieldPath,
      );
      continue;
    }

    if (
      key === 'throughTrack' &&
      isPlainObject(bVal) &&
      isPlainObject(lVal) &&
      isPlainObject(sVal)
    ) {
      out[key] = mergeObjectFields(
        bVal,
        lVal,
        sVal,
        collection,
        itemId,
        conflicts,
        counters,
        fieldPath,
      );
      continue;
    }

    const resolved = threeWayScalar(
      bVal,
      lVal,
      sVal,
      collection,
      itemId,
      fieldPath,
      conflicts,
      counters,
    );
    if (resolved !== undefined) {
      out[key] = resolved;
    }
  }

  return out;
}

function mergeCollectionItem<T extends { id: string }>(
  collection: IdCollection,
  baseItem: T | undefined,
  localItem: T,
  seedItem: T,
  conflicts: MergeConflict[],
  counters: MergeCounters,
): T {
  if (!baseItem) {
    if (deepEqual(localItem, seedItem)) {
      return cloneValue(localItem);
    }
    counters.localEditsPreserved++;
    conflicts.push({
      collection,
      itemId: localItem.id,
      localValue: cloneValue(localItem),
      seedValue: cloneValue(seedItem),
      resolution: 'kept-local',
    });
    return cloneValue(localItem);
  }

  if (deepEqual(baseItem, seedItem)) {
    if (!deepEqual(baseItem, localItem)) counters.localEditsPreserved++;
    return cloneValue(localItem);
  }
  if (deepEqual(baseItem, localItem)) {
    counters.seedChangesApplied++;
    return cloneValue(seedItem);
  }
  if (deepEqual(localItem, seedItem)) {
    return cloneValue(localItem);
  }

  // Discriminated union guard for facilities when kind changed on either side
  if (collection === 'facilities') {
    const bKind = (baseItem as Record<string, unknown>).kind;
    const lKind = (localItem as Record<string, unknown>).kind;
    const sKind = (seedItem as Record<string, unknown>).kind;
    if (bKind !== lKind || bKind !== sKind) {
      counters.localEditsPreserved++;
      conflicts.push({
        collection,
        itemId: localItem.id,
        field: 'kind',
        localValue: cloneValue(localItem),
        seedValue: cloneValue(seedItem),
        resolution: 'kept-local',
      });
      return cloneValue(localItem);
    }
  }

  return mergeObjectFields(
    baseItem as Record<string, unknown>,
    localItem as Record<string, unknown>,
    seedItem as Record<string, unknown>,
    collection,
    localItem.id,
    conflicts,
    counters,
  ) as T;
}

function sameIdOrder(a: readonly { id: string }[], b: readonly { id: string }[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i].id !== b[i].id) return false;
  }
  return true;
}

function sameRelativeOrder(
  seqA: readonly { id: string }[],
  seqB: readonly { id: string }[],
  commonSet: Set<string>,
): boolean {
  const aIds = seqA.filter((x) => commonSet.has(x.id)).map((x) => x.id);
  const bIds = seqB.filter((x) => commonSet.has(x.id)).map((x) => x.id);
  if (aIds.length !== bIds.length) return false;
  for (let i = 0; i < aIds.length; i++) {
    if (aIds[i] !== bIds[i]) return false;
  }
  return true;
}

function mergeCollection<T extends { id: string }>(
  collection: IdCollection,
  baseList: readonly T[],
  localList: readonly T[],
  seedList: readonly T[],
  conflicts: MergeConflict[],
  counters: MergeCounters,
): T[] {
  const baseMap = new Map(baseList.map((item) => [item.id, item]));
  const localMap = new Map(localList.map((item) => [item.id, item]));
  const seedMap = new Map(seedList.map((item) => [item.id, item]));

  // When seed kept the exact same item ID sequence as base, preserve local ordering directly.
  if (sameIdOrder(baseList, seedList)) {
    const result: T[] = [];
    for (const localItem of localList) {
      const baseItem = baseMap.get(localItem.id);
      const seedItem = seedMap.get(localItem.id);
      if (seedItem) {
        result.push(
          mergeCollectionItem(collection, baseItem, localItem, seedItem, conflicts, counters),
        );
      } else {
        counters.localEditsPreserved++;
        result.push(cloneValue(localItem));
      }
    }
    // Any item deleted in local (present in base & seed, absent in local) stays deleted.
    for (const baseItem of baseList) {
      if (!localMap.has(baseItem.id)) {
        const seedItem = seedMap.get(baseItem.id);
        if (seedItem) {
          counters.localEditsPreserved++;
          if (!deepEqual(baseItem, seedItem)) {
            conflicts.push({
              collection,
              itemId: seedItem.id,
              localValue: undefined,
              seedValue: cloneValue(seedItem),
              resolution: 'kept-local',
            });
          }
        }
      }
    }
    return result;
  }

  // Check whether local reordered common items relative to base.
  const commonIds = new Set(
    baseList.filter((b) => localMap.has(b.id) && seedMap.has(b.id)).map((b) => b.id),
  );
  const localReordered = !sameRelativeOrder(baseList, localList, commonIds);

  if (localReordered) {
    // Preserve local ordering of surviving/kept items, then splice newly added seed items near their seed predecessor.
    const result: T[] = [];
    for (const localItem of localList) {
      const baseItem = baseMap.get(localItem.id);
      const seedItem = seedMap.get(localItem.id);
      if (seedItem) {
        result.push(
          mergeCollectionItem(collection, baseItem, localItem, seedItem, conflicts, counters),
        );
      } else if (!baseItem) {
        counters.localEditsPreserved++;
        result.push(cloneValue(localItem));
      } else if (deepEqual(baseItem, localItem)) {
        counters.seedChangesApplied++;
      } else {
        counters.localEditsPreserved++;
        conflicts.push({
          collection,
          itemId: localItem.id,
          localValue: cloneValue(localItem),
          seedValue: undefined,
          resolution: 'kept-local',
        });
        result.push(cloneValue(localItem));
      }
    }
    for (const baseItem of baseList) {
      if (!localMap.has(baseItem.id)) {
        const seedItem = seedMap.get(baseItem.id);
        if (seedItem) {
          counters.localEditsPreserved++;
          if (!deepEqual(baseItem, seedItem)) {
            conflicts.push({
              collection,
              itemId: seedItem.id,
              localValue: undefined,
              seedValue: cloneValue(seedItem),
              resolution: 'kept-local',
            });
          }
        }
      }
    }
    for (let i = 0; i < seedList.length; i++) {
      const seedItem = seedList[i];
      if (baseMap.has(seedItem.id) || localMap.has(seedItem.id)) continue;
      counters.seedChangesApplied++;
      let insertAt = 0;
      for (let j = i - 1; j >= 0; j--) {
        const prevId = seedList[j].id;
        const foundIdx = result.findIndex((item) => item.id === prevId);
        if (foundIdx !== -1) {
          insertAt = foundIdx + 1;
          break;
        }
      }
      result.splice(insertAt, 0, cloneValue(seedItem));
    }
    return result;
  }

  // Seed added, removed, or reordered IDs while local kept base order: start from seed order, then splice kept local-only items.
  const result: T[] = [];
  for (const seedItem of seedList) {
    const baseItem = baseMap.get(seedItem.id);
    const localItem = localMap.get(seedItem.id);

    if (localItem) {
      result.push(
        mergeCollectionItem(collection, baseItem, localItem, seedItem, conflicts, counters),
      );
    } else if (baseItem) {
      // Deleted locally while present in base & seed
      counters.localEditsPreserved++;
      if (!deepEqual(baseItem, seedItem)) {
        conflicts.push({
          collection,
          itemId: seedItem.id,
          localValue: undefined,
          seedValue: cloneValue(seedItem),
          resolution: 'kept-local',
        });
      }
    } else {
      // Added by seed
      counters.seedChangesApplied++;
      result.push(cloneValue(seedItem));
    }
  }

  // Handle items present in local but absent from seed (local additions or seed deletions)
  for (let i = 0; i < localList.length; i++) {
    const localItem = localList[i];
    if (seedMap.has(localItem.id)) continue;

    const baseItem = baseMap.get(localItem.id);
    let keepItem = false;
    if (!baseItem) {
      // Added locally
      counters.localEditsPreserved++;
      keepItem = true;
    } else if (deepEqual(baseItem, localItem)) {
      // Untouched locally, deleted in seed
      counters.seedChangesApplied++;
    } else {
      // Modified locally, deleted in seed -> keep local and record conflict
      counters.localEditsPreserved++;
      conflicts.push({
        collection,
        itemId: localItem.id,
        localValue: cloneValue(localItem),
        seedValue: undefined,
        resolution: 'kept-local',
      });
      keepItem = true;
    }

    if (keepItem) {
      let insertAt = 0;
      for (let j = i - 1; j >= 0; j--) {
        const prevId = localList[j].id;
        const foundIdx = result.findIndex((item) => item.id === prevId);
        if (foundIdx !== -1) {
          insertAt = foundIdx + 1;
          break;
        }
      }
      result.splice(insertAt, 0, cloneValue(localItem));
    }
  }

  return result;
}

export function mergeLineData(
  base: LineData,
  local: LineData,
  seed: LineData,
): MergeLineResult {
  if (deepEqual(base, seed)) {
    return {
      data: cloneValue(local),
      changed: false,
      seedChangesApplied: 0,
      localEditsPreserved: 0,
      conflicts: [],
    };
  }
  if (deepEqual(base, local)) {
    const parsedSeed = LineDataSchema.parse(seed);
    return {
      data: parsedSeed,
      changed: !deepEqual(local, parsedSeed),
      seedChangesApplied: 1,
      localEditsPreserved: 0,
      conflicts: [],
    };
  }

  const conflicts: MergeConflict[] = [];
  const counters: MergeCounters = { seedChangesApplied: 0, localEditsPreserved: 0 };

  const topology = threeWayScalar(
    base.topology,
    local.topology,
    seed.topology,
    'root',
    undefined,
    'topology',
    conflicts,
    counters,
  ) as LineData['topology'];

  let directions: LineData['directions'];
  if (
    isPlainObject(base.directions) &&
    isPlainObject(local.directions) &&
    isPlainObject(seed.directions)
  ) {
    directions = mergeObjectFields(
      base.directions,
      local.directions,
      seed.directions,
      'root',
      undefined,
      conflicts,
      counters,
      'directions',
    ) as LineData['directions'];
  } else {
    directions = threeWayScalar(
      base.directions,
      local.directions,
      seed.directions,
      'root',
      undefined,
      'directions',
      conflicts,
      counters,
    ) as LineData['directions'];
  }

  const mergedStations = mergeCollection(
    'stations',
    base.stations,
    local.stations,
    seed.stations,
    conflicts,
    counters,
  );
  const mergedStationIds = new Set(mergedStations.map((s) => s.id));
  const localStationIds = new Set(local.stations.map((s) => s.id));

  const mergedSegments = mergeCollection(
    'segments',
    base.segments,
    local.segments,
    seed.segments,
    conflicts,
    counters,
  ).filter((seg) => {
    const valid = mergedStationIds.has(seg.source) && mergedStationIds.has(seg.target);
    if (!valid) {
      conflicts.push({
        collection: 'segments',
        itemId: seg.id,
        localValue: undefined,
        seedValue: cloneValue(seg),
        resolution: 'kept-local',
      });
    }
    return valid;
  });

  const mergedFacilities = mergeCollection(
    'facilities',
    base.facilities,
    local.facilities,
    seed.facilities,
    conflicts,
    counters,
  ).filter((fac) => {
    const valid = mergedStationIds.has(fac.stationId);
    if (!valid) {
      conflicts.push({
        collection: 'facilities',
        itemId: fac.id,
        localValue: undefined,
        seedValue: cloneValue(fac),
        resolution: 'kept-local',
      });
    }
    return valid;
  });
  const mergedFacilityIds = new Set(mergedFacilities.map((f) => f.id));

  const mergedDepots = mergeCollection(
    'depots',
    base.depots,
    local.depots,
    seed.depots,
    conflicts,
    counters,
  ).filter((dep) => {
    const valid =
      dep.anchor.type === 'station'
        ? mergedStationIds.has(dep.anchor.stationId)
        : mergedFacilityIds.has(dep.anchor.facilityId);
    if (!valid) {
      conflicts.push({
        collection: 'depots',
        itemId: dep.id,
        localValue: undefined,
        seedValue: cloneValue(dep),
        resolution: 'kept-local',
      });
    }
    return valid;
  });

  const mergedCustomTracks = mergeCollection(
    'customTracks',
    base.customTracks,
    local.customTracks,
    seed.customTracks,
    conflicts,
    counters,
  ).filter((ct) => {
    const valid = ct.points.every((pt) => mergedStationIds.has(pt.stationId));
    if (!valid && localStationIds.size > 0) {
      conflicts.push({
        collection: 'customTracks',
        itemId: ct.id,
        localValue: undefined,
        seedValue: cloneValue(ct),
        resolution: 'kept-local',
      });
    }
    return valid;
  });

  const candidate: Record<string, unknown> = {
    topology,
    ...(directions !== undefined ? { directions } : {}),
    stations: mergedStations,
    segments: mergedSegments,
    facilities: mergedFacilities,
    depots: mergedDepots,
    customTracks: mergedCustomTracks,
  };

  const validated = LineDataSchema.safeParse(candidate);
  if (validated.success) {
    return {
      data: validated.data,
      changed: !deepEqual(local, validated.data),
      seedChangesApplied: counters.seedChangesApplied,
      localEditsPreserved: counters.localEditsPreserved,
      conflicts,
    };
  }

  // Safe fallback if a merged item violated Zod validation
  const fallback = LineDataSchema.parse(local);
  conflicts.push({
    collection: 'root',
    field: 'schemaValidation',
    localValue: 'kept-local-fallback',
    seedValue: validated.error.issues.map((issue) => issue.message).join('; '),
    resolution: 'kept-local',
  });
  return {
    data: fallback,
    changed: false,
    seedChangesApplied: 0,
    localEditsPreserved: counters.localEditsPreserved + 1,
    conflicts,
  };
}

function collectObjectDiffs(
  collection: MergeCollection,
  itemId: string | undefined,
  seedObj: Record<string, unknown>,
  localObj: Record<string, unknown>,
  entries: LineDiffEntry[],
  prefix = '',
): void {
  const keys = new Set([...Object.keys(seedObj), ...Object.keys(localObj)]);
  for (const key of keys) {
    const sVal = seedObj[key];
    const lVal = localObj[key];
    if (deepEqual(sVal, lVal)) continue;
    const fieldPath = prefix ? `${prefix}.${key}` : key;

    if (
      (key === 'anchor' || key === 'throughTrack' || key === 'directions') &&
      isPlainObject(sVal) &&
      isPlainObject(lVal)
    ) {
      collectObjectDiffs(collection, itemId, sVal, lVal, entries, fieldPath);
      continue;
    }

    entries.push({
      collection,
      kind: 'changed',
      itemId,
      field: fieldPath,
      seedValue: sVal,
      localValue: lVal,
    });
  }
}

export function diffLineData(seed: LineData, local: LineData): LineDiffEntry[] {
  const entries: LineDiffEntry[] = [];

  if (seed.topology !== local.topology) {
    entries.push({
      collection: 'root',
      kind: 'changed',
      field: 'topology',
      seedValue: seed.topology,
      localValue: local.topology,
    });
  }

  if (!deepEqual(seed.directions, local.directions)) {
    if (isPlainObject(seed.directions) && isPlainObject(local.directions)) {
      collectObjectDiffs(
        'root',
        undefined,
        seed.directions,
        local.directions,
        entries,
        'directions',
      );
    } else {
      entries.push({
        collection: 'root',
        kind: 'changed',
        field: 'directions',
        seedValue: seed.directions,
        localValue: local.directions,
      });
    }
  }

  for (const collection of ID_COLLECTIONS) {
    const seedList = seed[collection] as Array<{ id: string }>;
    const localList = local[collection] as Array<{ id: string }>;
    const seedMap = new Map(seedList.map((item) => [item.id, item]));
    const localMap = new Map(localList.map((item) => [item.id, item]));

    for (const localItem of localList) {
      const seedItem = seedMap.get(localItem.id);
      if (!seedItem) {
        entries.push({
          collection,
          kind: 'added',
          itemId: localItem.id,
          localValue: cloneValue(localItem),
        });
      } else if (!deepEqual(seedItem, localItem)) {
        collectObjectDiffs(
          collection,
          localItem.id,
          seedItem as Record<string, unknown>,
          localItem as Record<string, unknown>,
          entries,
        );
      }
    }

    for (const seedItem of seedList) {
      if (!localMap.has(seedItem.id)) {
        entries.push({
          collection,
          kind: 'removed',
          itemId: seedItem.id,
          seedValue: cloneValue(seedItem),
        });
      }
    }

    const seedSharedOrder = seedList
      .filter((item) => localMap.has(item.id))
      .map((item) => item.id);
    const localSharedOrder = localList
      .filter((item) => seedMap.has(item.id))
      .map((item) => item.id);
    if (!deepEqual(seedSharedOrder, localSharedOrder)) {
      entries.push({
        collection,
        kind: 'changed',
        field: 'order',
        seedValue: seedSharedOrder,
        localValue: localSharedOrder,
      });
    }
  }

  return entries;
}
