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
  passwordHash: text('password_hash').notNull(),
  role: text('role').notNull().default('admin'),
  createdAt: text('created_at').notNull(),
});
