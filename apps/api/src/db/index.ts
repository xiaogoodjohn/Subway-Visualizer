import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { BUILTIN_ROLES } from '@subway/shared';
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
sqlite.pragma('busy_timeout = 5000');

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
      logo_url TEXT,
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
      is_seed INTEGER NOT NULL DEFAULT 0,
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
      display_name TEXT,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'super_admin',
      scope_type TEXT NOT NULL DEFAULT 'all',
      allowed_cities_json TEXT,
      allowed_lines_json TEXT,
      disabled INTEGER NOT NULL DEFAULT 0,
      must_change_password INTEGER NOT NULL DEFAULT 0,
      failed_login_count INTEGER NOT NULL DEFAULT 0,
      locked_until TEXT,
      password_changed_at TEXT,
      last_login_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_roles (
      code TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      permissions_json TEXT NOT NULL,
      is_system INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      admin_id INTEGER NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
      token_hash TEXT NOT NULL UNIQUE,
      ip TEXT,
      user_agent TEXT,
      last_active_at TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      revoked_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      admin_id INTEGER,
      admin_username TEXT NOT NULL,
      action TEXT NOT NULL,
      target_type TEXT,
      target_id TEXT,
      detail TEXT,
      ip TEXT,
      user_agent TEXT,
      result TEXT NOT NULL DEFAULT 'success',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS seed_baselines (
      line_id INTEGER PRIMARY KEY REFERENCES lines(id) ON DELETE CASCADE,
      seed_hash TEXT NOT NULL,
      seed_data_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_milestones_line_date
      ON milestones(line_id, event_date DESC, id DESC);
    CREATE INDEX IF NOT EXISTS idx_submissions_line_status
      ON progress_submissions(line_id, review_status);
    CREATE INDEX IF NOT EXISTS idx_submissions_status_created
      ON progress_submissions(review_status, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_admin_sessions_admin_active
      ON admin_sessions(admin_id, revoked_at, expires_at);
    CREATE INDEX IF NOT EXISTS idx_admin_audit_created
      ON admin_audit_logs(created_at DESC, id DESC);
    CREATE INDEX IF NOT EXISTS idx_admin_audit_result_action
      ON admin_audit_logs(result, action, id DESC);
  `);

  try {
    sqlite.exec(
      'CREATE UNIQUE INDEX IF NOT EXISTS idx_line_revisions_line_version ON line_revisions(line_id, version)',
    );
  } catch (err) {
    console.warn('[db] Unable to enforce unique index on line_revisions(line_id, version):', err);
  }

  const lineColumns = sqlite.prepare('PRAGMA table_info(lines)').all() as Array<{ name: string }>;
  if (!lineColumns.some((column) => column.name === 'logo_url')) {
    sqlite.exec('ALTER TABLE lines ADD COLUMN logo_url TEXT');
  }

  const milestoneColumns = sqlite.prepare('PRAGMA table_info(milestones)').all() as Array<{ name: string }>;
  if (!milestoneColumns.some((column) => column.name === 'is_seed')) {
    sqlite.transaction(() => {
      sqlite.exec(`
        ALTER TABLE milestones ADD COLUMN is_seed INTEGER NOT NULL DEFAULT 0;
        UPDATE milestones SET is_seed = 1
        WHERE source_url IS NULL AND description IS NULL AND EXISTS (
          SELECT 1 FROM line_revisions r
          WHERE r.line_id = milestones.line_id AND r.version = 1
            AND r.change_note = '初始迁移导入（基于原有线路数据）'
            AND r.created_at = milestones.created_at
        );
      `);
    })();
  }

  // Safe schema migration for existing SQLite databases
  const adminColumns = sqlite.prepare('PRAGMA table_info(admins)').all() as Array<{ name: string }>;
  const colNames = new Set(adminColumns.map((c) => c.name));
  if (!colNames.has('display_name')) {
    sqlite.exec('ALTER TABLE admins ADD COLUMN display_name TEXT');
  }
  if (!colNames.has('scope_type')) {
    sqlite.exec("ALTER TABLE admins ADD COLUMN scope_type TEXT NOT NULL DEFAULT 'all'");
  }
  if (!colNames.has('allowed_cities_json')) {
    sqlite.exec('ALTER TABLE admins ADD COLUMN allowed_cities_json TEXT');
  }
  if (!colNames.has('allowed_lines_json')) {
    sqlite.exec('ALTER TABLE admins ADD COLUMN allowed_lines_json TEXT');
  }
  if (!colNames.has('disabled')) {
    sqlite.exec('ALTER TABLE admins ADD COLUMN disabled INTEGER NOT NULL DEFAULT 0');
  }
  if (!colNames.has('must_change_password')) {
    sqlite.exec('ALTER TABLE admins ADD COLUMN must_change_password INTEGER NOT NULL DEFAULT 0');
  }
  if (!colNames.has('failed_login_count')) {
    sqlite.exec('ALTER TABLE admins ADD COLUMN failed_login_count INTEGER NOT NULL DEFAULT 0');
  }
  if (!colNames.has('locked_until')) {
    sqlite.exec('ALTER TABLE admins ADD COLUMN locked_until TEXT');
  }
  if (!colNames.has('password_changed_at')) {
    sqlite.exec('ALTER TABLE admins ADD COLUMN password_changed_at TEXT');
  }
  if (!colNames.has('last_login_at')) {
    sqlite.exec('ALTER TABLE admins ADD COLUMN last_login_at TEXT');
  }
  sqlite.exec("UPDATE admins SET role = 'super_admin' WHERE role = 'admin'");
  sqlite.exec(
    "UPDATE admins SET scope_type = 'cities' WHERE scope_type = 'all' AND allowed_cities_json IS NOT NULL AND TRIM(allowed_cities_json) NOT IN ('', '[]', 'null') AND role != 'super_admin'",
  );

  const auditColumns = sqlite
    .prepare('PRAGMA table_info(admin_audit_logs)')
    .all() as Array<{ name: string }>;
  const auditColNames = new Set(auditColumns.map((c) => c.name));
  if (!auditColNames.has('ip')) {
    sqlite.exec('ALTER TABLE admin_audit_logs ADD COLUMN ip TEXT');
  }
  if (!auditColNames.has('user_agent')) {
    sqlite.exec('ALTER TABLE admin_audit_logs ADD COLUMN user_agent TEXT');
  }
  if (!auditColNames.has('result')) {
    sqlite.exec("ALTER TABLE admin_audit_logs ADD COLUMN result TEXT NOT NULL DEFAULT 'success'");
  }

  // Upsert built-in system roles so role catalog is always synced
  const now = new Date().toISOString();
  const upsertRole = sqlite.prepare(`
    INSERT INTO admin_roles (code, name, description, permissions_json, is_system, created_at)
    VALUES (?, ?, ?, ?, 1, ?)
    ON CONFLICT(code) DO UPDATE SET
      name = excluded.name,
      description = excluded.description,
      permissions_json = excluded.permissions_json,
      is_system = 1
  `);
  for (const r of BUILTIN_ROLES) {
    upsertRole.run(r.role, r.label, r.description, JSON.stringify(r.permissions), now);
  }
}
