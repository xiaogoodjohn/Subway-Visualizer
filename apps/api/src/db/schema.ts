import { integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

export const cities = sqliteTable('cities', {
  code: text('code').primaryKey(),
  name: text('name').notNull(),
  logoUrl: text('logo_url'),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: text('created_at').notNull(),
});

export const lines = sqliteTable(
  'lines',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    cityCode: text('city_code')
      .notNull()
      .references(() => cities.code, { onDelete: 'cascade' }),
    code: text('code').notNull(),
    name: text('name').notNull(),
    lineColor: text('line_color').notNull().default('#0078D4'),
    topology: text('topology').notNull().default('linear'),
    logoUrl: text('logo_url'),
    backgroundUrl: text('background_url'),
    currentDataJson: text('current_data_json').notNull(),
    statusSummaryJson: text('status_summary_json').notNull(),
    published: integer('published', { mode: 'boolean' }).notNull().default(true),
    updatedAt: text('updated_at').notNull(),
  },
  (table) => [uniqueIndex('city_line_unique').on(table.cityCode, table.code)],
);

export const lineRevisions = sqliteTable('line_revisions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  lineId: integer('line_id')
    .notNull()
    .references(() => lines.id, { onDelete: 'cascade' }),
  version: integer('version').notNull(),
  dataJson: text('data_json').notNull(),
  changeNote: text('change_note').notNull(),
  operatorId: integer('operator_id'),
  createdAt: text('created_at').notNull(),
});

export const milestones = sqliteTable('milestones', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  lineId: integer('line_id')
    .notNull()
    .references(() => lines.id, { onDelete: 'cascade' }),
  eventDate: text('event_date').notNull(),
  title: text('title').notNull(),
  description: text('description'),
  targetType: text('target_type').notNull().default('line'),
  targetId: text('target_id'),
  sourceUrl: text('source_url'),
  isSeed: integer('is_seed', { mode: 'boolean' }).notNull().default(false),
  createdAt: text('created_at').notNull(),
});

export const progressSubmissions = sqliteTable('progress_submissions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  lineId: integer('line_id')
    .notNull()
    .references(() => lines.id, { onDelete: 'cascade' }),
  targetType: text('target_type').notNull(),
  targetId: text('target_id').notNull(),
  targetLabel: text('target_label').notNull(),
  beforeStatus: text('before_status').notNull(),
  proposedStatus: text('proposed_status').notNull(),
  proposedProgress: integer('proposed_progress'),
  eventDate: text('event_date'),
  description: text('description').notNull(),
  sourceUrl: text('source_url'),
  evidenceImageUrl: text('evidence_image_url'),
  submitterNickname: text('submitter_nickname').notNull().default('热心网友'),
  contact: text('contact'),
  reviewStatus: text('review_status').notNull().default('pending'),
  reviewNote: text('review_note'),
  reviewedBy: integer('reviewed_by'),
  reviewedAt: text('reviewed_at'),
  createdAt: text('created_at').notNull(),
});

export const admins = sqliteTable('admins', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  username: text('username').notNull().unique(),
  displayName: text('display_name'),
  passwordHash: text('password_hash').notNull(),
  role: text('role').notNull().default('super_admin'),
  scopeType: text('scope_type').notNull().default('all'),
  allowedCitiesJson: text('allowed_cities_json'),
  allowedLinesJson: text('allowed_lines_json'),
  disabled: integer('disabled', { mode: 'boolean' }).notNull().default(false),
  mustChangePassword: integer('must_change_password', { mode: 'boolean' }).notNull().default(false),
  failedLoginCount: integer('failed_login_count').notNull().default(0),
  lockedUntil: text('locked_until'),
  passwordChangedAt: text('password_changed_at'),
  lastLoginAt: text('last_login_at'),
  createdAt: text('created_at').notNull(),
});

export const adminRoles = sqliteTable('admin_roles', {
  code: text('code').primaryKey(),
  name: text('name').notNull(),
  description: text('description').notNull().default(''),
  permissionsJson: text('permissions_json').notNull(),
  isSystem: integer('is_system', { mode: 'boolean' }).notNull().default(false),
  createdAt: text('created_at').notNull(),
});

export const adminSessions = sqliteTable('admin_sessions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  adminId: integer('admin_id')
    .notNull()
    .references(() => admins.id, { onDelete: 'cascade' }),
  tokenHash: text('token_hash').notNull().unique(),
  ip: text('ip'),
  userAgent: text('user_agent'),
  lastActiveAt: text('last_active_at').notNull(),
  expiresAt: text('expires_at').notNull(),
  revokedAt: text('revoked_at'),
  createdAt: text('created_at').notNull(),
});

export const adminAuditLogs = sqliteTable('admin_audit_logs', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  adminId: integer('admin_id'),
  adminUsername: text('admin_username').notNull(),
  action: text('action').notNull(),
  targetType: text('target_type'),
  targetId: text('target_id'),
  detail: text('detail'),
  ip: text('ip'),
  userAgent: text('user_agent'),
  result: text('result').notNull().default('success'),
  createdAt: text('created_at').notNull(),
});

export const seedBaselines = sqliteTable('seed_baselines', {
  lineId: integer('line_id')
    .primaryKey()
    .references(() => lines.id, { onDelete: 'cascade' }),
  seedHash: text('seed_hash').notNull(),
  seedDataJson: text('seed_data_json').notNull(),
  updatedAt: text('updated_at').notNull(),
});
