import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { and, desc, eq } from 'drizzle-orm';
import { LineDataSchema, computeLineStats, type LineData } from '@subway/shared';
import { db, ensureSchema, DB_PATH, sqlite } from './index.js';
import { admins, cities, lineRevisions, lines, milestones, seedBaselines } from './schema.js';
import { mergeLineData } from './merge.js';
import { SEED_CITIES, SEED_LINES, type SeedMilestone } from './seed-data.js';
import { hashPassword } from '../utils/auth.js';

const INITIAL_REVISION_NOTE = '初始迁移导入（基于原有线路数据）';
const REFERENCE_REVISION_NOTE = '核对天津配线参考图及百科进度';
const BEIJING_REFERENCE_REVISION_NOTE = '核对北京2号线配线图及百科资料';
const BEIJING_NEW_REFERENCE_REVISION_NOTE = '核对北京在建线路环评及百科资料';
const BEIJING_BJMTR_REFERENCE_REVISION_NOTE = '核对京港地铁线路配线图及百科资料';
const DEFAULT_SEED_REVISION_NOTE = '同步内置配线更新';
const MERGED_REVISION_PREFIX = '合并同步内置配线更新';

const SEED_REVISION_NOTES = new Set([
  INITIAL_REVISION_NOTE,
  REFERENCE_REVISION_NOTE,
  BEIJING_REFERENCE_REVISION_NOTE,
  BEIJING_NEW_REFERENCE_REVISION_NOTE,
  BEIJING_BJMTR_REFERENCE_REVISION_NOTE,
  DEFAULT_SEED_REVISION_NOTE,
]);

function sha256(content: string): string {
  return crypto.createHash('sha256').update(content).digest('hex');
}

function upsertSeedBaseline(
  tx: Pick<typeof db, 'insert'>,
  lineId: number,
  seedHash: string,
  seedDataJson: string,
  now: string,
): void {
  tx.insert(seedBaselines)
    .values({
      lineId,
      seedHash,
      seedDataJson,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: seedBaselines.lineId,
      set: {
        seedHash,
        seedDataJson,
        updatedAt: now,
      },
    })
    .run();
}

function getSeedReferenceNote(cityCode: string, code: string): string {
  if (cityCode === 'tianjin') return REFERENCE_REVISION_NOTE;
  if (cityCode === 'beijing' && code === 'line2') return BEIJING_REFERENCE_REVISION_NOTE;
  if (cityCode === 'beijing' && (code === 'line22' || code === 'line28' || code === 'lineM101')) {
    return BEIJING_NEW_REFERENCE_REVISION_NOTE;
  }
  if (
    cityCode === 'beijing' &&
    (code === 'line4' || code === 'line14' || code === 'line16' || code === 'line17')
  ) {
    return BEIJING_BJMTR_REFERENCE_REVISION_NOTE;
  }
  return DEFAULT_SEED_REVISION_NOTE;
}

function isSeedRevisionNote(changeNote: string): boolean {
  return SEED_REVISION_NOTES.has(changeNote) || changeNote.startsWith(MERGED_REVISION_PREFIX);
}

// Published seed layouts before this audit (f0de8a9). Reseeding did not update revision history.
const LEGACY_TIANJIN_SEED_DIGESTS: Readonly<Record<string, string>> = {
  line1: '68d9cee2c874f4e8fcc3e6a088126626675bb176ed057763a6a7108072781e05',
  line2: 'ab7f0e2b4c69cef423690a8c1285e12995f0e64edc560d4c718d10ad4e3347a1',
  line3: '936d430a1eb5fbad00051bbab02245604adfa86edd5454d3522c8ff3f7685248',
  line4: '2aacca7a5a2884651bd60a1750c7997b11736e7a095c75b7ac56a126298df8d7',
  line5: '753097a987130226dedb32356077f8594a09853b1e6d4e5c8636658665399719',
  line6: '784e2adda52ae648af07353373b3ab52d097cfdc0d2e555dbd2eb186c849a922',
  line7: '37de8ce0167fcf15a937c12c11ff2e1fc3da69f11c2cf3920111da9ef0c0be3d',
  line8: '0f8850b46c504d755afc0b7242826984ba970432ec3ddfee9b18f5ffe871fb5d',
  line9: '3f8756f1477b598760a9e4aaf38cbdd5780cb2fcc6bcb23e13bd9191ade23eca',
  line10: '6cb2e41f3e120991834b871a112de6be271cc4f809d2af52d89b2e2e78543144',
  line11: '4fd38f3c9fdafa1d4e5819c76f79f91bcda99627bbee55ea0fb715731c5fa8e9',
  jinjing: '630aebbe2707d26e164ed980a018b86151446d055c75055ea82e41a299f1b010',
  lineZ4: '156b5acfc5f2cc2a4f95c8ef20536b0aceb15f0fd5c42162193b845876a6388e',
};

const LEGACY_TIANJIN_COLORS: Readonly<Record<string, string>> = {
  line1: '#D13438',
  line2: '#E2C800',
  line3: '#00A0C9',
  line4: '#007C42',
  line5: '#E56B07',
  line6: '#B53784',
  line7: '#BD8A43',
  line8: '#75408E',
  line9: '#004EA2',
  line10: '#B8CA00',
  line11: '#004186',
  jinjing: '#E89CA4',
  lineZ4: '#0078D4',
};

// Provisional colors used when the Beijing under-construction lines were first imported,
// before the official DB11/T 657.2 values were checked. Only migrate untouched values.
const LEGACY_BEIJING_COLORS: Readonly<Record<string, string>> = {
  line22: '#E4007F',
  line28: '#8C6BB1',
  lineM101: '#00A0A0',
};

export function updateLegacyBeijingLineColors(): void {
  db.transaction((tx) => {
    for (const { cityCode, code, lineColor } of SEED_LINES) {
      const legacyColor = LEGACY_BEIJING_COLORS[code];
      if (cityCode !== 'beijing' || !legacyColor) continue;

      tx.update(lines)
        .set({ lineColor })
        .where(and(eq(lines.cityCode, cityCode), eq(lines.code, code), eq(lines.lineColor, legacyColor)))
        .run();
    }
  });
}

export function updateLegacyTianjinLineColors(): void {
  db.transaction((tx) => {
    for (const { cityCode, code, lineColor } of SEED_LINES) {
      const legacyColor = LEGACY_TIANJIN_COLORS[code];
      if (cityCode !== 'tianjin' || !legacyColor) continue;

      tx.update(lines)
        .set({ lineColor })
        .where(and(eq(lines.cityCode, cityCode), eq(lines.code, code), eq(lines.lineColor, legacyColor)))
        .run();
    }
  });
}

function syncSeedMilestones(
  tx: Pick<typeof db, 'select' | 'insert' | 'delete'>,
  lineId: number,
  entries: SeedMilestone[],
  now: string,
): void {
  const seedFilter = and(eq(milestones.lineId, lineId), eq(milestones.isSeed, true));
  const current = tx.select({
    eventDate: milestones.eventDate,
    title: milestones.title,
    description: milestones.description,
    targetType: milestones.targetType,
    targetId: milestones.targetId,
    sourceUrl: milestones.sourceUrl,
  }).from(milestones).where(seedFilter).orderBy(milestones.id).all();
  const next = entries.map((entry) => ({
    eventDate: entry.eventDate,
    title: entry.title,
    description: entry.description ?? null,
    targetType: entry.targetType,
    targetId: entry.targetId ?? null,
    sourceUrl: entry.sourceUrl ?? null,
  }));
  if (JSON.stringify(current) === JSON.stringify(next)) return;

  tx.delete(milestones).where(seedFilter).run();
  if (next.length > 0) {
    tx.insert(milestones).values(next.map((entry) => ({
      ...entry,
      lineId,
      isSeed: true,
      createdAt: now,
    }))).run();
  }
}

export function updateSeedReferences(): void {
  const now = new Date().toISOString();
  db.transaction((tx) => {
    // The old seed also replaced Beijing Line 1 and demo timelines during full batch imports.
    sqlite.exec(`
      UPDATE milestones SET is_seed = 1
      WHERE is_seed = 0 AND source_url IS NULL AND description IS NULL AND EXISTS (
        SELECT 1 FROM lines l WHERE l.id = milestones.line_id
          AND ((l.city_code = 'beijing' AND l.code = 'line1') OR l.city_code = 'demo')
          AND l.updated_at = milestones.created_at
          AND (SELECT COUNT(*) FROM lines batch WHERE batch.updated_at = l.updated_at) > 1
      );
    `);
    for (const seed of SEED_LINES) {
      const line = tx.select().from(lines)
        .where(and(eq(lines.cityCode, seed.cityCode), eq(lines.code, seed.code))).get();
      if (!line) continue;

      if (seed.logoUrl && line.logoUrl === null) {
        tx.update(lines)
          .set({ logoUrl: seed.logoUrl })
          .where(eq(lines.id, line.id))
          .run();
      }

      syncSeedMilestones(tx, line.id, seed.milestones, now);

      try {
        const seedData = LineDataSchema.parse(seed.data);
        const seedJson = JSON.stringify(seedData);
        const seedHash = sha256(seedJson);

        const baseline = tx.select().from(seedBaselines)
          .where(eq(seedBaselines.lineId, line.id)).get();
        if (baseline && baseline.seedHash === seedHash) continue;

        let baseData: LineData | undefined;
        if (baseline) {
          baseData = LineDataSchema.parse(JSON.parse(baseline.seedDataJson));
        } else if (line.currentDataJson === seedJson) {
          upsertSeedBaseline(tx, line.id, seedHash, seedJson, now);
          continue;
        } else if (
          seed.cityCode === 'tianjin' &&
          sha256(line.currentDataJson) === LEGACY_TIANJIN_SEED_DIGESTS[seed.code]
        ) {
          baseData = LineDataSchema.parse(JSON.parse(line.currentDataJson));
        } else {
          const revisions = tx.select().from(lineRevisions)
            .where(eq(lineRevisions.lineId, line.id))
            .orderBy(desc(lineRevisions.version))
            .all();
          const seedRev = revisions.find(
            (rev) => rev.operatorId === null && isSeedRevisionNote(rev.changeNote),
          );
          if (!seedRev) continue;
          baseData = LineDataSchema.parse(JSON.parse(seedRev.dataJson));
        }

        const localData = LineDataSchema.parse(JSON.parse(line.currentDataJson));
        const merged = mergeLineData(baseData, localData, seedData);
        const hasValidationFallback = merged.conflicts.some((c) => c.field === 'schemaValidation');
        if (hasValidationFallback) {
          console.warn(
            `[seed-merge] ${seed.cityCode}/${seed.code}: skipped baseline update due to schema validation fallback (${merged.conflicts.find((c) => c.field === 'schemaValidation')?.seedValue ?? 'unknown'})`,
          );
          continue;
        }

        upsertSeedBaseline(tx, line.id, seedHash, seedJson, now);

        if (!merged.changed) continue;

        const mergedJson = JSON.stringify(merged.data);
        const latestRevision = tx.select().from(lineRevisions)
          .where(eq(lineRevisions.lineId, line.id))
          .orderBy(desc(lineRevisions.version))
          .get();

        let version = (latestRevision?.version ?? 0) + 1;
        if (latestRevision?.dataJson !== line.currentDataJson) {
          tx.insert(lineRevisions).values({
            lineId: line.id,
            version: version++,
            dataJson: line.currentDataJson,
            changeNote: '保留核对前的当前配线',
            createdAt: now,
          }).run();
        }

        const changeNote =
          merged.localEditsPreserved === 0
            ? getSeedReferenceNote(seed.cityCode, seed.code)
            : merged.conflicts.length === 0
              ? `${MERGED_REVISION_PREFIX}（保留后台手动修改）`
              : `${MERGED_REVISION_PREFIX}（保留 ${merged.conflicts.length} 处后台手动修改冲突）`;

        tx.update(lines).set({
          topology: merged.data.topology,
          currentDataJson: mergedJson,
          statusSummaryJson: JSON.stringify(computeLineStats(merged.data)),
          updatedAt: now,
        }).where(eq(lines.id, line.id)).run();

        tx.insert(lineRevisions).values({
          lineId: line.id,
          version,
          dataJson: mergedJson,
          changeNote,
          createdAt: now,
        }).run();

        if (merged.localEditsPreserved > 0) {
          console.log(
            `[seed-merge] ${seed.cityCode}/${seed.code}: applied ${merged.seedChangesApplied} seed change(s), preserved ${merged.localEditsPreserved} local edit(s), conflicts=${merged.conflicts.length}`,
          );
        }
      } catch (err) {
        console.error(`[seed-merge] Failed to sync ${seed.cityCode}/${seed.code}:`, err);
      }
    }
  });
}

/** Insert seed lines that are not in the database yet; never touch existing rows. */
export function insertMissingSeedLines(): void {
  const now = new Date().toISOString();
  const seedCityByCode = new Map(SEED_CITIES.map((c) => [c.code, c]));

  for (const line of SEED_LINES) {
    const existing = db
      .select()
      .from(lines)
      .where(and(eq(lines.cityCode, line.cityCode), eq(lines.code, line.code)))
      .get();
    if (existing) continue;

    const validated = LineDataSchema.parse(line.data);
    const dataJson = JSON.stringify(validated);

    db.transaction((tx) => {
      const cityRow = tx.select().from(cities).where(eq(cities.code, line.cityCode)).get();
      if (!cityRow) {
        const seedCity = seedCityByCode.get(line.cityCode);
        if (!seedCity) {
          throw new Error(`Missing seed city definition for ${line.cityCode}`);
        }
        tx.insert(cities)
          .values({
            code: seedCity.code,
            name: seedCity.name,
            logoUrl: seedCity.logoUrl,
            sortOrder: seedCity.sortOrder,
            createdAt: now,
          })
          .onConflictDoNothing()
          .run();
      }

      const inserted = tx
        .insert(lines)
        .values({
          cityCode: line.cityCode,
          code: line.code,
          name: line.name,
          lineColor: line.lineColor,
          topology: validated.topology,
          logoUrl: line.logoUrl ?? null,
          backgroundUrl: line.backgroundUrl,
          currentDataJson: dataJson,
          statusSummaryJson: JSON.stringify(computeLineStats(validated)),
          published: line.published,
          updatedAt: now,
        })
        .returning()
        .get();

      tx.insert(lineRevisions)
        .values({
          lineId: inserted.id,
          version: 1,
          dataJson,
          changeNote: INITIAL_REVISION_NOTE,
          createdAt: now,
        })
        .run();
      upsertSeedBaseline(tx, inserted.id, sha256(dataJson), dataJson, now);
      syncSeedMilestones(tx, inserted.id, line.milestones, now);
    });
    console.log(`[seed] Inserted new line ${line.cityCode}/${line.code}`);
  }
}

export function runSeed(): void {
  ensureSchema();
  const now = new Date().toISOString();

  db.transaction((tx) => {
    for (const city of SEED_CITIES) {
      tx.insert(cities)
        .values({
          code: city.code,
          name: city.name,
          logoUrl: city.logoUrl,
          sortOrder: city.sortOrder,
          createdAt: now,
        })
        .onConflictDoUpdate({
          target: cities.code,
          set: {
            name: city.name,
            logoUrl: city.logoUrl,
            sortOrder: city.sortOrder,
          },
        })
        .run();
    }

    for (const line of SEED_LINES) {
      const validated = LineDataSchema.parse(line.data);
      const summary = computeLineStats(validated);
      const dataJson = JSON.stringify(validated);
      const summaryJson = JSON.stringify(summary);

      const existing = tx
        .select()
        .from(lines)
        .where(and(eq(lines.cityCode, line.cityCode), eq(lines.code, line.code)))
        .get();

      let lineId: number;
      if (existing) {
        tx.update(lines)
          .set({
            name: line.name,
            lineColor: line.lineColor,
            topology: validated.topology,
            logoUrl: line.logoUrl ?? null,
            backgroundUrl: line.backgroundUrl,
            currentDataJson: dataJson,
            statusSummaryJson: summaryJson,
            published: line.published,
            updatedAt: now,
          })
          .where(eq(lines.id, existing.id))
          .run();
        lineId = existing.id;

        const latestRev = tx
          .select({ version: lineRevisions.version, dataJson: lineRevisions.dataJson })
          .from(lineRevisions)
          .where(eq(lineRevisions.lineId, lineId))
          .orderBy(desc(lineRevisions.version))
          .get();
        if (!latestRev || latestRev.dataJson !== dataJson) {
          tx.insert(lineRevisions)
            .values({
              lineId,
              version: (latestRev?.version ?? 0) + 1,
              dataJson,
              changeNote: '显式执行种子重灌更新',
              createdAt: now,
            })
            .run();
        }
      } else {
        const inserted = tx
          .insert(lines)
          .values({
            cityCode: line.cityCode,
            code: line.code,
            name: line.name,
            lineColor: line.lineColor,
            topology: validated.topology,
            logoUrl: line.logoUrl ?? null,
            backgroundUrl: line.backgroundUrl,
            currentDataJson: dataJson,
            statusSummaryJson: summaryJson,
            published: line.published,
            updatedAt: now,
          })
          .returning()
          .get();
        lineId = inserted.id;

        tx.insert(lineRevisions)
          .values({
            lineId,
            version: 1,
            dataJson,
            changeNote: INITIAL_REVISION_NOTE,
            createdAt: now,
          })
          .run();
      }

      syncSeedMilestones(tx, lineId, line.milestones, now);
      upsertSeedBaseline(tx, lineId, sha256(dataJson), dataJson, now);
    }

    // Ensure default admin exists
    const defaultUsername = process.env.ADMIN_USERNAME || 'admin';
    const hasCustomPassword = Boolean(process.env.ADMIN_DEFAULT_PASSWORD);
    const defaultPassword = process.env.ADMIN_DEFAULT_PASSWORD || 'admin123';
    const isProd = process.env.NODE_ENV === 'production';
    const existingAdmin = tx
      .select()
      .from(admins)
      .where(eq(admins.username, defaultUsername))
      .get();

    if (!existingAdmin) {
      tx.insert(admins)
        .values({
          username: defaultUsername,
          displayName: '系统超级管理员',
          passwordHash: hashPassword(defaultPassword),
          role: 'super_admin',
          scopeType: 'all',
          allowedCitiesJson: null,
          allowedLinesJson: null,
          disabled: false,
          mustChangePassword: isProd && !hasCustomPassword,
          createdAt: now,
        })
        .run();
      if (!isProd && !hasCustomPassword) {
        console.log(
          `[seed] Created default admin account: username="${defaultUsername}" password="${defaultPassword}"`,
        );
      } else {
        console.log(`[seed] Created default admin account: username="${defaultUsername}"`);
      }
    }
  });

  console.log(`[seed] Seeded ${SEED_CITIES.length} cities and ${SEED_LINES.length} lines into ${DB_PATH}`);
}

const isDirectRun =
  Boolean(process.argv[1]) && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  runSeed();
}
