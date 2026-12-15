import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Database from 'better-sqlite3';
import { LineDataSchema } from '@subway/shared';
import { diffLineData, type LineDiffEntry } from './merge.js';
import { SEED_CITIES, SEED_LINES } from './seed-data.js';

interface DbLineRow {
  id: number;
  city_code: string;
  code: string;
  name: string;
  updated_at: string;
  current_data_json: string;
}

interface DbCityRow {
  code: string;
  name: string;
}

interface DbMilestoneRow {
  line_id: number;
  event_date: string;
  title: string;
  target_type: string;
  target_id: string | null;
  source_url: string | null;
}

function resolveDbPath(): string {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const dataDir = process.env.SUBWAY_DATA_DIR
    ? path.resolve(process.env.SUBWAY_DATA_DIR)
    : path.resolve(__dirname, '../../data');
  return path.join(dataDir, 'subway.db');
}

function formatValue(val: unknown): string {
  if (val === undefined) return '(none)';
  const json = JSON.stringify(val);
  return json.length > 100 ? `${json.slice(0, 97)}...` : json;
}

function formatDiffLine(entry: LineDiffEntry): string {
  const target = entry.itemId ? `${entry.collection}:${entry.itemId}` : entry.collection;
  if (entry.kind === 'added') {
    return `  + [${target}] added in DB: ${formatValue(entry.localValue)}`;
  }
  if (entry.kind === 'removed') {
    return `  - [${target}] removed from DB (exists in seed): ${formatValue(entry.seedValue)}`;
  }
  return `  ~ [${target}] ${entry.field ?? 'value'}: seed=${formatValue(entry.seedValue)} -> db=${formatValue(entry.localValue)}`;
}

function main(): void {
  const args = process.argv.slice(2);
  const asJson = args.includes('--json');
  const filterArg = args.find((a) => !a.startsWith('-'));

  const dbPath = resolveDbPath();
  if (!fs.existsSync(dbPath)) {
    if (asJson) {
      console.log(JSON.stringify({ dbPath, exists: false, lineDiffs: [], customCities: [], customLines: [], manualMilestones: [] }, null, 2));
    } else {
      console.log(`[db:diff] No database found at ${dbPath}.`);
    }
    return;
  }

  const db = new Database(dbPath, { readonly: true, fileMustExist: true });
  try {
    const dbCities = db.prepare('SELECT code, name FROM cities ORDER BY sort_order ASC, code ASC').all() as DbCityRow[];
    const dbLines = db.prepare('SELECT id, city_code, code, name, updated_at, current_data_json FROM lines ORDER BY city_code ASC, id ASC').all() as DbLineRow[];
    const milestoneCols = db.prepare('PRAGMA table_info(milestones)').all() as Array<{ name: string }>;
    const hasIsSeed = milestoneCols.some((c) => c.name === 'is_seed');
    const dbManualMilestones = db.prepare(
      hasIsSeed
        ? 'SELECT line_id, event_date, title, target_type, target_id, source_url FROM milestones WHERE is_seed = 0 ORDER BY event_date DESC, id DESC'
        : 'SELECT line_id, event_date, title, target_type, target_id, source_url FROM milestones ORDER BY event_date DESC, id DESC',
    ).all() as DbMilestoneRow[];

    const seedCityCodes = new Set(SEED_CITIES.map((c) => c.code));
    const seedLineMap = new Map(SEED_LINES.map((l) => [`${l.cityCode}/${l.code}`, l]));
    const dbLineById = new Map(dbLines.map((l) => [l.id, l]));

    const customCities = dbCities.filter((c) => !seedCityCodes.has(c.code));
    const customLines = dbLines
      .filter((l) => !seedLineMap.has(`${l.city_code}/${l.code}`))
      .filter((l) => !filterArg || `${l.city_code}/${l.code}` === filterArg)
      .map((l) => ({ key: `${l.city_code}/${l.code}`, name: l.name, updatedAt: l.updated_at }));

    const lineDiffs: Array<{
      key: string;
      name: string;
      updatedAt: string;
      diffs: LineDiffEntry[];
    }> = [];

    for (const dbLine of dbLines) {
      const key = `${dbLine.city_code}/${dbLine.code}`;
      if (filterArg && key !== filterArg) continue;
      const seedLine = seedLineMap.get(key);
      if (!seedLine) continue;

      try {
        const seedData = LineDataSchema.parse(seedLine.data);
        const localData = LineDataSchema.parse(JSON.parse(dbLine.current_data_json));
        const diffs = diffLineData(seedData, localData);
        if (diffs.length > 0) {
          lineDiffs.push({
            key,
            name: dbLine.name,
            updatedAt: dbLine.updated_at,
            diffs,
          });
        }
      } catch (err) {
        console.error(`[db:diff] Failed to parse/diff ${key}:`, err);
      }
    }

    const manualMilestones = dbManualMilestones
      .map((m) => {
        const line = dbLineById.get(m.line_id);
        const key = line ? `${line.city_code}/${line.code}` : `line#${m.line_id}`;
        return {
          key,
          eventDate: m.event_date,
          title: m.title,
          targetType: m.target_type,
          targetId: m.target_id,
          sourceUrl: m.source_url,
        };
      })
      .filter((m) => !filterArg || m.key === filterArg);

    if (asJson) {
      console.log(
        JSON.stringify(
          {
            dbPath,
            exists: true,
            filter: filterArg ?? null,
            lineDiffs,
            customCities,
            customLines,
            manualMilestones,
          },
          null,
          2,
        ),
      );
      return;
    }

    console.log(`[db:diff] Database: ${dbPath}${filterArg ? ` (filter: ${filterArg})` : ''}`);

    if (lineDiffs.length === 0) {
      console.log('\nBuilt-in line diagrams: all match seed files.');
    } else {
      console.log(`\nBuilt-in line diagrams with local edits (${lineDiffs.length}):`);
      for (const item of lineDiffs) {
        console.log(`\n* ${item.key} (${item.name}, updatedAt=${item.updatedAt}) [${item.diffs.length} diff(s)]`);
        for (const entry of item.diffs) {
          console.log(formatDiffLine(entry));
        }
      }
    }

    if (!filterArg && customCities.length > 0) {
      console.log(`\nCustom cities added in DB (${customCities.length}):`);
      for (const city of customCities) {
        console.log(`  + ${city.code} (${city.name})`);
      }
    }

    if (customLines.length > 0) {
      console.log(`\nCustom lines added in DB (${customLines.length}):`);
      for (const line of customLines) {
        console.log(`  + ${line.key} (${line.name}, updatedAt=${line.updatedAt})`);
      }
    }

    if (manualMilestones.length > 0) {
      console.log(`\nManual / approved-submission milestones in DB (${manualMilestones.length}):`);
      for (const m of manualMilestones) {
        console.log(`  + [${m.key}] ${m.eventDate} ${m.title} (${m.targetType}${m.targetId ? `:${m.targetId}` : ''})`);
      }
    }
  } finally {
    db.close();
  }
}

main();
