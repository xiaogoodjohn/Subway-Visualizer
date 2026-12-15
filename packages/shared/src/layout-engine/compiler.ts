import type {
  CustomTrack,
  Depot,
  Facility,
  LineData,
  Segment,
  Station,
} from '../schema.js';
import type {
  CompiledLineIR,
  IRBufferStop,
  IRDepotBox,
  IRLabel,
  IRPortalArrow,
  IRStationNode,
  IRTrack,
  IRTurnoutMark,
  IRBridgeGap,
  Point2D,
} from './types.js';

const BASE_SPACING = 112;
const SAFE_GAP = 34;
const STATION_RADIUS = 13;
const TRACK_SPACING = 10;
const Y_CENTER_HALF = 3.5;
const LEVEL_HEIGHT = 140;
const BASE_Y = 180;
const DEPOT_BOX_WIDTH = 92;

interface FacilityPort {
  facilityId: string;
  stationId: string;
  side: 'west' | 'east';
  dir: 1 | -1;
  endX: number;
  tracks: Point2D[];
  connectedToDepot: boolean;
}

function computeStationDepotReach(
  sideCrossoversCount: number,
  anchor: Extract<Depot['anchor'], { type: 'station' }>,
  nonCrossoverReach = 0,
): { tapReach: number; footprintReach: number } {
  const baseStartDist = Math.max(36 + sideCrossoversCount * 28 + 10, nonCrossoverReach);
  const yDist = anchor.yDistance ?? 74;
  const leadDiag = Math.abs(yDist - 15 - TRACK_SPACING);
  const lead = anchor.leadLength ?? 56;

  if (anchor.leadType === 'double') {
    if (anchor.straddleCrossoverId || anchor.tapCrossoverIds) {
      return {
        tapReach: baseStartDist,
        footprintReach: baseStartDist + leadDiag + 22 + lead + DEPOT_BOX_WIDTH,
      };
    }
    const tapReach = baseStartDist + 26;
    const footprintReach = Math.max(36 + lead + 20, tapReach + leadDiag + 46);
    return { tapReach, footprintReach };
  }
  if (anchor.leadType === 'eight-way') {
    if (anchor.straddleStation) {
      const minCrossoverClear = sideCrossoversCount > 0 ? 36 + sideCrossoversCount * 28 : 36;
      const tapReach = Math.max(minCrossoverClear, leadDiag + 14);
      return { tapReach, footprintReach: Math.max(tapReach, 46) };
    }
    const tapReach = baseStartDist + 28 + 2 * leadDiag;
    const footprintReach = Math.max(
      tapReach + 12,
      baseStartDist + 14 + leadDiag + DEPOT_BOX_WIDTH / 2 + 12,
    );
    return { tapReach, footprintReach };
  }
  const tapReach = baseStartDist;
  const footprintReach = Math.max(36 + lead + 20, tapReach + leadDiag + 46);
  return { tapReach, footprintReach };
}

function estimateFacilityFootprint(
  facilities: Facility[],
  depotsForStation: Depot[],
  passingLoopsOnStation: Extract<Facility, { kind: 'passing-loop' }>[],
  facilityEndDepotsMap: Map<string, Depot[]>,
): number {
  let cursor = 34; // clearance from station node
  for (const pl of passingLoopsOnStation) {
    cursor = Math.max(cursor, pl.length / 2 + 24);
  }
  let nonCrossoverCursor = cursor;
  let crossoverCount = 0;

  for (const f of facilities) {
    switch (f.kind) {
      case 'crossover':
        cursor += 28;
        crossoverCount++;
        break;
      case 'center-track': {
        const turnout = 22;
        const ret = f.trackLayout === 'through' || f.trackLayout === 'double-stub-return' || f.outerTracks ? 24 : 8;
        const centerEndCursor = cursor + turnout + f.length;
        cursor = centerEndCursor + ret + 12;
        nonCrossoverCursor = Math.max(nonCrossoverCursor, cursor);
        const endDepots = facilityEndDepotsMap.get(f.id) ?? [];
        for (const dep of endDepots) {
          if (dep.anchor.type === 'facility-end') {
            cursor = Math.max(cursor, centerEndCursor + dep.anchor.bendLength + DEPOT_BOX_WIDTH / 2 + 12);
          }
        }
        break;
      }
      case 'siding':
        cursor += 24 + f.length + 14;
        nonCrossoverCursor = Math.max(nonCrossoverCursor, cursor);
        break;
      case 'tail-track':
        cursor = Math.max(cursor, 34 + f.length);
        break;
      case 'balloon-loop':
        cursor += f.radius * 2 + 28 + (f.throughTrack ? f.throughTrack.length + 48 : 0);
        nonCrossoverCursor = Math.max(nonCrossoverCursor, cursor);
        break;
      case 'passing-loop':
        cursor = Math.max(cursor, f.length / 2 + 24);
        nonCrossoverCursor = Math.max(nonCrossoverCursor, cursor);
        break;
    }
  }
  const nonCrossoverPreceding = Math.max(
    ...passingLoopsOnStation.map((pl) => pl.length / 2 + 24),
    0,
  );
  for (const d of depotsForStation) {
    if (d.anchor.type === 'station') {
      const { footprintReach } = computeStationDepotReach(
        crossoverCount,
        d.anchor,
        nonCrossoverPreceding,
      );
      cursor = Math.max(cursor, footprintReach);
    }
  }
  return cursor;
}

function getFacilityGroupKey(stationId: string, side: 'west' | 'east'): string {
  return `${stationId}\0${side}`;
}

function markDepotCrossing(track: IRTrack, stationY: number, signY: number, mainRails: IRTrack[]): void {
  const pts = track.points;
  const targetY = stationY + signY * TRACK_SPACING;
  const targetYs = [targetY];

  for (let idx = 0; idx < pts.length - 1; idx++) {
    const a = pts[idx];
    const b = pts[idx + 1];
    const dy = b.y - a.y;
    if (Math.abs(dy) < 1e-6) continue;

    for (const rail of mainRails) {
      for (let rIdx = 0; rIdx < rail.points.length - 1; rIdx++) {
        const rA = rail.points[rIdx];
        const rB = rail.points[rIdx + 1];
        if (Math.abs(rA.y - rB.y) >= 0.5) continue;
        const railY = rA.y;
        const onSide =
          (signY === 1 && railY >= targetY - 0.5) ||
          (signY === -1 && railY <= targetY + 0.5) ||
          targetYs.includes(railY);
        if (!onSide) continue;
        const fraction = (railY - a.y) / dy;
        if (!Number.isFinite(fraction) || fraction <= 0 || fraction >= 1) continue;
        const x = a.x + fraction * (b.x - a.x);
        if (x > Math.min(rA.x, rB.x) && x < Math.max(rA.x, rB.x)) {
          const halfGap = Math.min(0.45, 5 / Math.abs(dy));
          const at = (t: number) => ({ x: a.x + t * (b.x - a.x), y: a.y + t * dy });
          const beforeEnd = at(Math.max(0, fraction - halfGap));
          const afterStart = at(Math.min(1, fraction + halfGap));
          track.drawParts = [
            [...pts.slice(0, idx + 1), beforeEnd],
            [afterStart, ...pts.slice(idx + 1)],
          ];
          return;
        }
      }
    }
  }
}

function isWrapAroundLoopSegment(
  seg: Segment,
  mainStations: Station[],
): boolean {
  if (mainStations.length < 3) return false;
  const firstId = mainStations[0].id;
  const lastId = mainStations[mainStations.length - 1].id;
  return (
    (seg.source === lastId && seg.target === firstId) ||
    (seg.source === firstId && seg.target === lastId)
  );
}

export function compileLineLayout(data: LineData): CompiledLineIR {
  const stationsById: Record<string, Station> = {};
  const segmentsById: Record<string, Segment> = {};
  const facilitiesById: Record<string, Facility> = {};
  const depotsById: Record<string, Depot> = {};
  const customTracksById: Record<string, CustomTrack> = {};

  for (const st of data.stations) stationsById[st.id] = st;
  for (const seg of data.segments) segmentsById[seg.id] = seg;
  for (const fac of data.facilities) facilitiesById[fac.id] = fac;
  for (const dep of data.depots) depotsById[dep.id] = dep;
  for (const ct of data.customTracks) customTracksById[ct.id] = ct;

  // Group facilities by station & side, sorted by order
  const facGroupMap = new Map<string, { stationId: string; side: 'west' | 'east'; list: Facility[] }>();
  const passingLoopsByStation = new Map<string, Extract<Facility, { kind: 'passing-loop' }>[]>();
  const crossoverCountByGroup = new Map<string, number>();

  for (const f of data.facilities) {
    const key = getFacilityGroupKey(f.stationId, f.side);
    let entry = facGroupMap.get(key);
    if (!entry) {
      entry = { stationId: f.stationId, side: f.side, list: [] };
      facGroupMap.set(key, entry);
    }
    entry.list.push(f);
    if (f.kind === 'crossover') {
      crossoverCountByGroup.set(key, (crossoverCountByGroup.get(key) ?? 0) + 1);
    }
    if (f.kind === 'passing-loop') {
      const plList = passingLoopsByStation.get(f.stationId) ?? [];
      plList.push(f);
      passingLoopsByStation.set(f.stationId, plList);
    }
  }
  for (const entry of facGroupMap.values()) {
    entry.list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }

  // Index depots by station/side and by facility-end target
  const depotStationMap = new Map<string, Depot[]>();
  const facilityEndDepotsMap = new Map<string, Depot[]>();
  for (const d of data.depots) {
    if (d.anchor.type === 'station') {
      const sides = d.anchor.leadType === 'eight-way' && d.anchor.straddleStation
        ? (['west', 'east'] as const)
        : [d.anchor.side];
      for (const side of sides) {
        const key = getFacilityGroupKey(d.anchor.stationId, side);
        const list = depotStationMap.get(key) ?? [];
        list.push(d);
        depotStationMap.set(key, list);
      }
    } else {
      const list = facilityEndDepotsMap.get(d.anchor.facilityId) ?? [];
      list.push(d);
      facilityEndDepotsMap.set(d.anchor.facilityId, list);
    }
  }

  const getFootprint = (stationId: string, side: 'west' | 'east'): number => {
    const key = getFacilityGroupKey(stationId, side);
    const facs = facGroupMap.get(key)?.list ?? [];
    const deps = depotStationMap.get(key) ?? [];
    const pls = passingLoopsByStation.get(stationId) ?? [];
    return estimateFacilityFootprint(facs, deps, pls, facilityEndDepotsMap);
  };

  // Separate main-line stations (yLevel === 0) and branch-level stations (yLevel !== 0)
  const visibleStations = data.stations.filter((s) => !s.hide && s.type !== 'virtual_end');
  const visibleStationIds = new Set(visibleStations.map((s) => s.id));
  const mainStations = visibleStations.filter((s) => s.yLevel === 0);
  const branchGroups = new Map<string, { yLevel: number; stations: Station[] }>();
  for (const s of visibleStations) {
    if (s.yLevel !== 0) {
      const bKey = `${s.yLevel}\0${s.branchId ?? ''}`;
      let group = branchGroups.get(bKey);
      if (!group) {
        group = { yLevel: s.yLevel, stations: [] };
        branchGroups.set(bKey, group);
      }
      group.stations.push(s);
    }
  }
  const sortedBranchGroups = [...branchGroups.values()].sort(
    (a, b) => Math.abs(a.yLevel) - Math.abs(b.yLevel),
  );

  const stationPositions: Record<string, Point2D> = {};

  // Layout main line stations left to right with adaptive spacing
  let cursorX = 160;
  for (let i = 0; i < mainStations.length; i++) {
    const st = mainStations[i];
    if (i === 0) {
      const westFootprint = getFootprint(st.id, 'west');
      cursorX = Math.max(160, westFootprint + 120);
    } else {
      const prev = mainStations[i - 1];
      const prevEast = getFootprint(prev.id, 'east');
      const currWest = getFootprint(st.id, 'west');
      const span = Math.max(BASE_SPACING, prevEast + currWest + SAFE_GAP);
      cursorX += span;
    }
    stationPositions[st.id] = { x: cursorX, y: BASE_Y };
  }

  // Layout branch line stations relative to their merge point on the main (or parent) line
  for (const { yLevel, stations: branchStations } of sortedBranchGroups) {
    const branchY = BASE_Y + yLevel * LEVEL_HEIGHT;
    const branchIds = new Set(branchStations.map((s) => s.id));

    // Find segment connecting branch to already-positioned line
    let mergeMainId: string | undefined;
    let mergeBranchId: string | undefined;
    for (const seg of data.segments) {
      if (branchIds.has(seg.source) && stationPositions[seg.target]) {
        mergeBranchId = seg.source;
        mergeMainId = seg.target;
        break;
      }
      if (branchIds.has(seg.target) && stationPositions[seg.source]) {
        mergeBranchId = seg.target;
        mergeMainId = seg.source;
        break;
      }
    }

    const mergeIndex = mergeBranchId
      ? branchStations.findIndex((s) => s.id === mergeBranchId)
      : branchStations.length - 1;
    const mainMergePos = mergeMainId ? stationPositions[mergeMainId] : undefined;

    if (mainMergePos && mergeMainId && mergeBranchId && mergeIndex >= 0) {
      // Lay out eastward if merge station is in the first half of the branch list, else leftward
      const goEast = mergeIndex <= (branchStations.length - 1) / 2;
      const anchorSpan = goEast
        ? Math.max(BASE_SPACING, getFootprint(mergeMainId, 'east') + getFootprint(mergeBranchId, 'west') + SAFE_GAP)
        : Math.max(BASE_SPACING, getFootprint(mergeMainId, 'west') + getFootprint(mergeBranchId, 'east') + SAFE_GAP);
      const anchorX = goEast ? mainMergePos.x + anchorSpan : mainMergePos.x - anchorSpan;
      stationPositions[branchStations[mergeIndex].id] = { x: anchorX, y: branchY };

      // Walk leftward for stations before mergeIndex
      let lx = anchorX;
      for (let i = mergeIndex - 1; i >= 0; i--) {
        const rightWest = getFootprint(branchStations[i + 1].id, 'west');
        const leftEast = getFootprint(branchStations[i].id, 'east');
        lx -= Math.max(BASE_SPACING, rightWest + leftEast + SAFE_GAP);
        stationPositions[branchStations[i].id] = { x: lx, y: branchY };
      }

      // Walk rightward for stations after mergeIndex
      let rx = anchorX;
      for (let i = mergeIndex + 1; i < branchStations.length; i++) {
        const prevEast = getFootprint(branchStations[i - 1].id, 'east');
        const currWest = getFootprint(branchStations[i].id, 'west');
        rx += Math.max(BASE_SPACING, prevEast + currWest + SAFE_GAP);
        stationPositions[branchStations[i].id] = { x: rx, y: branchY };
      }
    } else {
      let bx = Math.max(160, getFootprint(branchStations[0].id, 'west') + 120);
      for (let i = 0; i < branchStations.length; i++) {
        if (i > 0) {
          bx += Math.max(
            BASE_SPACING,
            getFootprint(branchStations[i - 1].id, 'east') +
              getFootprint(branchStations[i].id, 'west') +
              SAFE_GAP,
          );
        }
        stationPositions[branchStations[i].id] = { x: bx, y: branchY };
      }
    }
  }

  const tracks: IRTrack[] = [];
  const bridges: IRBridgeGap[] = [];
  const turnouts: IRTurnoutMark[] = [];
  const bufferStops: IRBufferStop[] = [];
  const stationsIR: IRStationNode[] = [];
  const depotsIR: IRDepotBox[] = [];
  const portals: IRPortalArrow[] = [];
  const labels: IRLabel[] = [];

  const upRailSign = data.directions?.upRail === 'bottom' ? 1 : -1;
  const getTrackY = (stationId: string, dir: Segment['direction'], trackType: Segment['trackType']): number => {
    const baseY = stationPositions[stationId].y;
    if (trackType === 'single' || dir === 'up&down') return baseY;
    if (dir === 'express-up') return baseY + upRailSign * (TRACK_SPACING + 8);
    if (dir === 'express-down') return baseY - upRailSign * (TRACK_SPACING + 8);
    return baseY + (dir === 'up' ? upRailSign : -upRailSign) * TRACK_SPACING;
  };

  // 1. Compile main segments
  const loopWrapSegments: Segment[] = [];
  for (const seg of data.segments) {
    const srcSt = stationsById[seg.source];
    const tgtSt = stationsById[seg.target];
    if (!srcSt || !tgtSt) continue;
    if (!visibleStationIds.has(srcSt.id) || !visibleStationIds.has(tgtSt.id)) {
      continue;
    }

    if (data.topology === 'loop' && isWrapAroundLoopSegment(seg, mainStations)) {
      loopWrapSegments.push(seg);
      continue;
    }

    const sPos = stationPositions[seg.source];
    const tPos = stationPositions[seg.target];
    const y1 = getTrackY(seg.source, seg.direction, seg.trackType);
    const y2 = getTrackY(seg.target, seg.direction, seg.trackType);

    let points: Point2D[];
    if (Math.abs(y1 - y2) < 0.5) {
      points = [
        { x: sPos.x, y: y1 },
        { x: tPos.x, y: y2 },
      ];
    } else {
      // Branch/level transition with clean 45° bend
      const dy = Math.abs(y2 - y1);
      const dirX = tPos.x >= sPos.x ? 1 : -1;
      const midX = (sPos.x + tPos.x) / 2;
      const bendHalf = Math.min(dy / 2, Math.abs(tPos.x - sPos.x) * 0.4);
      points = [
        { x: sPos.x, y: y1 },
        { x: midX - dirX * bendHalf, y: y1 },
        { x: midX + dirX * bendHalf, y: y2 },
        { x: tPos.x, y: y2 },
      ];
    }

    tracks.push({
      id: `seg_${seg.id}`,
      entityKind: 'segment',
      entityId: seg.id,
      label: `${srcSt.name} - ${tgtSt.name}`,
      points,
      status: seg.status,
      width: seg.trackType === 'single' ? 6 : 4,
      style: seg.style,
      isMainLine: true,
      progress: seg.progress,
      note: seg.note,
      meta: {
        direction: seg.direction,
        trackType: seg.trackType,
      },
    });
  }

  // Emit loop portals when topology is loop
  if (data.topology === 'loop' && mainStations.length >= 2) {
    const first = mainStations[0];
    const last = mainStations[mainStations.length - 1];
    const firstPos = stationPositions[first.id];
    const lastPos = stationPositions[last.id];
    const pickWrapSeg = (dy: number): Segment | undefined => {
      if (loopWrapSegments.length === 0) return undefined;
      const desiredDir = dy === upRailSign * TRACK_SPACING ? 'up' : 'down';
      return (
        loopWrapSegments.find((s) => s.direction === desiredDir) ??
        loopWrapSegments[0]
      );
    };
    const primaryWrap = loopWrapSegments[0];
    const portalStatus = primaryWrap?.status ?? first.status;
    const portalEntityId = primaryWrap?.id ?? first.id;
    const portalKind = primaryWrap ? 'segment' : 'station';

    // Short stub tracks extending outward from first & last stations past any terminal facilities
    const firstHasWestFac = (facGroupMap.get(getFacilityGroupKey(first.id, 'west'))?.list.length ?? 0) > 0;
    const lastHasEastFac = (facGroupMap.get(getFacilityGroupKey(last.id, 'east'))?.list.length ?? 0) > 0;
    const westStubLen = firstHasWestFac ? Math.max(46, getFootprint(first.id, 'west') + 12) : 46;
    const eastStubLen = lastHasEastFac ? Math.max(46, getFootprint(last.id, 'east') + 12) : 46;

    for (const dy of [-TRACK_SPACING, TRACK_SPACING]) {
      const seg = pickWrapSeg(dy);
      const railStatus = seg?.status ?? first.status;
      const railEntityId = seg?.id ?? first.id;
      const railKind = seg ? 'segment' : 'station';
      tracks.push({
        id: `loop_stub_west_${dy}`,
        entityKind: railKind,
        entityId: railEntityId,
        label: `${last.name} ↺ ${first.name}`,
        points: [
          { x: firstPos.x - westStubLen, y: firstPos.y + dy },
          { x: firstPos.x, y: firstPos.y + dy },
        ],
        status: railStatus,
        width: 4,
        style: seg?.style,
        note: seg?.note,
        isMainLine: true,
      });
      tracks.push({
        id: `loop_stub_east_${dy}`,
        entityKind: railKind,
        entityId: railEntityId,
        label: `${last.name} ↺ ${first.name}`,
        points: [
          { x: lastPos.x, y: lastPos.y + dy },
          { x: lastPos.x + eastStubLen, y: lastPos.y + dy },
        ],
        status: railStatus,
        width: 4,
        style: seg?.style,
        note: seg?.note,
        isMainLine: true,
      });
    }

    portals.push({
      id: 'loop_portal_west',
      entityKind: portalKind,
      entityId: portalEntityId,
      x: firstPos.x - westStubLen - 8,
      y: firstPos.y,
      dir: -1,
      label: `环线接 ${last.name}`,
      status: portalStatus,
      portalType: 'loop-wrap',
    });
    portals.push({
      id: 'loop_portal_east',
      entityKind: portalKind,
      entityId: portalEntityId,
      x: lastPos.x + eastStubLen + 8,
      y: lastPos.y,
      dir: 1,
      label: `环线接 ${first.name}`,
      status: portalStatus,
      portalType: 'loop-wrap',
    });
  }

  // 2. Compile Facilities (crossovers, center tracks, sidings, tail tracks, balloon loops, passing loops)
  const facilityPorts = new Map<string, FacilityPort>();
  const facilityTracksMap = new Map<string, IRTrack[]>();
  const registerFacilityTrack = (facId: string, track: IRTrack) => {
    tracks.push(track);
    const list = facilityTracksMap.get(facId) ?? [];
    list.push(track);
    facilityTracksMap.set(facId, list);
  };
  const pendingCenterBufferStops: Array<{ facilityId: string; stops: IRBufferStop[] }> = [];

  for (const [key, group] of facGroupMap.entries()) {
    const { stationId, side, list: facList } = group;
    const st = stationsById[stationId];
    const sPos = stationPositions[stationId];
    if (!st || !sPos || !visibleStationIds.has(stationId)) continue;

    const dir: 1 | -1 = side === 'west' ? -1 : 1;
    // Facility coordinates refer to the drawing, not the service direction.
    const yUp = sPos.y - TRACK_SPACING;
    const yDown = sPos.y + TRACK_SPACING;
    const yCenter = sPos.y;
    const yCenterUp = sPos.y - Y_CENTER_HALF;
    const yCenterDown = sPos.y + Y_CENTER_HALF;

    let cursorDist = 36; // start outside the station circle
    const stationPassingLoops = passingLoopsByStation.get(stationId) ?? [];
    for (const pl of stationPassingLoops) {
      cursorDist = Math.max(cursorDist, pl.length / 2 + 24);
    }
    let maxFacilityReach = 0;

    // First pass for non-tail-track facilities in order
    const tailTracks = facList.filter((f) => f.kind === 'tail-track');
    const orderedOther = facList.filter((f) => f.kind !== 'tail-track');

    for (const f of orderedOther) {
      const fStatus = f.status ?? st.status;

      if (f.kind === 'crossover') {
        const cx = sPos.x + dir * (cursorDist + 10);
        const halfW = 10;
        const drawUpDown =
          f.crossoverType === 'up-down' ||
          f.crossoverType === 'double' ||
          f.crossoverType === 'scissors' ||
          f.crossoverType === 'double-slip';
        const drawDownUp =
          f.crossoverType === 'down-up' ||
          f.crossoverType === 'double' ||
          f.crossoverType === 'scissors' ||
          f.crossoverType === 'double-slip';

        if (drawUpDown) {
          registerFacilityTrack(f.id, {
            id: `fac_${f.id}_ud`,
            entityKind: 'facility',
            entityId: f.id,
            label: f.note || `${st.name}渡线`,
            points: [
              { x: cx - halfW, y: yUp },
              { x: cx + halfW, y: yDown },
            ],
            status: fStatus,
            width: 2.5,
            note: f.note,
            meta: { kind: 'crossover', crossoverType: f.crossoverType, side },
          });
        }

        if (drawDownUp) {
          registerFacilityTrack(f.id, {
            id: `fac_${f.id}_du`,
            entityKind: 'facility',
            entityId: f.id,
            label: f.note || `${st.name}渡线`,
            points: [
              { x: cx - halfW, y: yDown },
              { x: cx + halfW, y: yUp },
            ],
            status: fStatus,
            width: 2.5,
            note: f.note,
            meta: { kind: 'crossover', crossoverType: f.crossoverType, side },
          });
        }

        if (f.crossoverType === 'double-slip') {
          turnouts.push({
            id: `to_${f.id}`,
            x: cx,
            y: yCenter,
            kind: 'double-slip',
            status: fStatus,
          });
        }

        cursorDist += 28;
        maxFacilityReach = Math.max(maxFacilityReach, cursorDist);
      } else if (f.kind === 'center-track') {
        const startX = sPos.x + dir * cursorDist;
        const turnoutLen = 18;
        const connX = startX + dir * turnoutLen;
        const bodyLen = f.length;
        const endX = connX + dir * bodyLen;

        if (f.trackLayout === 'single-stub' || f.trackLayout === 'through') {
          tracks.push(
            {
              id: `fac_${f.id}_in_up`,
              entityKind: 'facility',
              entityId: f.id,
              label: f.note || `${st.name}停车线`,
              points: [
                { x: startX, y: yUp },
                { x: connX, y: yCenter },
              ],
              status: fStatus,
              width: 2.5,
              note: f.note,
              meta: { kind: 'center-track', trackLayout: f.trackLayout, side },
            },
            {
              id: `fac_${f.id}_in_down`,
              entityKind: 'facility',
              entityId: f.id,
              label: f.note || `${st.name}停车线`,
              points: [
                { x: startX, y: yDown },
                { x: connX, y: yCenter },
              ],
              status: fStatus,
              width: 2.5,
              note: f.note,
              meta: { kind: 'center-track', trackLayout: f.trackLayout, side },
            },
            {
              id: `fac_${f.id}_body`,
              entityKind: 'facility',
              entityId: f.id,
              label: f.note || `${st.name}停车线`,
              points: [
                { x: connX, y: yCenter },
                { x: endX, y: yCenter },
              ],
              status: fStatus,
              width: 2.5,
              note: f.note,
              meta: { kind: 'center-track', trackLayout: f.trackLayout, side },
            },
          );

          if (f.trackLayout === 'through') {
            const retX = endX + dir * turnoutLen;
            tracks.push(
              {
                id: `fac_${f.id}_out_up`,
                entityKind: 'facility',
                entityId: f.id,
                label: f.note || `${st.name}通过式停车线`,
                points: [
                  { x: endX, y: yCenter },
                  { x: retX, y: yUp },
                ],
                status: fStatus,
                width: 2.5,
                note: f.note,
              },
              {
                id: `fac_${f.id}_out_down`,
                entityKind: 'facility',
                entityId: f.id,
                label: f.note || `${st.name}通过式停车线`,
                points: [
                  { x: endX, y: yCenter },
                  { x: retX, y: yDown },
                ],
                status: fStatus,
                width: 2.5,
                note: f.note,
              },
            );
            cursorDist += turnoutLen + bodyLen + turnoutLen + 12;
          } else {
            pendingCenterBufferStops.push({
              facilityId: f.id,
              stops: [
                { id: `bs_${f.id}`, x: endX, y: yCenter, dir, status: fStatus },
              ],
            });
            facilityPorts.set(f.id, {
              facilityId: f.id,
              stationId,
              side,
              dir,
              endX,
              tracks: [{ x: endX, y: yCenter }],
              connectedToDepot: false,
            });
            cursorDist += turnoutLen + bodyLen + 14;
          }
        } else if (f.trackLayout === 'double-stub' || f.trackLayout === 'double-stub-return') {
          const xXStart = connX + dir * 6;
          const xXEnd = connX + dir * 24;

          tracks.push(
            {
              id: `fac_${f.id}_in_up`,
              entityKind: 'facility',
              entityId: f.id,
              label: f.note || `${st.name}双停车线`,
              points: [
                { x: startX, y: yUp },
                { x: connX, y: yCenterUp },
              ],
              status: fStatus,
              width: 2.5,
              note: f.note,
              meta: { kind: 'center-track', trackLayout: f.trackLayout, side },
            },
            {
              id: `fac_${f.id}_in_down`,
              entityKind: 'facility',
              entityId: f.id,
              label: f.note || `${st.name}双停车线`,
              points: [
                { x: startX, y: yDown },
                { x: connX, y: yCenterDown },
              ],
              status: fStatus,
              width: 2.5,
              note: f.note,
              meta: { kind: 'center-track', trackLayout: f.trackLayout, side },
            },
            {
              id: `fac_${f.id}_body_up`,
              entityKind: 'facility',
              entityId: f.id,
              label: f.note || `${st.name}双停车线`,
              points: [
                { x: connX, y: yCenterUp },
                { x: endX, y: yCenterUp },
              ],
              status: fStatus,
              width: 2.5,
              note: f.note,
            },
            {
              id: `fac_${f.id}_body_down`,
              entityKind: 'facility',
              entityId: f.id,
              label: f.note || `${st.name}双停车线`,
              points: [
                { x: connX, y: yCenterDown },
                { x: endX, y: yCenterDown },
              ],
              status: fStatus,
              width: 2.5,
              note: f.note,
            },
          );

          // Scissors crossover inside double-stub (default true)
          if (f.hasScissors !== false) {
            tracks.push(
              {
                id: `fac_${f.id}_sc_1`,
                entityKind: 'facility',
                entityId: f.id,
                label: f.note || `${st.name}双停车线剪刀渡`,
                points: [
                  { x: xXStart, y: yCenterUp },
                  { x: xXEnd, y: yCenterDown },
                ],
                status: fStatus,
                width: 1.8,
                note: f.note,
              },
              {
                id: `fac_${f.id}_sc_2`,
                entityKind: 'facility',
                entityId: f.id,
                label: f.note || `${st.name}双停车线剪刀渡`,
                points: [
                  { x: xXStart, y: yCenterDown },
                  { x: xXEnd, y: yCenterUp },
                ],
                status: fStatus,
                width: 1.8,
                note: f.note,
              },
            );
          }

          if (f.trackLayout === 'double-stub-return') {
            const retX = endX + dir * 24;
            tracks.push(
              {
                id: `fac_${f.id}_ret_up`,
                entityKind: 'facility',
                entityId: f.id,
                label: f.note || `${st.name}折返线汇回`,
                points: [
                  { x: endX, y: yCenterUp },
                  { x: retX, y: yUp },
                ],
                status: fStatus,
                width: 2.5,
                note: f.note,
              },
              {
                id: `fac_${f.id}_ret_down`,
                entityKind: 'facility',
                entityId: f.id,
                label: f.note || `${st.name}折返线汇回`,
                points: [
                  { x: endX, y: yCenterDown },
                  { x: retX, y: yDown },
                ],
                status: fStatus,
                width: 2.5,
                note: f.note,
              },
            );
            if (f.hasReturnScissors) {
              for (const [index, y] of [yCenterUp, yCenterDown].entries()) {
                tracks.push({
                  id: `fac_${f.id}_return_sc_${index}`,
                  entityKind: 'facility',
                  entityId: f.id,
                  label: f.note || `${st.name}停车线汇回渡线`,
                  points: [
                    { x: endX - dir * 24, y },
                    { x: endX - dir * 6, y: 2 * yCenter - y },
                  ],
                  status: fStatus,
                  width: 1.8,
                  note: f.note,
                });
              }
            }
            cursorDist += turnoutLen + bodyLen + 24 + 12;
          } else {
            pendingCenterBufferStops.push({
              facilityId: f.id,
              stops: [
                { id: `bs_${f.id}_u`, x: endX, y: yCenterUp, dir, status: fStatus },
                { id: `bs_${f.id}_d`, x: endX, y: yCenterDown, dir, status: fStatus },
              ],
            });
            facilityPorts.set(f.id, {
              facilityId: f.id,
              stationId,
              side,
              dir,
              endX,
              tracks: [
                { x: endX, y: yCenterUp },
                { x: endX, y: yCenterDown },
              ],
              connectedToDepot: false,
            });
            cursorDist += turnoutLen + bodyLen + (f.outerTracks ? 24 + 12 : 14);
          }

          if (f.outerTracks) {
            const outerEndX = endX + dir * 24;
            for (const [index, yRail] of [yUp, yDown].entries()) {
              const offset = index === 0 ? -16 : 16;
              tracks.push({
                id: `fac_${f.id}_outer_${index}`,
                entityKind: 'facility',
                entityId: f.id,
                label: f.note || `${st.name}外侧停车线`,
                points: [
                  { x: startX, y: yRail },
                  { x: startX + dir * Math.abs(offset), y: yRail + offset },
                  { x: outerEndX - dir * Math.abs(offset), y: yRail + offset },
                  { x: outerEndX, y: yRail },
                ],
                status: fStatus,
                width: 2.5,
                note: f.note,
              });
            }
          }
        } else if (f.trackLayout === 'triple-stub') {
          const ys = [yCenter - 6, yCenter, yCenter + 6];
          const tripleLabel = f.note || `${st.name}三股折返线`;
          tracks.push(
            {
              id: `fac_${f.id}_in_up`,
              entityKind: 'facility',
              entityId: f.id,
              label: tripleLabel,
              points: [
                { x: startX, y: yUp },
                { x: connX, y: ys[0] },
              ],
              status: fStatus,
              width: 2.2,
              note: f.note,
              meta: { kind: 'center-track', trackLayout: f.trackLayout, side },
            },
            {
              id: `fac_${f.id}_in_mid`,
              entityKind: 'facility',
              entityId: f.id,
              label: tripleLabel,
              points: [
                { x: startX, y: yUp },
                { x: connX, y: ys[1] },
              ],
              status: fStatus,
              width: 2.2,
              note: f.note,
              meta: { kind: 'center-track', trackLayout: f.trackLayout, side },
            },
            {
              id: `fac_${f.id}_in_down`,
              entityKind: 'facility',
              entityId: f.id,
              label: tripleLabel,
              points: [
                { x: startX, y: yDown },
                { x: connX, y: ys[2] },
              ],
              status: fStatus,
              width: 2.2,
              note: f.note,
              meta: { kind: 'center-track', trackLayout: f.trackLayout, side },
            },
          );
          ys.forEach((yy, idx) => {
            tracks.push({
              id: `fac_${f.id}_body_${idx}`,
              entityKind: 'facility',
              entityId: f.id,
              label: tripleLabel,
              points: [
                { x: connX, y: yy },
                { x: endX, y: yy },
              ],
              status: fStatus,
              width: 2.2,
              note: f.note,
            });
          });
          pendingCenterBufferStops.push({
            facilityId: f.id,
            stops: ys.map((yy, idx) => ({
              id: `bs_${f.id}_${idx}`,
              x: endX,
              y: yy,
              dir,
              status: fStatus,
            })),
          });
          facilityPorts.set(f.id, {
            facilityId: f.id,
            stationId,
            side,
            dir,
            endX,
            tracks: ys.map((yy) => ({ x: endX, y: yy })),
            connectedToDepot: false,
          });
          cursorDist += turnoutLen + bodyLen + 14;
        }

        maxFacilityReach = Math.max(maxFacilityReach, cursorDist);
      } else if (f.kind === 'siding') {
        const ySrc = f.fromTrack === 'up' ? yUp : yDown;
        const dyOut = f.direction === 'out-up' ? -24 : 24;
        const yTarget = ySrc + dyOut;
        const span = Math.abs(dyOut) + f.length;
        const towardStation = f.facing === 'toward-station';
        const leadDir: 1 | -1 = (f.side === 'east') !== towardStation ? 1 : -1;
        const startX = sPos.x + dir * (cursorDist + (towardStation ? span : 0));
        const turnoutX = startX + leadDir * Math.abs(dyOut);
        const endX = turnoutX + leadDir * f.length;
        const style = f.sidingType === 'abandoned' ? 'abandoned' : undefined;
        const sidingStatus = f.sidingType === 'abandoned' && !f.status ? '废弃' : fStatus;

        tracks.push({
          id: `fac_${f.id}`,
          entityKind: 'facility',
          entityId: f.id,
          label: f.label || `${st.name}侧线`,
          points: [
            { x: startX, y: ySrc },
            { x: turnoutX, y: yTarget },
            { x: endX, y: yTarget },
          ],
          status: sidingStatus,
          width: 2.5,
          style,
          note: f.note,
          meta: { kind: 'siding', sidingType: f.sidingType, side },
        });

        if (f.hasBufferStop || f.sidingType === 'safety') {
          bufferStops.push({
            id: `bs_${f.id}`,
            x: endX,
            y: yTarget,
            dir: leadDir,
            status: sidingStatus,
          });
        }

        if (f.sidingType === 'connecting' && f.targetLineName) {
          portals.push({
            id: `portal_${f.id}`,
            entityKind: 'facility',
            entityId: f.id,
            x: endX + leadDir * 6,
            y: yTarget,
            dir: leadDir,
            label: f.targetLineName,
            status: sidingStatus,
            portalType: 'connecting-line',
          });
        }

        if (f.label) {
          const hasPortal = f.sidingType === 'connecting' && Boolean(f.targetLineName);
          labels.push({
            id: `lbl_fac_${f.id}`,
            x: hasPortal ? (turnoutX + endX) / 2 : endX + leadDir * 6,
            y: f.direction === 'out-up' ? yTarget - (hasPortal ? 10 : 8) : yTarget + (hasPortal ? 16 : 13),
            text: f.label,
            anchor: hasPortal ? 'middle' : leadDir === -1 ? 'end' : 'start',
            priority: 'secondary',
            italic: f.sidingType === 'abandoned',
            colorHint: f.sidingType === 'abandoned' ? 'muted' : 'normal',
          });
        }

        cursorDist += Math.abs(dyOut) + f.length + 14;
        maxFacilityReach = Math.max(maxFacilityReach, cursorDist);
      } else if (f.kind === 'balloon-loop') {
        const neckX = sPos.x + dir * Math.max(24, cursorDist - 2);
        const r = f.radius;
        const alpha = Math.asin(Math.min(0.95, TRACK_SPACING / r));
        const dxJoin = Math.cos(alpha) * r;
        const loopCenterX = neckX + dir * dxJoin;

        // Weld seamlessly from (sPos.x, yUp) -> neckX -> circular bulb -> neckX -> (sPos.x, yDown)
        const pts: Point2D[] = [{ x: sPos.x, y: yUp }];
        const steps = 28;
        const startAngle = dir === 1 ? Math.PI + alpha : -alpha;
        const endAngle = dir === 1 ? 3 * Math.PI - alpha : -2 * Math.PI + alpha;
        for (let s = 0; s <= steps; s++) {
          const theta = startAngle + ((endAngle - startAngle) * s) / steps;
          pts.push({
            x: loopCenterX + Math.cos(theta) * r,
            y: yCenter + Math.sin(theta) * r,
          });
        }
        pts.push({ x: sPos.x, y: yDown });

        tracks.push({
          id: `fac_${f.id}_loop`,
          entityKind: 'facility',
          entityId: f.id,
          label: f.note || `${st.name}灯泡线`,
          points: pts,
          status: fStatus,
          width: 3,
          note: f.note,
          meta: { kind: 'balloon-loop', side },
        });

        let extraReach = 0;
        if (f.throughTrack) {
          const tt = f.throughTrack;
          const ttStatus = tt.status ?? fStatus;
          const baseOffset = Math.max(14, cursorDist - 22);
          const tapX = sPos.x + dir * baseOffset;
          const mergeX = tapX + dir * 10;
          const apexX = loopCenterX + dir * r;
          const endX = apexX + dir * tt.length;

          tracks.push(
            {
              id: `fac_${f.id}_tt_in_up`,
              entityKind: 'facility',
              entityId: f.id,
              label: tt.label,
              points: [
                { x: tapX, y: yUp },
                { x: mergeX, y: yCenter },
              ],
              status: ttStatus,
              width: 2.5,
              style: tt.style,
              note: f.note,
            },
            {
              id: `fac_${f.id}_tt_in_down`,
              entityKind: 'facility',
              entityId: f.id,
              label: tt.label,
              points: [
                { x: tapX, y: yDown },
                { x: mergeX, y: yCenter },
              ],
              status: ttStatus,
              width: 2.5,
              style: tt.style,
              note: f.note,
            },
            {
              id: `fac_${f.id}_through`,
              entityKind: 'facility',
              entityId: f.id,
              label: tt.label,
              points: [
                { x: mergeX, y: yCenter },
                { x: endX, y: yCenter },
              ],
              status: ttStatus,
              width: 2.8,
              style: tt.style,
              note: f.note,
            },
          );

          turnouts.push({
            id: `to_${f.id}_tt`,
            x: apexX,
            y: yCenter,
            kind: 'switch',
            status: ttStatus,
          });

          portals.push({
            id: `portal_${f.id}_tt`,
            entityKind: 'facility',
            entityId: f.id,
            x: endX + dir * 6,
            y: yCenter,
            dir,
            label: tt.targetLineName || tt.label,
            status: ttStatus,
            portalType: 'connecting-line',
          });

          labels.push({
            id: `lbl_fac_${f.id}_tt`,
            x: (apexX + endX) / 2,
            y: yCenter - 12,
            text: tt.label,
            anchor: 'middle',
            priority: 'secondary',
            italic: tt.style === 'abandoned' || tt.style === 'dashed',
            colorHint: tt.style === 'abandoned' ? 'muted' : 'normal',
          });

          extraReach = tt.length + 36;
        }

        cursorDist += r * 2 + 24 + extraReach;
        maxFacilityReach = Math.max(maxFacilityReach, cursorDist);
      } else if (f.kind === 'passing-loop') {
        const halfLen = f.length / 2;
        const outerOffset = 16;
        const pLeft = sPos.x - halfLen;
        const pRight = sPos.x + halfLen;
        const topLabel = data.directions?.upRail === 'bottom' ? `${st.name}下行越行线` : `${st.name}上行越行线`;
        const bottomLabel = data.directions?.upRail === 'bottom' ? `${st.name}上行越行线` : `${st.name}下行越行线`;
        if (f.sides === 'both' || f.sides === 'up-only') {
          const yPassUp = yUp - outerOffset;
          tracks.push({
            id: `fac_${f.id}_up`,
            entityKind: 'facility',
            entityId: f.id,
            label: f.note || topLabel,
            points: [
              { x: pLeft - outerOffset, y: yUp },
              { x: pLeft, y: yPassUp },
              { x: pRight, y: yPassUp },
              { x: pRight + outerOffset, y: yUp },
            ],
            status: fStatus,
            width: 3,
            note: f.note,
          });
        }
        if (f.sides === 'both' || f.sides === 'down-only') {
          const yPassDown = yDown + outerOffset;
          tracks.push({
            id: `fac_${f.id}_down`,
            entityKind: 'facility',
            entityId: f.id,
            label: f.note || bottomLabel,
            points: [
              { x: pLeft - outerOffset, y: yDown },
              { x: pLeft, y: yPassDown },
              { x: pRight, y: yPassDown },
              { x: pRight + outerOffset, y: yDown },
            ],
            status: fStatus,
            width: 3,
            note: f.note,
          });
        }
        maxFacilityReach = Math.max(maxFacilityReach, halfLen + outerOffset);
      }
    }

    // Also account for any station-anchored depot leads when computing tail-track extent
    const stationDepots = depotStationMap.get(key) ?? [];
    const sideCrossoversCount = crossoverCountByGroup.get(key) ?? 0;
    const nonCrossoverPreceding = Math.max(
      ...stationPassingLoops.map((pl) => pl.length / 2 + 24),
      0,
    );
    for (const d of stationDepots) {
      if (d.anchor.type === 'station') {
        const { tapReach } = computeStationDepotReach(sideCrossoversCount, d.anchor, nonCrossoverPreceding);
        maxFacilityReach = Math.max(maxFacilityReach, tapReach + 12);
      }
    }

    // Emit tail-tracks along main-line yUp/yDown running past all facilities on that terminal end
    for (const tf of tailTracks) {
      const tStatus = tf.status ?? st.status;
      const reach = tf.extendPastFacilities === false
        ? 36 + tf.length
        : Math.max(36 + tf.length, maxFacilityReach + 8);
      const endX = sPos.x + dir * reach;
      const ys = tf.trackCount === 1 ? [yCenter] : [yUp, yDown];
      ys.forEach((yy, idx) => {
        tracks.push({
          id: `fac_${tf.id}_${idx}`,
          entityKind: 'facility',
          entityId: tf.id,
          label: tf.note || `${st.name}尽头轨`,
          points: [
            { x: sPos.x, y: yy },
            { x: endX, y: yy },
          ],
          status: tStatus,
          width: 4,
          isMainLine: true,
          note: tf.note,
          meta: { kind: 'tail-track', side },
        });
        if (tf.targetLineName) {
          portals.push({
            id: `portal_${tf.id}_${idx}`,
            entityKind: 'facility',
            entityId: tf.id,
            x: endX + dir * 6,
            y: yy,
            dir,
            label: tf.targetLineName,
            hideLabel: idx > 0,
            status: tStatus,
            portalType: 'connecting-line',
          });
        } else if (tf.hasBufferStop) {
          bufferStops.push({
            id: `bs_${tf.id}_${idx}`,
            x: endX,
            y: yy,
            dir,
            status: tStatus,
          });
        }
      });
    }
  }

  // 3. Compile Depots (including facility-end parallel 45° leads & station leads)
  const depotBoxW = DEPOT_BOX_WIDTH;
  const depotBoxH = 30;
  const mainRails = tracks.filter((track) => track.isMainLine);

  for (const d of data.depots) {
    if (d.anchor.type === 'facility-end') {
      const port = facilityPorts.get(d.anchor.facilityId);
      if (!port) continue;
      port.connectedToDepot = true;
      const leadStart = tracks.length;

      const signY = d.anchor.ySide === 'down' ? 1 : -1;
      const yDist = d.anchor.yDistance;
      const midY =
        port.tracks.length >= 2
          ? (port.tracks[0].y + port.tracks[port.tracks.length - 1].y) / 2
          : (port.tracks[0]?.y ?? BASE_Y);
      const depotY = midY + signY * yDist;
      const depotEdgeY = depotY - signY * (depotBoxH / 2);

      if (port.tracks.length >= 2) {
        // Strict parallel 45° bends from two outer center tracks (e.g. Xianshuigubei -> Shuangqiaohe Depot)
        const pTop = port.tracks[0];
        const pBot = port.tracks[port.tracks.length - 1];
        const sep = Math.abs(pBot.y - pTop.y);
        const halfSep = sep / 2;
        const maxBend = Math.max(halfSep + 1, Math.abs(depotEdgeY - midY));
        const bend = Math.min(d.anchor.bendLength, maxBend);
        const dirX = port.dir;
        const elbowY = midY + signY * bend;

        // Adjust X advance so both angled segments stay at exact 45° slope while keeping parallel horizontal gap
        const topDx = dirX * (bend + (signY === 1 ? halfSep : -halfSep));
        const botDx = dirX * (bend + (signY === 1 ? -halfSep : halfSep));
        const topElbowX = pTop.x + topDx;
        const botElbowX = pBot.x + botDx;

        tracks.push(
          {
            id: `dep_${d.id}_lead_1`,
            entityKind: 'depot',
            entityId: d.id,
            label: `${d.name}出入段线`,
            points: [
              pTop,
              { x: topElbowX, y: elbowY },
              { x: topElbowX, y: depotEdgeY },
            ],
            status: d.status,
            width: 2.5,
            note: d.note,
          },
          {
            id: `dep_${d.id}_lead_2`,
            entityKind: 'depot',
            entityId: d.id,
            label: `${d.name}出入段线`,
            points: [
              pBot,
              { x: botElbowX, y: elbowY },
              { x: botElbowX, y: depotEdgeY },
            ],
            status: d.status,
            width: 2.5,
            note: d.note,
          },
        );

        const boxCenterX = (topElbowX + botElbowX) / 2;
        depotsIR.push({
          id: d.id,
          name: d.name,
          x: boxCenterX - depotBoxW / 2,
          y: depotY - depotBoxH / 2,
          width: depotBoxW,
          height: depotBoxH,
          status: d.status,
          note: d.note,
          connectionLabel: stationsById[port.stationId]?.name ?? port.stationId,
        });
      } else if (port.tracks.length === 1) {
        const p = port.tracks[0];
        const bend = Math.min(d.anchor.bendLength, Math.max(1, Math.abs(depotEdgeY - p.y)));
        const elbowX = p.x + port.dir * bend;
        const elbowY = p.y + signY * bend;
        tracks.push({
          id: `dep_${d.id}_lead`,
          entityKind: 'depot',
          entityId: d.id,
          label: `${d.name}出入段线`,
          points: [
            p,
            { x: elbowX, y: elbowY },
            { x: elbowX, y: depotEdgeY },
          ],
          status: d.status,
          width: 2.5,
          note: d.note,
        });
        depotsIR.push({
          id: d.id,
          name: d.name,
          x: elbowX - depotBoxW / 2,
          y: depotY - depotBoxH / 2,
          width: depotBoxW,
          height: depotBoxH,
          status: d.status,
          note: d.note,
          connectionLabel: stationsById[port.stationId]?.name ?? port.stationId,
        });
      }
      if (d.anchor.nonConnectingCrossing) {
        for (const lead of tracks.slice(leadStart)) {
          markDepotCrossing(lead, stationPositions[port.stationId].y, signY, mainRails);
        }
      }
    } else {
      const st = stationsById[d.anchor.stationId];
      const sPos = stationPositions[d.anchor.stationId];
      if (!st || !sPos || !visibleStationIds.has(st.id)) continue;

      const dir: 1 | -1 = d.anchor.side === 'west' ? -1 : 1;
      const signY = d.anchor.ySide === 'up' ? -1 : 1;
      const yBaseTrack = signY === -1 ? sPos.y - TRACK_SPACING : sPos.y + TRACK_SPACING;
      const yDist = d.anchor.yDistance;
      const depotCenterY = sPos.y + signY * yDist;
      const depotEdgeY = depotCenterY - signY * (depotBoxH / 2);

      // Standard leads start beyond the turns and passing loops on the selected approach.
      const key = getFacilityGroupKey(st.id, d.anchor.side);
      const sideCrossovers = (facGroupMap.get(key)?.list ?? []).filter(
        (f) => f.kind === 'crossover',
      );
      const passingReach = Math.max(
        ...(passingLoopsByStation.get(st.id) ?? []).map((pl) => pl.length / 2 + 24),
        0,
      );
      const baseStartDist = Math.max(36 + sideCrossovers.length * 28 + 10, passingReach);
      const rootX = sPos.x + dir * baseStartDist;
      const leadDiag = Math.abs(depotEdgeY - yBaseTrack);

      if (d.anchor.leadType === 'single') {
        const targetX = rootX + dir * leadDiag;
        tracks.push({
          id: `dep_${d.id}_single`,
          entityKind: 'depot',
          entityId: d.id,
          label: `${d.name}出入段线`,
          points: [
            { x: rootX, y: yBaseTrack },
            { x: targetX, y: depotEdgeY },
          ],
          status: d.status,
          width: 2.5,
          note: d.note,
        });
        depotsIR.push({
          id: d.id,
          name: d.name,
          x: targetX - depotBoxW / 2,
          y: depotCenterY - depotBoxH / 2,
          width: depotBoxW,
          height: depotBoxH,
          status: d.status,
          note: d.note,
          connectionLabel: st.name,
        });
      } else if (d.anchor.leadType === 'double') {
        const anchor = d.anchor;
        const crossover = sideCrossovers.find((facility) => facility.id === anchor.straddleCrossoverId);
        const crossoverTracks = crossover ? facilityTracksMap.get(crossover.id) : undefined;
        const switchTaps = anchor.tapCrossoverIds?.flatMap((facilityId) => {
          if (!sideCrossovers.some((facility) => facility.id === facilityId)) return [];
          const roots = new Set(
            (facilityTracksMap.get(facilityId) ?? [])
              .flatMap((track) => track.points.filter((point) => point.y === yBaseTrack).map((point) => point.x)),
          );
          return roots.size === 1 ? [...roots].map((x) => dir * (x - sPos.x)) : [];
        });
        const reaches = crossoverTracks?.flatMap((track) => track.points.map((point) => dir * (point.x - sPos.x)));
        const tapReaches = switchTaps?.length === 2 && switchTaps[0] !== switchTaps[1]
          ? switchTaps.sort((a, b) => b - a)
          : reaches?.length ? [Math.max(...reaches) + 4, Math.min(...reaches) - 4] : undefined;
        if (tapReaches) {
          const lanes = tapReaches.map((reach, index) => {
            const y = depotCenterY + signY * (index === 0 ? -7 : 7);
            return {
              reach,
              y,
              bendReach: reach + Math.abs(y - yBaseTrack),
            };
          });
          const portReach = Math.max(...lanes.map((lane) => lane.bendReach)) + anchor.leadLength;
          const portX = sPos.x + dir * portReach;
          for (const [index, lane] of lanes.entries()) {
            tracks.push({
              id: `dep_${d.id}_d${index + 1}`,
              entityKind: 'depot',
              entityId: d.id,
              label: `${d.name}出入场线`,
              points: [
                { x: sPos.x + dir * lane.reach, y: yBaseTrack },
                { x: sPos.x + dir * lane.bendReach, y: lane.y },
                { x: portX, y: lane.y },
              ],
              status: d.status,
              width: 2.5,
              note: d.note,
            });
          }
          depotsIR.push({
            id: d.id,
            name: d.name,
            x: dir === -1 ? portX - depotBoxW : portX,
            y: depotCenterY - depotBoxH / 2,
            width: depotBoxW,
            height: depotBoxH,
            status: d.status,
            note: d.note,
            connectionLabel: st.name,
          });
          continue;
        }

        const sep = 26;
        const x1 = rootX;
        const x2 = rootX + dir * sep;
        const tx1 = x1 + dir * leadDiag;
        const tx2 = x2 + dir * leadDiag;
        tracks.push(
          {
            id: `dep_${d.id}_d1`,
            entityKind: 'depot',
            entityId: d.id,
            label: `${d.name}出入段线`,
            points: [
              { x: x1, y: yBaseTrack },
              { x: tx1, y: depotEdgeY },
            ],
            status: d.status,
            width: 2.5,
            note: d.note,
          },
          {
            id: `dep_${d.id}_d2`,
            entityKind: 'depot',
            entityId: d.id,
            label: `${d.name}出入段线`,
            points: [
              { x: x2, y: yBaseTrack },
              { x: tx2, y: depotEdgeY },
            ],
            status: d.status,
            width: 2.5,
            note: d.note,
          },
        );
        const cx = (tx1 + tx2) / 2;
        depotsIR.push({
          id: d.id,
          name: d.name,
          x: cx - depotBoxW / 2,
          y: depotCenterY - depotBoxH / 2,
          width: depotBoxW,
          height: depotBoxH,
          status: d.status,
          note: d.note,
          connectionLabel: st.name,
        });
      } else {
        const anchor = d.anchor;
        const centerX = anchor.straddleStation ? sPos.x : rootX + dir * (14 + leadDiag);
        const makeLead = (side: 'west' | 'east') => {
          const sign = side === 'west' ? -1 : 1;
          const endX = centerX + 14 * sign;
          const bendStart = { x: endX + leadDiag * sign, y: yBaseTrack };
          const end = { x: endX, y: depotEdgeY };
          if (!anchor.straddleStation) return [bendStart, end];
          const sideCrossCount = crossoverCountByGroup.get(getFacilityGroupKey(st.id, side)) ?? 0;
          const { tapReach } = computeStationDepotReach(sideCrossCount, anchor);
          const root = { x: centerX + tapReach * sign, y: yBaseTrack };
          const rise = Math.min(leadDiag, tapReach - 14);
          return [root, { x: root.x - rise * sign, y: depotEdgeY }, end]
            .filter((point, index, points) => index === 0 || point.x !== points[index - 1].x);
        };
        tracks.push(
          {
            id: `dep_${d.id}_ew_l`,
            entityKind: 'depot',
            entityId: d.id,
            label: `${d.name}八字接轨(西)`,
            points: makeLead('west'),
            status: d.status,
            width: 2.5,
            note: d.note,
          },
          {
            id: `dep_${d.id}_ew_r`,
            entityKind: 'depot',
            entityId: d.id,
            label: `${d.name}八字接轨(东)`,
            points: makeLead('east'),
            status: d.status,
            width: 2.5,
            note: d.note,
          },
        );
        depotsIR.push({
          id: d.id,
          name: d.name,
          x: centerX - depotBoxW / 2,
          y: depotCenterY - depotBoxH / 2,
          width: depotBoxW,
          height: depotBoxH,
          status: d.status,
          note: d.note,
          connectionLabel: st.name,
        });
      }
    }
  }

  // Emit buffer stops for center-tracks that were NOT connected to a depot
  for (const item of pendingCenterBufferStops) {
    const port = facilityPorts.get(item.facilityId);
    if (!port?.connectedToDepot) {
      bufferStops.push(...item.stops);
    }
  }

  // 4. Compile Custom Tracks (escape hatch for arbitrary special trackwork)
  for (const ct of data.customTracks) {
    const pts: Point2D[] = [];
    for (const p of ct.points) {
      if (!visibleStationIds.has(p.stationId)) continue;
      const stPos = stationPositions[p.stationId];
      if (!stPos) continue;
      pts.push({
        x: stPos.x + p.dx,
        y: stPos.y + p.trackSlot * TRACK_SPACING,
      });
    }
    if (pts.length >= 2) {
      tracks.push({
        id: `ct_${ct.id}`,
        entityKind: 'custom-track',
        entityId: ct.id,
        label: ct.label || ct.note || '特殊配线',
        points: pts,
        status: ct.status,
        width: 2.5,
        style: ct.style,
        note: ct.note,
      });

      if (ct.hasBridgeGap && pts.length >= 2) {
        const midIdx = Math.floor(pts.length / 2) - 1;
        const a = pts[midIdx];
        const b = pts[midIdx + 1];
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        const angleDeg = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
        bridges.push({
          id: `br_${ct.id}`,
          x: mx,
          y: my,
          angleDeg,
          width: 14,
        });
      }

      if (ct.label) {
        const firstPt = pts[0];
        const lastPt = pts[pts.length - 1];
        const endsUpward = lastPt.y < firstPt.y - 4;
        const endsLeftward = lastPt.x < firstPt.x;
        labels.push({
          id: `lbl_ct_${ct.id}`,
          x: endsUpward ? lastPt.x : endsLeftward ? lastPt.x - 6 : lastPt.x + 6,
          y: endsUpward ? lastPt.y - 8 : lastPt.y + 4,
          text: ct.label,
          anchor: endsUpward ? 'middle' : endsLeftward ? 'end' : 'start',
          priority: 'secondary',
          italic: ct.style === 'abandoned',
          colorHint: ct.style === 'abandoned' ? 'muted' : 'normal',
        });
      }
    }
  }

  // 5. Compile Visible Stations & Primary Labels
  const hasDownBranch = new Set<string>();
  const hasUpBranch = new Set<string>();
  for (const seg of data.segments) {
    if (!visibleStationIds.has(seg.source) || !visibleStationIds.has(seg.target)) continue;
    const sPos = stationPositions[seg.source];
    const tPos = stationPositions[seg.target];
    if (!sPos || !tPos) continue;
    if (tPos.y - sPos.y > 10) hasDownBranch.add(seg.source);
    if (sPos.y - tPos.y > 10) hasDownBranch.add(seg.target);
    if (tPos.y - sPos.y < -10) hasUpBranch.add(seg.source);
    if (sPos.y - tPos.y < -10) hasUpBranch.add(seg.target);
  }

  for (const st of visibleStations) {
    const pos = stationPositions[st.id];
    stationsIR.push({
      id: st.id,
      name: st.name,
      x: pos.x,
      y: pos.y,
      radius: STATION_RADIUS,
      status: st.status,
      type: st.type,
      platformType: st.platformType,
      transferLines: st.transferLines,
      note: st.note,
      progress: st.progress,
      yLevel: st.yLevel,
    });

    const placeAbove = hasDownBranch.has(st.id) && !hasUpBranch.has(st.id);
    labels.push({
      id: `lbl_st_${st.id}`,
      x: pos.x,
      y: placeAbove ? pos.y - 24 : pos.y + 30,
      text: st.name,
      anchor: 'middle',
      priority: 'primary',
    });
  }

  // 6. Compute tight bounding box across all primitives
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  const expand = (x: number, y: number, pad = 20) => {
    minX = Math.min(minX, x - pad);
    minY = Math.min(minY, y - pad);
    maxX = Math.max(maxX, x + pad);
    maxY = Math.max(maxY, y + pad);
  };

  for (const s of stationsIR) expand(s.x, s.y, 44);
  for (const t of tracks) for (const p of t.points) expand(p.x, p.y, 24);
  for (const d of depotsIR) {
    expand(d.x, d.y, 20);
    expand(d.x + d.width, d.y + d.height, 20);
  }
  for (const p of portals) expand(p.x, p.y, 48);
  for (const bs of bufferStops) expand(bs.x, bs.y, 16);
  for (const br of bridges) expand(br.x, br.y, br.width / 2 + 8);
  for (const to of turnouts) expand(to.x, to.y, 12);
  for (const lbl of labels) {
    const estW = lbl.text.length * (lbl.priority === 'primary' ? 12 : 10);
    if (lbl.anchor === 'middle') {
      expand(lbl.x - estW / 2, lbl.y, 14);
      expand(lbl.x + estW / 2, lbl.y, 14);
    } else if (lbl.anchor === 'start') {
      expand(lbl.x, lbl.y, 14);
      expand(lbl.x + estW, lbl.y, 14);
    } else {
      expand(lbl.x - estW, lbl.y, 14);
      expand(lbl.x, lbl.y, 14);
    }
  }

  if (!Number.isFinite(minX)) {
    minX = 0;
    minY = 0;
    maxX = 600;
    maxY = 360;
  }

  if (maxX - minX < 300) {
    const extra = (300 - (maxX - minX)) / 2;
    minX -= extra;
    maxX += extra;
  }
  if (maxY - minY < 240) {
    const extra = (240 - (maxY - minY)) / 2;
    minY -= extra;
    maxY += extra;
  }

  return {
    topology: data.topology,
    tracks,
    bridges,
    turnouts,
    bufferStops,
    stations: stationsIR,
    depots: depotsIR,
    portals,
    labels,
    stationPositions,
    bounds: {
      minX,
      minY,
      maxX,
      maxY,
      width: maxX - minX,
      height: maxY - minY,
    },
    sourceData: {
      stationsById,
      segmentsById,
      facilitiesById,
      depotsById,
      customTracksById,
    },
  };
}
