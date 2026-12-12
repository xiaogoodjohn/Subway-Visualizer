import type { FastifyInstance } from 'fastify';
import { and, asc, desc, eq, max } from 'drizzle-orm';
import { z } from 'zod';
import {
  LineDataSchema,
  LineTopologySchema,
  StatusSummarySchema,
  computeLineStats,
  type LineData,
} from '@subway/shared';
import { db, sqlite } from '../db/index.js';
import {
  admins,
  cities,
  lineRevisions,
  lines,
  milestones,
  progressSubmissions,
} from '../db/schema.js';
import {
  buildClearSessionCookie,
  buildSessionCookie,
  getAdminFromRequest,
  requireAdmin,
  signSessionToken,
  verifyPassword,
} from '../utils/auth.js';

const LoginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

const CityCreateSchema = z.object({
  code: z.string().min(1).max(40).regex(/^[a-z0-9-]+$/),
  name: z.string().min(1).max(40),
  logoUrl: z.string().nullable().optional(),
  sortOrder: z.number().int().default(10),
});

const CityUpdateSchema = z.object({
  name: z.string().min(1).max(40).optional(),
  logoUrl: z.string().nullable().optional(),
  sortOrder: z.number().int().optional(),
});

const LineCreateSchema = z.object({
  cityCode: z.string().min(1),
  code: z.string().min(1).max(40).regex(/^[a-zA-Z0-9-]+$/),
  name: z.string().min(1).max(50),
  lineColor: z.string().min(1).default('#0078D4'),
  topology: LineTopologySchema.default('linear'),
  backgroundUrl: z.string().nullable().optional(),
  published: z.boolean().default(true),
  data: LineDataSchema.optional(),
});

const LineMetaUpdateSchema = z.object({
  name: z.string().min(1).max(50).optional(),
  lineColor: z.string().min(1).optional(),
  topology: LineTopologySchema.optional(),
  backgroundUrl: z.string().nullable().optional(),
  published: z.boolean().optional(),
});

const LineDataSaveSchema = z.object({
  data: LineDataSchema,
  changeNote: z.string().min(1).max(240).default('更新配线与施工状态'),
});

const MilestoneCreateSchema = z.object({
  eventDate: z.string().min(4),
  title: z.string().min(2).max(240),
  description: z.string().max(1000).optional(),
  targetType: z.enum(['station', 'segment', 'facility', 'depot', 'line']).default('line'),
  targetId: z.string().optional(),
  sourceUrl: z.string().url().optional().or(z.literal('')),
});

const ReviewActionSchema = z.object({
  reviewNote: z.string().max(500).optional(),
});

function buildStarterLineData(topology: 'linear' | 'branch' | 'loop'): LineData {
  return LineDataSchema.parse({
    topology,
    stations: [
      { id: 'station_1', name: '起点站', status: '规划中' },
      { id: 'station_2', name: '终点站', status: '规划中' },
    ],
    segments: [
      { id: 'seg_1_2_up', source: 'station_1', target: 'station_2', direction: 'up', trackType: 'double', status: '规划中', progress: 0 },
      { id: 'seg_1_2_down', source: 'station_1', target: 'station_2', direction: 'down', trackType: 'double', status: '规划中', progress: 0 },
    ],
    facilities: [],
    depots: [],
    customTracks: [],
  });
}

function getNextVersion(lineId: number): number {
  const row = db
    .select({ maxVer: max(lineRevisions.version) })
    .from(lineRevisions)
    .where(eq(lineRevisions.lineId, lineId))
    .get();
  return (row?.maxVer ?? 0) + 1;
}

function applySubmissionTargetMutation(
  data: LineData,
  targetType: string,
  targetId: string,
  proposedStatus: string,
  proposedProgress: number | null,
): { updated: boolean } {
  if (targetType === 'station') {
    const st = data.stations.find((s) => s.id === targetId);
    if (!st) return { updated: false };
    st.status = proposedStatus;
    if (proposedProgress !== null) st.progress = proposedProgress;
    return { updated: true };
  }
  if (targetType === 'segment') {
    const seg = data.segments.find((s) => s.id === targetId);
    if (!seg) return { updated: false };
    seg.status = proposedStatus;
    if (proposedProgress !== null) seg.progress = proposedProgress;
    return { updated: true };
  }
  if (targetType === 'facility') {
    const fac = data.facilities.find((f) => f.id === targetId);
    if (!fac) return { updated: false };
    fac.status = proposedStatus;
    return { updated: true };
  }
  if (targetType === 'depot') {
    const dep = data.depots.find((d) => d.id === targetId);
    if (!dep) return { updated: false };
    dep.status = proposedStatus;
    return { updated: true };
  }
  return { updated: false };
}

export async function registerAdminRoutes(app: FastifyInstance) {
  // Public Auth Routes
  app.post('/api/admin/login', async (request, reply) => {
    const parsed = LoginSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: '请输入用户名和密码' });
    }
    const admin = db
      .select()
      .from(admins)
      .where(eq(admins.username, parsed.data.username))
      .get();

    if (!admin || !verifyPassword(parsed.data.password, admin.passwordHash)) {
      return reply.code(401).send({ error: '用户名或密码错误' });
    }

    const token = signSessionToken({
      id: admin.id,
      username: admin.username,
      role: admin.role,
    });
    reply.header('Set-Cookie', buildSessionCookie(token));
    return {
      authenticated: true,
      admin: { id: admin.id, username: admin.username, role: admin.role },
    };
  });

  app.post('/api/admin/logout', async (_request, reply) => {
    reply.header('Set-Cookie', buildClearSessionCookie());
    return { ok: true };
  });

  app.get('/api/admin/me', async (request) => {
    const admin = getAdminFromRequest(request);
    if (!admin) {
      return { authenticated: false, admin: null };
    }
    return {
      authenticated: true,
      admin: { id: admin.id, username: admin.username, role: admin.role },
    };
  });

  // Protected Admin Routes
  app.register(async (protectedApp) => {
    protectedApp.addHook('preHandler', requireAdmin);

    // Cities CRUD
    protectedApp.get('/api/admin/cities', async () => {
      const allCities = db.select().from(cities).orderBy(asc(cities.sortOrder)).all();
      const allLines = db.select().from(lines).orderBy(asc(lines.id)).all();
      return allCities.map((c) => ({
        ...c,
        lines: allLines
          .filter((l) => l.cityCode === c.code)
          .map((l) => ({
            id: l.id,
            cityCode: l.cityCode,
            code: l.code,
            name: l.name,
            lineColor: l.lineColor,
            topology: l.topology,
            backgroundUrl: l.backgroundUrl,
            published: Boolean(l.published),
            updatedAt: l.updatedAt,
            statusSummary: StatusSummarySchema.parse(JSON.parse(l.statusSummaryJson)),
          })),
      }));
    });

    protectedApp.post('/api/admin/cities', async (request, reply) => {
      const parsed = CityCreateSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.code(400).send({ error: '城市参数无效', details: parsed.error.flatten() });
      }
      const existing = db.select().from(cities).where(eq(cities.code, parsed.data.code)).get();
      if (existing) {
        return reply.code(409).send({ error: `城市代码已存在: ${parsed.data.code}` });
      }
      const created = db
        .insert(cities)
        .values({
          code: parsed.data.code,
          name: parsed.data.name,
          logoUrl: parsed.data.logoUrl ?? null,
          sortOrder: parsed.data.sortOrder,
          createdAt: new Date().toISOString(),
        })
        .returning()
        .get();
      return reply.code(201).send(created);
    });

    protectedApp.put<{ Params: { code: string } }>(
      '/api/admin/cities/:code',
      async (request, reply) => {
        const parsed = CityUpdateSchema.safeParse(request.body);
        if (!parsed.success) {
          return reply.code(400).send({ error: '城市参数无效', details: parsed.error.flatten() });
        }
        const existing = db.select().from(cities).where(eq(cities.code, request.params.code)).get();
        if (!existing) {
          return reply.code(404).send({ error: '未找到城市' });
        }
        const updated = db
          .update(cities)
          .set({
            name: parsed.data.name ?? existing.name,
            logoUrl: parsed.data.logoUrl !== undefined ? parsed.data.logoUrl : existing.logoUrl,
            sortOrder: parsed.data.sortOrder ?? existing.sortOrder,
          })
          .where(eq(cities.code, request.params.code))
          .returning()
          .get();
        return updated;
      },
    );

    protectedApp.delete<{ Params: { code: string } }>(
      '/api/admin/cities/:code',
      async (request, reply) => {
        const existing = db.select().from(cities).where(eq(cities.code, request.params.code)).get();
        if (!existing) {
          return reply.code(404).send({ error: '未找到城市' });
        }
        db.delete(cities).where(eq(cities.code, request.params.code)).run();
        return { ok: true };
      },
    );

    // Lines CRUD
    protectedApp.get('/api/admin/lines', async () => {
      return db
        .select()
        .from(lines)
        .orderBy(asc(lines.cityCode), asc(lines.id))
        .all()
        .map((l) => ({
          id: l.id,
          cityCode: l.cityCode,
          code: l.code,
          name: l.name,
          lineColor: l.lineColor,
          topology: l.topology,
          backgroundUrl: l.backgroundUrl,
          published: Boolean(l.published),
          updatedAt: l.updatedAt,
          statusSummary: StatusSummarySchema.parse(JSON.parse(l.statusSummaryJson)),
        }));
    });

    protectedApp.post('/api/admin/lines', async (request, reply) => {
      const parsed = LineCreateSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.code(400).send({ error: '线路参数无效', details: parsed.error.flatten() });
      }
      const { cityCode, code, name, lineColor, topology, backgroundUrl, published, data } =
        parsed.data;

      const city = db.select().from(cities).where(eq(cities.code, cityCode)).get();
      if (!city) {
        return reply.code(404).send({ error: `城市不存在: ${cityCode}` });
      }

      const dup = db
        .select()
        .from(lines)
        .where(and(eq(lines.cityCode, cityCode), eq(lines.code, code)))
        .get();
      if (dup) {
        return reply.code(409).send({ error: `线路已存在: ${cityCode}/${code}` });
      }

      const initialData = data ? LineDataSchema.parse(data) : buildStarterLineData(topology);
      const summary = computeLineStats(initialData);
      const now = new Date().toISOString();
      const dataJson = JSON.stringify(initialData);

      const created = db
        .insert(lines)
        .values({
          cityCode,
          code,
          name,
          lineColor,
          topology: initialData.topology,
          backgroundUrl: backgroundUrl ?? null,
          currentDataJson: dataJson,
          statusSummaryJson: JSON.stringify(summary),
          published,
          updatedAt: now,
        })
        .returning()
        .get();

      db.insert(lineRevisions)
        .values({
          lineId: created.id,
          version: 1,
          dataJson,
          changeNote: '创建线路初始化',
          operatorId: request.adminUser?.id ?? null,
          createdAt: now,
        })
        .run();

      return reply.code(201).send({
        id: created.id,
        cityCode: created.cityCode,
        code: created.code,
        name: created.name,
        lineColor: created.lineColor,
        topology: created.topology,
        backgroundUrl: created.backgroundUrl,
        published: Boolean(created.published),
        updatedAt: created.updatedAt,
        statusSummary: summary,
      });
    });

    protectedApp.put<{ Params: { city: string; line: string } }>(
      '/api/admin/lines/:city/:line',
      async (request, reply) => {
        const parsed = LineMetaUpdateSchema.safeParse(request.body);
        if (!parsed.success) {
          return reply.code(400).send({ error: '线路元信息无效', details: parsed.error.flatten() });
        }
        const existing = db
          .select()
          .from(lines)
          .where(and(eq(lines.cityCode, request.params.city), eq(lines.code, request.params.line)))
          .get();
        if (!existing) {
          return reply.code(404).send({ error: '未找到线路' });
        }

        const now = new Date().toISOString();
        const updated = db
          .update(lines)
          .set({
            name: parsed.data.name ?? existing.name,
            lineColor: parsed.data.lineColor ?? existing.lineColor,
            topology: parsed.data.topology ?? existing.topology,
            backgroundUrl:
              parsed.data.backgroundUrl !== undefined
                ? parsed.data.backgroundUrl
                : existing.backgroundUrl,
            published:
              parsed.data.published !== undefined ? parsed.data.published : existing.published,
            updatedAt: now,
          })
          .where(eq(lines.id, existing.id))
          .returning()
          .get();

        return {
          id: updated.id,
          cityCode: updated.cityCode,
          code: updated.code,
          name: updated.name,
          lineColor: updated.lineColor,
          topology: updated.topology,
          backgroundUrl: updated.backgroundUrl,
          published: Boolean(updated.published),
          updatedAt: updated.updatedAt,
          statusSummary: StatusSummarySchema.parse(JSON.parse(updated.statusSummaryJson)),
        };
      },
    );

    protectedApp.delete<{ Params: { city: string; line: string } }>(
      '/api/admin/lines/:city/:line',
      async (request, reply) => {
        const existing = db
          .select()
          .from(lines)
          .where(and(eq(lines.cityCode, request.params.city), eq(lines.code, request.params.line)))
          .get();
        if (!existing) {
          return reply.code(404).send({ error: '未找到线路' });
        }
        db.delete(lines).where(eq(lines.id, existing.id)).run();
        return { ok: true };
      },
    );

    // Save LineData + Snapshot
    protectedApp.put<{ Params: { city: string; line: string } }>(
      '/api/admin/lines/:city/:line/data',
      async (request, reply) => {
        const parsed = LineDataSaveSchema.safeParse(request.body);
        if (!parsed.success) {
          return reply.code(400).send({ error: '配线数据校验失败', details: parsed.error.flatten() });
        }

        const lineRow = db
          .select()
          .from(lines)
          .where(and(eq(lines.cityCode, request.params.city), eq(lines.code, request.params.line)))
          .get();
        if (!lineRow) {
          return reply.code(404).send({ error: '未找到线路' });
        }

        const validated = parsed.data.data;
        const summary = computeLineStats(validated);
        const dataJson = JSON.stringify(validated);
        const summaryJson = JSON.stringify(summary);
        const now = new Date().toISOString();

        const version = sqlite.transaction(() => {
          const nextVer = getNextVersion(lineRow.id);
          db.update(lines)
            .set({
              topology: validated.topology,
              currentDataJson: dataJson,
              statusSummaryJson: summaryJson,
              updatedAt: now,
            })
            .where(eq(lines.id, lineRow.id))
            .run();

          db.insert(lineRevisions)
            .values({
              lineId: lineRow.id,
              version: nextVer,
              dataJson,
              changeNote: parsed.data.changeNote,
              operatorId: request.adminUser?.id ?? null,
              createdAt: now,
            })
            .run();
          return nextVer;
        })();

        return {
          ok: true,
          version,
          updatedAt: now,
          statusSummary: summary,
        };
      },
    );

    // Revisions & Rollback
    protectedApp.get<{ Params: { city: string; line: string } }>(
      '/api/admin/lines/:city/:line/revisions',
      async (request, reply) => {
        const lineRow = db
          .select()
          .from(lines)
          .where(and(eq(lines.cityCode, request.params.city), eq(lines.code, request.params.line)))
          .get();
        if (!lineRow) {
          return reply.code(404).send({ error: '未找到线路' });
        }

        return db
          .select({
            id: lineRevisions.id,
            lineId: lineRevisions.lineId,
            version: lineRevisions.version,
            changeNote: lineRevisions.changeNote,
            operatorId: lineRevisions.operatorId,
            createdAt: lineRevisions.createdAt,
          })
          .from(lineRevisions)
          .where(eq(lineRevisions.lineId, lineRow.id))
          .orderBy(desc(lineRevisions.version))
          .all();
      },
    );

    protectedApp.post<{ Params: { city: string; line: string; version: string } }>(
      '/api/admin/lines/:city/:line/rollback/:version',
      async (request, reply) => {
        const targetVer = Number(request.params.version);
        if (!Number.isInteger(targetVer) || targetVer < 1) {
          return reply.code(400).send({ error: '无效版本号' });
        }

        const lineRow = db
          .select()
          .from(lines)
          .where(and(eq(lines.cityCode, request.params.city), eq(lines.code, request.params.line)))
          .get();
        if (!lineRow) {
          return reply.code(404).send({ error: '未找到线路' });
        }

        const rev = db
          .select()
          .from(lineRevisions)
          .where(and(eq(lineRevisions.lineId, lineRow.id), eq(lineRevisions.version, targetVer)))
          .get();
        if (!rev) {
          return reply.code(404).send({ error: `未找到版本 v${targetVer}` });
        }

        const parsedData = LineDataSchema.parse(JSON.parse(rev.dataJson));
        const summary = computeLineStats(parsedData);
        const now = new Date().toISOString();

        const newVersion = sqlite.transaction(() => {
          const nextVer = getNextVersion(lineRow.id);
          db.update(lines)
            .set({
              topology: parsedData.topology,
              currentDataJson: rev.dataJson,
              statusSummaryJson: JSON.stringify(summary),
              updatedAt: now,
            })
            .where(eq(lines.id, lineRow.id))
            .run();

          db.insert(lineRevisions)
            .values({
              lineId: lineRow.id,
              version: nextVer,
              dataJson: rev.dataJson,
              changeNote: `回滚至版本 v${targetVer}`,
              operatorId: request.adminUser?.id ?? null,
              createdAt: now,
            })
            .run();

          return nextVer;
        })();

        return {
          ok: true,
          version: newVersion,
          rolledBackTo: targetVer,
          data: parsedData,
          statusSummary: summary,
          updatedAt: now,
        };
      },
    );

    // Milestones CRUD
    protectedApp.post<{ Params: { city: string; line: string } }>(
      '/api/admin/lines/:city/:line/milestones',
      async (request, reply) => {
        const parsed = MilestoneCreateSchema.safeParse(request.body);
        if (!parsed.success) {
          return reply.code(400).send({ error: '里程碑参数无效', details: parsed.error.flatten() });
        }
        const lineRow = db
          .select()
          .from(lines)
          .where(and(eq(lines.cityCode, request.params.city), eq(lines.code, request.params.line)))
          .get();
        if (!lineRow) {
          return reply.code(404).send({ error: '未找到线路' });
        }
        const created = db
          .insert(milestones)
          .values({
            lineId: lineRow.id,
            eventDate: parsed.data.eventDate,
            title: parsed.data.title,
            description: parsed.data.description ?? null,
            targetType: parsed.data.targetType,
            targetId: parsed.data.targetId ?? null,
            sourceUrl: parsed.data.sourceUrl || null,
            createdAt: new Date().toISOString(),
          })
          .returning()
          .get();
        return reply.code(201).send(created);
      },
    );

    protectedApp.delete<{ Params: { id: string } }>(
      '/api/admin/milestones/:id',
      async (request, reply) => {
        const id = Number(request.params.id);
        const existing = db.select().from(milestones).where(eq(milestones.id, id)).get();
        if (!existing) {
          return reply.code(404).send({ error: '未找到里程碑' });
        }
        db.delete(milestones).where(eq(milestones.id, id)).run();
        return { ok: true };
      },
    );

    // Submissions Moderation
    protectedApp.get<{ Querystring: { status?: string } }>(
      '/api/admin/submissions',
      async (request) => {
        const statusFilter = request.query.status;
        const rows = db
          .select({
            id: progressSubmissions.id,
            lineId: progressSubmissions.lineId,
            targetType: progressSubmissions.targetType,
            targetId: progressSubmissions.targetId,
            targetLabel: progressSubmissions.targetLabel,
            beforeStatus: progressSubmissions.beforeStatus,
            proposedStatus: progressSubmissions.proposedStatus,
            proposedProgress: progressSubmissions.proposedProgress,
            eventDate: progressSubmissions.eventDate,
            description: progressSubmissions.description,
            sourceUrl: progressSubmissions.sourceUrl,
            evidenceImageUrl: progressSubmissions.evidenceImageUrl,
            submitterNickname: progressSubmissions.submitterNickname,
            contact: progressSubmissions.contact,
            reviewStatus: progressSubmissions.reviewStatus,
            reviewNote: progressSubmissions.reviewNote,
            reviewedBy: progressSubmissions.reviewedBy,
            reviewedAt: progressSubmissions.reviewedAt,
            createdAt: progressSubmissions.createdAt,
            cityCode: lines.cityCode,
            lineCode: lines.code,
            lineName: lines.name,
            cityName: cities.name,
          })
          .from(progressSubmissions)
          .innerJoin(lines, eq(progressSubmissions.lineId, lines.id))
          .innerJoin(cities, eq(lines.cityCode, cities.code))
          .orderBy(desc(progressSubmissions.id))
          .all();

        if (statusFilter && statusFilter !== 'all') {
          return rows.filter((r) => r.reviewStatus === statusFilter);
        }
        return rows;
      },
    );

    protectedApp.post<{ Params: { id: string } }>(
      '/api/admin/submissions/:id/approve',
      async (request, reply) => {
        const id = Number(request.params.id);
        const parsed = ReviewActionSchema.safeParse(request.body ?? {});
        if (!parsed.success) {
          return reply.code(400).send({ error: '审核参数无效' });
        }

        const sub = db
          .select()
          .from(progressSubmissions)
          .where(eq(progressSubmissions.id, id))
          .get();
        if (!sub) {
          return reply.code(404).send({ error: '未找到投稿记录' });
        }
        if (sub.reviewStatus !== 'pending') {
          return reply.code(409).send({ error: `该投稿已处理（当前状态：${sub.reviewStatus}）` });
        }

        const lineRow = db.select().from(lines).where(eq(lines.id, sub.lineId)).get();
        if (!lineRow) {
          return reply.code(404).send({ error: '关联线路不存在' });
        }

        const now = new Date().toISOString();
        const result = sqlite.transaction(() => {
          const lineData = LineDataSchema.parse(JSON.parse(lineRow.currentDataJson));
          const mutated = applySubmissionTargetMutation(
            lineData,
            sub.targetType,
            sub.targetId,
            sub.proposedStatus,
            sub.proposedProgress,
          );

          const validated = LineDataSchema.parse(lineData);
          const summary = computeLineStats(validated);
          const dataJson = JSON.stringify(validated);

          db.update(lines)
            .set({
              currentDataJson: dataJson,
              statusSummaryJson: JSON.stringify(summary),
              updatedAt: now,
            })
            .where(eq(lines.id, lineRow.id))
            .run();

          const nextVer = getNextVersion(lineRow.id);
          db.insert(lineRevisions)
            .values({
              lineId: lineRow.id,
              version: nextVer,
              dataJson,
              changeNote: `采纳用户提交 #${sub.id}: ${sub.targetLabel} → ${sub.proposedStatus}`,
              operatorId: request.adminUser?.id ?? null,
              createdAt: now,
            })
            .run();

          const milestoneRow = db
            .insert(milestones)
            .values({
              lineId: lineRow.id,
              eventDate: sub.eventDate || now.slice(0, 10),
              title: `${sub.targetLabel}进度更新为「${sub.proposedStatus}」`,
              description: sub.description,
              targetType: sub.targetType,
              targetId: sub.targetId,
              sourceUrl: sub.sourceUrl,
              createdAt: now,
            })
            .returning()
            .get();

          const updatedSub = db
            .update(progressSubmissions)
            .set({
              reviewStatus: 'approved',
              reviewNote: parsed.data.reviewNote ?? '已审核采纳并同步更新线路图',
              reviewedBy: request.adminUser?.id ?? null,
              reviewedAt: now,
            })
            .where(eq(progressSubmissions.id, sub.id))
            .returning()
            .get();

          return {
            ok: true,
            mutatedTargetFound: mutated.updated,
            version: nextVer,
            milestone: milestoneRow,
            submission: updatedSub,
          };
        })();

        return result;
      },
    );

    protectedApp.post<{ Params: { id: string } }>(
      '/api/admin/submissions/:id/reject',
      async (request, reply) => {
        const id = Number(request.params.id);
        const parsed = ReviewActionSchema.safeParse(request.body ?? {});
        if (!parsed.success) {
          return reply.code(400).send({ error: '审核参数无效' });
        }

        const sub = db
          .select()
          .from(progressSubmissions)
          .where(eq(progressSubmissions.id, id))
          .get();
        if (!sub) {
          return reply.code(404).send({ error: '未找到投稿记录' });
        }
        if (sub.reviewStatus !== 'pending') {
          return reply.code(409).send({ error: `该投稿已处理（当前状态：${sub.reviewStatus}）` });
        }

        const now = new Date().toISOString();
        const updated = db
          .update(progressSubmissions)
          .set({
            reviewStatus: 'rejected',
            reviewNote: parsed.data.reviewNote || '暂未采纳，请补充可靠来源后重新提交',
            reviewedBy: request.adminUser?.id ?? null,
            reviewedAt: now,
          })
          .where(eq(progressSubmissions.id, id))
          .returning()
          .get();

        return { ok: true, submission: updated };
      },
    );
  });
}
