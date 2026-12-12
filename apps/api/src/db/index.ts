import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = process.env.SUBWAY_DATA_DIR
  ? path.resolve(process.env.SUBWAY_DATA_DIR)
  : path.resolve(__dirname, '../../data');

fs.mkdirSync(dataDir, { recursive: true });
export const DB_PATH = path.join(dataDir, 'subway.db');

export const sqlite: Database.Database = new Database(DB_PATH);
sqlite.pragma('journal_mode = WAL');
sqlite.pragma('foreign_keys = ON');

export const db = drizzle(sqlite, { schema });

export function ensureSchema(): void {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS cities (
      code TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      logo_url TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS lines (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      city_code TEXT NOT NULL REFERENCES cities(code) ON DELETE CASCADE,
      code TEXT NOT NULL,
      name TEXT NOT NULL,
      line_color TEXT NOT NULL DEFAULT '#0078D4',
      topology TEXT NOT NULL DEFAULT 'linear',
      background_url TEXT,
      current_data_json TEXT NOT NULL,
      status_summary_json TEXT NOT NULL,
      published INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL,
      UNIQUE(city_code, code)
    );

    CREATE TABLE IF NOT EXISTS line_revisions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      line_id INTEGER NOT NULL REFERENCES lines(id) ON DELETE CASCADE,
      version INTEGER NOT NULL,
      data_json TEXT NOT NULL,
      change_note TEXT NOT NULL,
      operator_id INTEGER,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS milestones (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      line_id INTEGER NOT NULL REFERENCES lines(id) ON DELETE CASCADE,
      event_date TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      target_type TEXT NOT NULL DEFAULT 'line',
      target_id TEXT,
      source_url TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS progress_submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      line_id INTEGER NOT NULL REFERENCES lines(id) ON DELETE CASCADE,
      target_type TEXT NOT NULL,
      target_id TEXT NOT NULL,
      target_label TEXT NOT NULL,
      before_status TEXT NOT NULL,
      proposed_status TEXT NOT NULL,
      proposed_progress INTEGER,
      event_date TEXT,
      description TEXT NOT NULL,
      source_url TEXT,
      evidence_image_url TEXT,
      submitter_nickname TEXT NOT NULL DEFAULT '热心网友',
      contact TEXT,
      review_status TEXT NOT NULL DEFAULT 'pending',
      review_note TEXT,
      reviewed_by INTEGER,
      reviewed_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin',
      created_at TEXT NOT NULL
    );
  `);
}
