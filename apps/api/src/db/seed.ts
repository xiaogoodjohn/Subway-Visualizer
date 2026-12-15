import crypto from 'node:crypto';
import path from 'node:path';
import { and, desc, eq } from 'drizzle-orm';
import { LineDataSchema, computeLineStats } from '@subway/shared';
import { db, ensureSchema, DB_PATH, sqlite } from './index.js';
import { admins, cities, lineRevisions, lines, milestones } from './schema.js';
import { SEED_CITIES, SEED_LINES, type SeedMilestone } from './seed-data.js';

const INITIAL_REVISION_NOTE = '初始迁移导入（基于原有线路数据）';
const REFERENCE_REVISION_NOTE = '核对天津配线参考图及百科进度';
const BEIJING_REFERENCE_REVISION_NOTE = '核对北京2号线配线图及百科资料';
const BEIJING_NEW_REFERENCE_REVISION_NOTE = '核对北京在建线路环评及百科资料';

const AUDITED_BEIJING_LINES = new Set(['line2', 'line22', 'line28', 'lineM101']);

// Lines whose seed layout has been re-audited against published reference diagrams.
function isAuditedSeedLine(cityCode: string, code: string): boolean {
  return cityCode === 'tianjin' || (cityCode === 'beijing' && AUDITED_BEIJING_LINES.has(code));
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

      syncSeedMilestones(tx, line.id, seed.milestones, now);
      if (!isAuditedSeedLine(seed.cityCode, seed.code)) continue;
      const referenceNote = seed.cityCode === 'tianjin'
        ? REFERENCE_REVISION_NOTE
        : seed.code === 'line2'
          ? BEIJING_REFERENCE_REVISION_NOTE
          : BEIJING_NEW_REFERENCE_REVISION_NOTE;

      // Only migrate untouched imported diagrams; preserve published editor changes.
      const revision = tx.select().from(lineRevisions).where(eq(lineRevisions.lineId, line.id))
        .orderBy(desc(lineRevisions.version)).get();
      const untouchedImport = revision?.dataJson === line.currentDataJson && revision.operatorId === null && (
        (revision.version === 1 && revision.changeNote === INITIAL_REVISION_NOTE) ||
        revision.changeNote === REFERENCE_REVISION_NOTE ||
        revision.changeNote === BEIJING_REFERENCE_REVISION_NOTE ||
        revision.changeNote === BEIJING_NEW_REFERENCE_REVISION_NOTE
      );
      const legacySeed = seed.cityCode === 'tianjin' &&
        crypto.createHash('sha256').update(line.currentDataJson).digest('hex') ===
          LEGACY_TIANJIN_SEED_DIGESTS[seed.code];
      if (!untouchedImport && !legacySeed) continue;

      const data = LineDataSchema.parse(seed.data);
      const dataJson = JSON.stringify(data);
      if (dataJson === line.currentDataJson) continue;
      let version = (revision?.version ?? 0) + 1;
      if (revision?.dataJson !== line.currentDataJson) {
        tx.insert(lineRevisions).values({
          lineId: line.id,
          version: version++,
          dataJson: line.currentDataJson,
          changeNote: '保留核对前的种子配线',
          createdAt: now,
        }).run();
      }
      tx.update(lines).set({
        currentDataJson: dataJson,
        statusSummaryJson: JSON.stringify(computeLineStats(data)),
        updatedAt: now,
      }).where(eq(lines.id, line.id)).run();
      tx.insert(lineRevisions).values({
        lineId: line.id,
        version,
        dataJson,
        changeNote: referenceNote,
        createdAt: now,
      }).run();
    }
  });
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

/** Insert seed lines that are not in the database yet; never touch existing rows. */
export function insertMissingSeedLines(): void {
  const now = new Date().toISOString();
  for (const line of SEED_LINES) {
    const existing = db
      .select()
      .from(lines)
      .where(and(eq(lines.cityCode, line.cityCode), eq(lines.code, line.code)))
      .get();
    if (existing) continue;

    const validated = LineDataSchema.parse(line.data);
    const dataJson = JSON.stringify(validated);
    const inserted = db
      .insert(lines)
      .values({
        cityCode: line.cityCode,
        code: line.code,
        name: line.name,
        lineColor: line.lineColor,
        topology: validated.topology,
        backgroundUrl: line.backgroundUrl,
        currentDataJson: dataJson,
        statusSummaryJson: JSON.stringify(computeLineStats(validated)),
        published: line.published,
        updatedAt: now,
      })
      .returning()
      .get();

    db.insert(lineRevisions)
      .values({
        lineId: inserted.id,
        version: 1,
        dataJson,
        changeNote: INITIAL_REVISION_NOTE,
        createdAt: now,
      })
      .run();
    db.transaction((tx) => syncSeedMilestones(tx, inserted.id, line.milestones, now));
    console.log(`[seed] Inserted new line ${line.cityCode}/${line.code}`);
  }
}

export function runSeed(): void {
  ensureSchema();
  const now = new Date().toISOString();

  for (const city of SEED_CITIES) {
    db.insert(cities)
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

    const existing = db
      .select()
      .from(lines)
      .where(and(eq(lines.cityCode, line.cityCode), eq(lines.code, line.code)))
      .get();

    let lineId: number;
    if (existing) {
      db.update(lines)
        .set({
          name: line.name,
          lineColor: line.lineColor,
          topology: validated.topology,
          backgroundUrl: line.backgroundUrl,
          currentDataJson: dataJson,
          statusSummaryJson: summaryJson,
          published: line.published,
          updatedAt: now,
        })
        .where(eq(lines.id, existing.id))
        .run();
      lineId = existing.id;
    } else {
      const inserted = db
        .insert(lines)
        .values({
          cityCode: line.cityCode,
          code: line.code,
          name: line.name,
          lineColor: line.lineColor,
          topology: validated.topology,
          backgroundUrl: line.backgroundUrl,
          currentDataJson: dataJson,
          statusSummaryJson: summaryJson,
          published: line.published,
          updatedAt: now,
        })
        .returning()
        .get();
      lineId = inserted.id;

      db.insert(lineRevisions)
        .values({
          lineId,
          version: 1,
          dataJson,
          changeNote: INITIAL_REVISION_NOTE,
          createdAt: now,
        })
        .run();
    }

    db.transaction((tx) => syncSeedMilestones(tx, lineId, line.milestones, now));
  }

  // Ensure default local dev admin exists
  const defaultUsername = process.env.ADMIN_USERNAME || 'admin';
  const defaultPassword = process.env.ADMIN_DEFAULT_PASSWORD || 'admin123';
  const existingAdmin = db
    .select()
    .from(admins)
    .where(eq(admins.username, defaultUsername))
    .get();

  if (!existingAdmin) {
    db.insert(admins)
      .values({
        username: defaultUsername,
        displayName: '系统超级管理员',
        passwordHash: hashPassword(defaultPassword),
        role: 'super_admin',
        scopeType: 'all',
        allowedCitiesJson: null,
        allowedLinesJson: null,
        disabled: false,
        mustChangePassword: false,
        createdAt: now,
      })
      .run();
    console.log(
      `[seed] Created default admin account: username="${defaultUsername}" password="${defaultPassword}"`,
    );
  }

  console.log(`[seed] Seeded ${SEED_CITIES.length} cities and ${SEED_LINES.length} lines into ${DB_PATH}`);
}

const isDirectRun =
  process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]));

if (isDirectRun) {
  runSeed();
}
