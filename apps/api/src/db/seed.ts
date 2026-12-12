import crypto from 'node:crypto';
import path from 'node:path';
import { and, eq } from 'drizzle-orm';
import { LineDataSchema, computeLineStats } from '@subway/shared';
import { db, ensureSchema, DB_PATH } from './index.js';
import { admins, cities, lineRevisions, lines, milestones } from './schema.js';
import { SEED_CITIES, SEED_LINES } from './seed-data.js';

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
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
          changeNote: '初始迁移导入（基于原有线路数据）',
          createdAt: now,
        })
        .run();
    }

    // Seed milestones if none exist yet for this line (refresh demo & verified showcase lines)
    const existingMilestones = db
      .select()
      .from(milestones)
      .where(eq(milestones.lineId, lineId))
      .all();
    const shouldRefreshMilestones =
      existingMilestones.length === 0 ||
      line.cityCode === 'demo' ||
      (line.cityCode === 'beijing' && line.code === 'line1');
    if (shouldRefreshMilestones) {
      if (existingMilestones.length > 0) {
        db.delete(milestones).where(eq(milestones.lineId, lineId)).run();
      }
      for (const m of line.milestones) {
        db.insert(milestones)
          .values({
            lineId,
            eventDate: m.eventDate,
            title: m.title,
            description: m.description ?? null,
            targetType: m.targetType,
            targetId: m.targetId ?? null,
            sourceUrl: m.sourceUrl ?? null,
            createdAt: now,
          })
          .run();
      }
    }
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
        passwordHash: hashPassword(defaultPassword),
        role: 'admin',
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
