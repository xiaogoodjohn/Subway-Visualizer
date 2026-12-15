import type { FastifyInstance } from 'fastify';
import { and, asc, count, desc, eq, gt, isNull, like, max, or, sql } from 'drizzle-orm';
import { z } from 'zod';
import {
  AdminPermissionSchema,
  AdminScopeTypeSchema,
  IsoDateSchema,
  LineDataSchema,
  LineTopologySchema,
  RoleCodeSchema,
  SafeHttpUrlSchema,
  SafeLocalOrHttpUrlSchema,
  StatusSummarySchema,
  canAccessCityScope,
  canAccessLineScope,
  computeLineStats,
  validatePasswordStrength,
  type AdminPermission,
  type AdminScopeType,
  type LineData,
  type StatusSummary,
} from '@subway/shared';
import { db, sqlite } from '../db/index.js';
import { compareLinesByDisplayOrder } from '../utils/line-order.js';
import {
  adminAuditLogs,
  adminRoles,
  adminSessions,
  admins,
  cities,
  lineRevisions,
  lines,
  milestones,
  progressSubmissions,
} from '../db/schema.js';
import {
  DUMMY_PASSWORD_HASH,
  assertCityAccess,
  assertLineAccess,
  buildClearSessionCookie,
  buildSessionCookie,
  createAdminSession,
  getAdminFromRequest,
  getRawSessionToken,
  hashPassword,
  needsPasswordRehash,
  parseStringArrayJson,
  pruneExpiredSessions,
  requireAdmin,
  requireCsrfOriginCheck,
  requirePasswordChanged,
  requirePermission,
  resolveRoleMetadata,
  revokeAllAdminSessions,
  revokeSessionById,
  revokeSessionByToken,
  verifyPassword,
  writeAuditLog,
  type AuthenticatedAdmin,
} from '../utils/auth.js';
import { issueLoginCaptcha, verifyLoginCaptcha } from '../utils/captcha.js';
import { BoundedRateLimiter } from '../utils/rate-limit.js';

const MAX_FAILED_LOGINS = 5;
const LOCKOUT_MINUTES = 15;
const loginIpLimiter = new BoundedRateLimiter(25);
const captchaIpLimiter = new BoundedRateLimiter(60);
const changePwdLimiter = new BoundedRateLimiter(10, 5 * 60_000);

const EMPTY_SUMMARY: StatusSummary = {
  completionPercent: 0,
  totalStations: 0,
  operatingStations: 0,
  totalSegments: 0,
  operatingSegments: 0,
  statusBreakdown: {},
};

function safeParseStatusSummary(raw: string): StatusSummary {
  try {
    return StatusSummarySchema.parse(JSON.parse(raw));
  } catch {
    return EMPTY_SUMMARY;
  }
}

function parsePositiveIntId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const n = Number(raw);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

function isSqliteUniqueError(err: unknown): boolean {
  const code = (err as { code?: string })?.code;
  return code === 'SQLITE_CONSTRAINT_UNIQUE' || code === 'SQLITE_CONSTRAINT_PRIMARYKEY';
}

function isCallerSuperAdmin(caller: AuthenticatedAdmin): boolean {
  return caller.role === 'super_admin' || caller.role === 'admin';
}

function callerCoversScope(
  caller: AuthenticatedAdmin,
  targetScopeType: AdminScopeType,
  targetCities: string[] | null,
  targetLines: string[] | null,
): boolean {
  if (isCallerSuperAdmin(caller) || caller.scopeType === 'all') return true;
  if (targetScopeType === 'all') return false;
  if (targetScopeType === 'cities') {
    if (caller.scopeType !== 'cities' || !targetCities || targetCities.length === 0) return false;
    return targetCities.every((c) => canAccessCityScope(caller, c));
  }
  if (targetScopeType === 'lines') {
    if (!targetLines || targetLines.length === 0) return false;
    return targetLines.every((entry) => {
      const slash = entry.indexOf('/');
      if (slash <= 0 || slash === entry.length - 1) return false;
      return canAccessLineScope(caller, entry.slice(0, slash), entry.slice(slash + 1));
    });
  }
  return false;
}

function callerHasAllPermissions(caller: AuthenticatedAdmin, perms: AdminPermission[]): boolean {
  if (isCallerSuperAdmin(caller)) return true;
  const callerSet = new Set(caller.permissions);
  return perms.every((p) => callerSet.has(p));
}

const LoginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
  captchaId: z.string().optional(),
  captchaCode: z.string().optional(),
});

const ChangePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(1).max(100),
});

const AdminUserCreateSchema = z.object({
  username: z.string().min(3).max(32).regex(/^[a-zA-Z0-9_-]+$/),
  displayName: z.string().min(1).max(40).optional(),
  password: z.string().min(1).max(100),
  role: RoleCodeSchema.default('editor'),
  scopeType: AdminScopeTypeSchema.default('all'),
  allowedCities: z.array(z.string().min(1)).nullable().optional(),
  allowedLines: z.array(z.string().min(3)).nullable().optional(),
  mustChangePassword: z.boolean().default(true),
});

const AdminUserUpdateSchema = z.object({
  displayName: z.string().min(1).max(40).optional(),
  role: RoleCodeSchema.optional(),
  scopeType: AdminScopeTypeSchema.optional(),
  allowedCities: z.array(z.string().min(1)).nullable().optional(),
  allowedLines: z.array(z.string().min(3)).nullable().optional(),
  disabled: z.boolean().optional(),
  mustChangePassword: z.boolean().optional(),
  newPassword: z.string().min(1).max(100).optional(),
});

const CustomRoleCreateSchema = z.object({
  code: RoleCodeSchema,
  name: z.string().min(1).max(40),
  description: z.string().max(200).default(''),
  permissions: z.array(AdminPermissionSchema).min(1),
});

const CustomRoleUpdateSchema = z.object({
  name: z.string().min(1).max(40).optional(),
  description: z.string().max(200).optional(),
  permissions: z.array(AdminPermissionSchema).min(1).optional(),
});

const CityCreateSchema = z.object({
  code: z.string().min(1).max(40).regex(/^[a-z0-9-]+$/),
  name: z.string().min(1).max(40),
  logoUrl: SafeLocalOrHttpUrlSchema.nullable().optional().or(z.literal('')),
  sortOrder: z.number().int().default(10),
});

const CityUpdateSchema = z.object({
  name: z.string().min(1).max(40).optional(),
  logoUrl: SafeLocalOrHttpUrlSchema.nullable().optional().or(z.literal('')),
  sortOrder: z.number().int().optional(),
});

const LineCreateSchema = z.object({
  cityCode: z.string().min(1),
  code: z.string().min(1).max(40).regex(/^[a-zA-Z0-9-]+$/),
  name: z.string().min(1).max(50),
  lineColor: z.string().min(1).max(32).default('#0078D4'),
  topology: LineTopologySchema.default('linear'),
  logoUrl: SafeLocalOrHttpUrlSchema.nullable().optional().or(z.literal('')),
  backgroundUrl: SafeLocalOrHttpUrlSchema.nullable().optional().or(z.literal('')),
  published: z.boolean().default(true),
  data: LineDataSchema.optional(),
});

const LineMetaUpdateSchema = z.object({
  name: z.string().min(1).max(50).optional(),
  lineColor: z.string().min(1).max(32).optional(),
  topology: LineTopologySchema.optional(),
  logoUrl: SafeLocalOrHttpUrlSchema.nullable().optional().or(z.literal('')),
  backgroundUrl: SafeLocalOrHttpUrlSchema.nullable().optional().or(z.literal('')),
  published: z.boolean().optional(),
});

const LineDataSaveSchema = z.object({
  data: LineDataSchema,
  changeNote: z.string().min(1).max(240).default('更新配线与施工状态'),
});

const MilestoneCreateSchema = z.object({
  eventDate: IsoDateSchema,
  title: z.string().min(2).max(240),
  description: z.string().max(1000).optional(),
  targetType: z.enum(['station', 'segment', 'facility', 'depot', 'line']).default('line'),
  targetId: z.string().optional(),
  sourceUrl: SafeHttpUrlSchema.optional().or(z.literal('')),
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

function serializeAdminRow(
  row: typeof admins.$inferSelect,
  roleMetaMap?: Map<string, { role: string; roleName: string; permissions: AdminPermission[] }>,
  activeSessionCountMap?: Map<number, number>,
) {
  const effectiveCode = row.role === 'admin' ? 'super_admin' : row.role;
  const roleMeta = roleMetaMap?.get(effectiveCode) ?? resolveRoleMetadata(row.role);
  const rawScope = row.scopeType === 'cities' || row.scopeType === 'lines' ? row.scopeType : 'all';
  const scopeType: AdminScopeType = roleMeta.role === 'super_admin' ? 'all' : rawScope;

  const nowIso = new Date().toISOString();
  const activeSessionCount =
    activeSessionCountMap !== undefined
      ? (activeSessionCountMap.get(row.id) ?? 0)
      : Number(
          db
            .select({ cnt: count() })
            .from(adminSessions)
            .where(
              and(
                eq(adminSessions.adminId, row.id),
                isNull(adminSessions.revokedAt),
                gt(adminSessions.expiresAt, nowIso),
              ),
            )
            .get()?.cnt ?? 0,
        );

  return {
    id: row.id,
    username: row.username,
    displayName: row.displayName || row.username,
    role: roleMeta.role,
    roleName: roleMeta.roleName,
    permissions: roleMeta.permissions,
    scopeType,
    allowedCities: scopeType === 'cities' ? parseStringArrayJson(row.allowedCitiesJson) : null,
    allowedLines: scopeType === 'lines' ? parseStringArrayJson(row.allowedLinesJson) : null,
    disabled: Boolean(row.disabled),
    mustChangePassword: Boolean(row.mustChangePassword),
    failedLoginCount: row.failedLoginCount ?? 0,
    lockedUntil: row.lockedUntil ?? null,
    passwordChangedAt: row.passwordChangedAt ?? null,
    lastLoginAt: row.lastLoginAt ?? null,
    activeSessionCount,
    createdAt: row.createdAt,
  };
}

function countActiveSuperAdmins(excludeId?: number): number {
  return db
    .select()
    .from(admins)
    .all()
    .filter(
      (a) =>
        a.id !== excludeId &&
        !a.disabled &&
        (a.role === 'super_admin' || a.role === 'admin'),
    ).length;
}

export async function registerAdminRoutes(app: FastifyInstance) {
  // Public Auth Routes
  app.get('/api/admin/captcha', async (request, reply) => {
    const ip = request.ip || 'unknown';
    if (!captchaIpLimiter.check(ip)) {
      return reply.code(429).send({ error: '获取验证码过于频繁，请稍后再试' });
    }
    reply.header('Cache-Control', 'no-store');
    return issueLoginCaptcha();
  });

  app.post('/api/admin/login', { preHandler: requireCsrfOriginCheck }, async (request, reply) => {
    const ip = request.ip || 'unknown';
    if (!loginIpLimiter.check(ip)) {
      return reply.code(429).send({ error: '登录尝试过于频繁，请 1 分钟后再试' });
    }

    const parsed = LoginSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: '请输入用户名和密码' });
    }

    const captchaId = parsed.data.captchaId?.trim() ?? '';
    const captchaCode = parsed.data.captchaCode?.trim() ?? '';
    if (!captchaId || !captchaCode) {
      return reply.code(400).send({ error: '请输入验证码', code: 'CAPTCHA_REQUIRED' });
    }

    const captchaResult = verifyLoginCaptcha(captchaId, captchaCode);
    if (!captchaResult.ok) {
      if (captchaResult.reason === 'expired') {
        return reply.code(400).send({
          error: '验证码已过期，请刷新后重试',
          code: 'CAPTCHA_EXPIRED',
        });
      }
      return reply.code(400).send({
        error: '验证码错误，请重新输入',
        code: 'CAPTCHA_INVALID',
      });
    }

    const admin = db
      .select()
      .from(admins)
      .where(eq(admins.username, parsed.data.username))
      .get();

    // Check account lockout first (before exposing password mismatch)
    let lockExpiredReset = false;
    if (admin?.lockedUntil) {
      const lockMs = new Date(admin.lockedUntil).getTime();
      if (!Number.isNaN(lockMs) && lockMs > Date.now()) {
        const remainMin = Math.max(1, Math.ceil((lockMs - Date.now()) / 60_000));
        writeAuditLog(
          { id: admin.id, username: admin.username },
          'admin.login.locked',
          'admin',
          String(admin.id),
          `账号处于锁定状态，剩余约 ${remainMin} 分钟`,
          { request, result: 'failed' },
        );
        return reply.code(423).send({
          error: `连续输错密码次数过多，账号已锁定（约 ${remainMin} 分钟后解锁，或联系超级管理员解锁）`,
        });
      }
      lockExpiredReset = true;
    }

    const passwordValid = admin
      ? verifyPassword(parsed.data.password, admin.passwordHash)
      : (verifyPassword(parsed.data.password, DUMMY_PASSWORD_HASH), false);

    if (!admin || !passwordValid) {
      if (admin) {
        const baseFails = lockExpiredReset ? 0 : (admin.failedLoginCount ?? 0);
        const nextFails = baseFails + 1;
        const shouldLock = nextFails >= MAX_FAILED_LOGINS;
        const lockedUntil = shouldLock
          ? new Date(Date.now() + LOCKOUT_MINUTES * 60_000).toISOString()
          : null;
        db.update(admins)
          .set({ failedLoginCount: nextFails, lockedUntil })
          .where(eq(admins.id, admin.id))
          .run();

        writeAuditLog(
          { id: admin.id, username: admin.username },
          'admin.login.failed',
          'admin',
          String(admin.id),
          shouldLock
            ? `密码错误第 ${nextFails} 次，触发自动锁定 ${LOCKOUT_MINUTES} 分钟`
            : `密码错误（第 ${nextFails}/${MAX_FAILED_LOGINS} 次）`,
          { request, result: 'failed' },
        );
      } else {
        writeAuditLog(
          { username: parsed.data.username },
          'admin.login.failed',
          'admin',
          parsed.data.username,
          '尝试使用不存在的用户名登录',
          { request, result: 'failed' },
        );
      }
      return reply.code(401).send({ error: '用户名或密码错误' });
    }

    if (admin.disabled) {
      writeAuditLog(
        { id: admin.id, username: admin.username },
        'admin.login.disabled',
        'admin',
        String(admin.id),
        '已停用账号尝试登录被拒绝',
        { request, result: 'denied' },
      );
      return reply.code(403).send({ error: '该管理员账号已被停用，请联系超级管理员' });
    }

    pruneExpiredSessions();

    const now = new Date().toISOString();
    const upgradedHash = needsPasswordRehash(admin.passwordHash)
      ? hashPassword(parsed.data.password)
      : admin.passwordHash;

    db.update(admins)
      .set({
        lastLoginAt: now,
        failedLoginCount: 0,
        lockedUntil: null,
        passwordHash: upgradedHash,
      })
      .where(eq(admins.id, admin.id))
      .run();

    const { token, sessionId } = createAdminSession(admin.id, request);
    reply.header('Set-Cookie', buildSessionCookie(token));

    const roleMeta = resolveRoleMetadata(admin.role);
    const rawScope = admin.scopeType === 'cities' || admin.scopeType === 'lines' ? admin.scopeType : 'all';
    const scopeType: AdminScopeType = roleMeta.role === 'super_admin' ? 'all' : rawScope;

    writeAuditLog(
      { id: admin.id, username: admin.username },
      'admin.login',
      'admin',
      String(admin.id),
      `角色 ${roleMeta.role} 登录后台（会话 #${sessionId}）`,
      { request, result: 'success' },
    );

    return {
      authenticated: true,
      admin: {
        id: admin.id,
        sessionId,
        username: admin.username,
        displayName: admin.displayName || admin.username,
        role: roleMeta.role,
        roleName: roleMeta.roleName,
        permissions: roleMeta.permissions,
        scopeType,
        allowedCities: scopeType === 'cities' ? parseStringArrayJson(admin.allowedCitiesJson) : null,
        allowedLines: scopeType === 'lines' ? parseStringArrayJson(admin.allowedLinesJson) : null,
        mustChangePassword: Boolean(admin.mustChangePassword),
        passwordChangedAt: admin.passwordChangedAt ?? null,
      },
    };
  });

  app.post('/api/admin/logout', { preHandler: requireCsrfOriginCheck }, async (request, reply) => {
    const admin = getAdminFromRequest(request);
    const rawToken = getRawSessionToken(request);
    if (rawToken) {
      revokeSessionByToken(rawToken);
    }
    if (admin) {
      writeAuditLog(admin, 'admin.logout', 'session', String(admin.sessionId), '主动退出登录', {
        request,
        result: 'success',
      });
    }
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
      admin,
    };
  });

  // Self-service Security Routes (allowed even when mustChangePassword = true)
  app.register(async (sessionApp) => {
    sessionApp.addHook('preHandler', requireAdmin);
    sessionApp.addHook('preHandler', requireCsrfOriginCheck);

    sessionApp.post('/api/admin/change-password', async (request, reply) => {
      const user = request.adminUser!;
      if (!changePwdLimiter.check(`pwd:${user.id}:${request.ip || 'unknown'}`)) {
        return reply.code(429).send({ error: '修改密码尝试过于频繁，请稍后再试' });
      }
      const parsed = ChangePasswordSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.code(400).send({ error: '请输入当前密码与新密码' });
      }
      const adminRow = db.select().from(admins).where(eq(admins.id, user.id)).get();
      if (!adminRow || !verifyPassword(parsed.data.currentPassword, adminRow.passwordHash)) {
        writeAuditLog(user, 'admin.password.change_failed', 'admin', String(user.id), '当前密码错误', {
          request,
          result: 'failed',
        });
        return reply.code(400).send({ error: '当前密码不正确' });
      }
      if (parsed.data.newPassword === parsed.data.currentPassword) {
        return reply.code(400).send({ error: '新密码不能与当前密码相同' });
      }
      const strength = validatePasswordStrength(parsed.data.newPassword, adminRow.username);
      if (!strength.valid) {
        return reply.code(400).send({ error: strength.reason || '新密码强度不足' });
      }

      const now = new Date().toISOString();
      const { revokedCount, newToken } = sqlite.transaction(() => {
        db.update(admins)
          .set({
            passwordHash: hashPassword(parsed.data.newPassword),
            mustChangePassword: false,
            passwordChangedAt: now,
          })
          .where(eq(admins.id, adminRow.id))
          .run();

        const createdSession = createAdminSession(adminRow.id, request);
        const revoked = revokeAllAdminSessions(adminRow.id, createdSession.sessionId);
        return { revokedCount: revoked, newToken: createdSession.token };
      })();

      reply.header('Set-Cookie', buildSessionCookie(newToken));
      writeAuditLog(
        user,
        'admin.password.change',
        'admin',
        String(adminRow.id),
        `修改登录密码并轮换会话（下线其他 ${revokedCount} 台设备）`,
        { request, result: 'success' },
      );
      return { ok: true, revokedOtherSessions: revokedCount };
    });

    sessionApp.get('/api/admin/sessions/mine', async (request) => {
      const user = request.adminUser!;
      const nowIso = new Date().toISOString();
      return db
        .select()
        .from(adminSessions)
        .where(
          and(
            eq(adminSessions.adminId, user.id),
            isNull(adminSessions.revokedAt),
            gt(adminSessions.expiresAt, nowIso),
          ),
        )
        .orderBy(desc(adminSessions.lastActiveAt))
        .all()
        .map((s) => ({
          id: s.id,
          ip: s.ip,
          userAgent: s.userAgent,
          lastActiveAt: s.lastActiveAt,
          expiresAt: s.expiresAt,
          createdAt: s.createdAt,
          isCurrent: s.id === user.sessionId,
        }));
    });

    sessionApp.delete<{ Params: { id: string } }>(
      '/api/admin/sessions/:id',
      async (request, reply) => {
        const sessionId = parsePositiveIntId(request.params.id);
        if (!sessionId) {
          return reply.code(400).send({ error: '无效会话 ID' });
        }
        const user = request.adminUser!;
        const target = db
          .select()
          .from(adminSessions)
          .where(eq(adminSessions.id, sessionId))
          .get();
        if (!target || target.revokedAt) {
          return reply.code(404).send({ error: '会话不存在或已下线' });
        }
        if (target.adminId !== user.id) {
          if (user.mustChangePassword) {
            return reply.code(403).send({
              error: '首次登录或密码已被重置，请先修改密码后再继续操作',
              code: 'PASSWORD_CHANGE_REQUIRED',
            });
          }
          if (!user.permissions.includes('admins:manage')) {
            return reply.code(403).send({ error: '无权踢出其他管理员的会话' });
          }
          const targetAdmin = db.select().from(admins).where(eq(admins.id, target.adminId)).get();
          if (
            targetAdmin &&
            (targetAdmin.role === 'super_admin' || targetAdmin.role === 'admin') &&
            !isCallerSuperAdmin(user)
          ) {
            return reply.code(403).send({ error: '无权踢出超级管理员的会话' });
          }
        }
        revokeSessionById(sessionId);
        writeAuditLog(
          user,
          'admin.session.revoke',
          'session',
          String(sessionId),
          `下线会话 #${sessionId}（所属账号ID ${target.adminId}）`,
          { request, result: 'success' },
        );
        return { ok: true };
      },
    );
  });

  // Protected Business & RBAC Routes (enforces mustChangePassword === false & CSRF check)
  app.register(async (protectedApp) => {
    protectedApp.addHook('preHandler', requireAdmin);
    protectedApp.addHook('preHandler', requirePasswordChanged);
    protectedApp.addHook('preHandler', requireCsrfOriginCheck);

    // Cities Read (scoped to permitted cities/lines)
    protectedApp.get(
      '/api/admin/cities',
      { preHandler: requirePermission('cities:read') },
      async (request) => {
        const admin = request.adminUser!;
        const allCities = db
          .select()
          .from(cities)
          .orderBy(asc(cities.sortOrder))
          .all()
          .filter((c) => canAccessCityScope(admin, c.code));
        const allLines = db
          .select({
            id: lines.id,
            cityCode: lines.cityCode,
            code: lines.code,
            name: lines.name,
            lineColor: lines.lineColor,
            topology: lines.topology,
            logoUrl: lines.logoUrl,
            backgroundUrl: lines.backgroundUrl,
            published: lines.published,
            updatedAt: lines.updatedAt,
            statusSummaryJson: lines.statusSummaryJson,
          })
          .from(lines)
          .orderBy(asc(lines.id))
          .all();
        return allCities.map((c) => ({
          ...c,
          lines: allLines
            .filter((l) => l.cityCode === c.code && canAccessLineScope(admin, l.cityCode, l.code))
            .sort(compareLinesByDisplayOrder)
            .map((l) => ({
              id: l.id,
              cityCode: l.cityCode,
              code: l.code,
              name: l.name,
              lineColor: l.lineColor,
              topology: l.topology,
              logoUrl: l.logoUrl,
              backgroundUrl: l.backgroundUrl,
              published: Boolean(l.published),
              updatedAt: l.updatedAt,
              statusSummary: safeParseStatusSummary(l.statusSummaryJson),
            })),
        }));
      },
    );

    protectedApp.post(
      '/api/admin/cities',
      { preHandler: requirePermission('cities:write') },
      async (request, reply) => {
        const caller = request.adminUser!;
        if (!isCallerSuperAdmin(caller) && caller.scopeType !== 'all') {
          return reply.code(403).send({ error: '权限不足：仅全局管理员可新增城市' });
        }
        const parsed = CityCreateSchema.safeParse(request.body);
        if (!parsed.success) {
          return reply.code(400).send({ error: '城市参数无效', details: parsed.error.flatten() });
        }
        const existing = db.select().from(cities).where(eq(cities.code, parsed.data.code)).get();
        if (existing) {
          return reply.code(409).send({ error: `城市代码已存在: ${parsed.data.code}` });
        }
        try {
          const created = db
            .insert(cities)
            .values({
              code: parsed.data.code,
              name: parsed.data.name,
              logoUrl: parsed.data.logoUrl ? parsed.data.logoUrl : null,
              sortOrder: parsed.data.sortOrder,
              createdAt: new Date().toISOString(),
            })
            .returning()
            .get();
          writeAuditLog(caller, 'city.create', 'city', created.code, `新增城市 ${created.name}`, { request });
          return reply.code(201).send(created);
        } catch (err) {
          if (isSqliteUniqueError(err)) {
            return reply.code(409).send({ error: `城市代码已存在: ${parsed.data.code}` });
          }
          throw err;
        }
      },
    );

    protectedApp.put<{ Params: { code: string } }>(
      '/api/admin/cities/:code',
      { preHandler: requirePermission('cities:write') },
      async (request, reply) => {
        if (!assertCityAccess(request, reply, request.params.code)) return;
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
            logoUrl:
              parsed.data.logoUrl !== undefined
                ? (parsed.data.logoUrl || null)
                : existing.logoUrl,
            sortOrder: parsed.data.sortOrder ?? existing.sortOrder,
          })
          .where(eq(cities.code, request.params.code))
          .returning()
          .get();
        writeAuditLog(request.adminUser, 'city.update', 'city', updated.code, `更新城市 ${updated.name}`, { request });
        return updated;
      },
    );

    protectedApp.delete<{ Params: { code: string } }>(
      '/api/admin/cities/:code',
      { preHandler: requirePermission('cities:delete') },
      async (request, reply) => {
        const caller = request.adminUser!;
        if (!isCallerSuperAdmin(caller) && caller.scopeType !== 'all') {
          return reply.code(403).send({ error: '权限不足：仅全局管理员可删除城市' });
        }
        const existing = db.select().from(cities).where(eq(cities.code, request.params.code)).get();
        if (!existing) {
          return reply.code(404).send({ error: '未找到城市' });
        }
        db.delete(cities).where(eq(cities.code, request.params.code)).run();
        writeAuditLog(caller, 'city.delete', 'city', existing.code, `删除城市 ${existing.name}`, { request });
        return { ok: true };
      },
    );

    // Lines Read & Detail
    protectedApp.get(
      '/api/admin/lines',
      { preHandler: requirePermission('cities:read') },
      async (request) => {
        const admin = request.adminUser!;
        return db
          .select({
            id: lines.id,
            cityCode: lines.cityCode,
            code: lines.code,
            name: lines.name,
            lineColor: lines.lineColor,
            topology: lines.topology,
            logoUrl: lines.logoUrl,
            backgroundUrl: lines.backgroundUrl,
            published: lines.published,
            updatedAt: lines.updatedAt,
            statusSummaryJson: lines.statusSummaryJson,
          })
          .from(lines)
          .orderBy(asc(lines.cityCode), asc(lines.id))
          .all()
          .filter((l) => canAccessLineScope(admin, l.cityCode, l.code))
          .sort((a, b) => a.cityCode.localeCompare(b.cityCode) || compareLinesByDisplayOrder(a, b))
          .map((l) => ({
            id: l.id,
            cityCode: l.cityCode,
            code: l.code,
            name: l.name,
            lineColor: l.lineColor,
            topology: l.topology,
            logoUrl: l.logoUrl,
            backgroundUrl: l.backgroundUrl,
            published: Boolean(l.published),
            updatedAt: l.updatedAt,
            statusSummary: safeParseStatusSummary(l.statusSummaryJson),
          }));
      },
    );

    protectedApp.get<{ Params: { city: string; line: string } }>(
      '/api/admin/lines/:city/:line',
      { preHandler: requirePermission('cities:read') },
      async (request, reply) => {
        const { city: cityCode, line: lineCode } = request.params;
        if (!assertLineAccess(request, reply, cityCode, lineCode)) return;

        const city = db.select().from(cities).where(eq(cities.code, cityCode)).get();
        if (!city) {
          return reply.code(404).send({ error: `未找到城市: ${cityCode}` });
        }
        const lineRow = db
          .select()
          .from(lines)
          .where(and(eq(lines.cityCode, cityCode), eq(lines.code, lineCode)))
          .get();
        if (!lineRow) {
          return reply.code(404).send({ error: `未找到线路: ${cityCode}/${lineCode}` });
        }

        const lineMilestones = db
          .select()
          .from(milestones)
          .where(eq(milestones.lineId, lineRow.id))
          .orderBy(desc(milestones.eventDate), desc(milestones.id))
          .all();

        return {
          city: { code: city.code, name: city.name, logoUrl: city.logoUrl },
          line: {
            id: lineRow.id,
            cityCode: lineRow.cityCode,
            code: lineRow.code,
            name: lineRow.name,
            lineColor: lineRow.lineColor,
            topology: lineRow.topology,
            logoUrl: lineRow.logoUrl,
            backgroundUrl: lineRow.backgroundUrl,
            published: Boolean(lineRow.published),
            updatedAt: lineRow.updatedAt,
            statusSummary: safeParseStatusSummary(lineRow.statusSummaryJson),
          },
          data: LineDataSchema.parse(JSON.parse(lineRow.currentDataJson)),
          milestones: lineMilestones,
        };
      },
    );

    protectedApp.post(
      '/api/admin/lines',
      { preHandler: requirePermission('lines:write') },
      async (request, reply) => {
        const parsed = LineCreateSchema.safeParse(request.body);
        if (!parsed.success) {
          return reply.code(400).send({ error: '线路参数无效', details: parsed.error.flatten() });
        }
        const { cityCode, code, name, lineColor, topology, logoUrl, backgroundUrl, published, data } =
          parsed.data;

        const caller = request.adminUser!;
        if (!isCallerSuperAdmin(caller) && caller.scopeType === 'lines') {
          writeAuditLog(
            caller,
            'security.scope_denied',
            'city',
            cityCode,
            `线路级作用域管理员尝试在 ${cityCode} 新建线路 ${code}`,
            { request, result: 'denied' },
          );
          return reply.code(403).send({ error: '权限不足：仅单线作用域管理员不可新建线路' });
        }
        if (!assertCityAccess(request, reply, cityCode)) return;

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

        let created: typeof lines.$inferSelect;
        try {
          created = sqlite.transaction(() => {
            const ins = db
              .insert(lines)
              .values({
                cityCode,
                code,
                name,
                lineColor,
                topology: initialData.topology,
                logoUrl: logoUrl || null,
                backgroundUrl: backgroundUrl || null,
                currentDataJson: dataJson,
                statusSummaryJson: JSON.stringify(summary),
                published,
                updatedAt: now,
              })
              .returning()
              .get();

            db.insert(lineRevisions)
              .values({
                lineId: ins.id,
                version: 1,
                dataJson,
                changeNote: '创建线路初始化',
                operatorId: caller.id,
                createdAt: now,
              })
              .run();
            return ins;
          })();
        } catch (err) {
          if (isSqliteUniqueError(err)) {
            return reply.code(409).send({ error: `线路已存在: ${cityCode}/${code}` });
          }
          throw err;
        }

        writeAuditLog(caller, 'line.create', 'line', `${cityCode}/${code}`, `新增线路 ${name}`, { request });

        return reply.code(201).send({
          id: created.id,
          cityCode: created.cityCode,
          code: created.code,
          name: created.name,
          lineColor: created.lineColor,
          topology: created.topology,
          logoUrl: created.logoUrl,
          backgroundUrl: created.backgroundUrl,
          published: Boolean(created.published),
          updatedAt: created.updatedAt,
          statusSummary: summary,
        });
      },
    );

    protectedApp.put<{ Params: { city: string; line: string } }>(
      '/api/admin/lines/:city/:line',
      { preHandler: requirePermission('lines:write') },
      async (request, reply) => {
        if (!assertLineAccess(request, reply, request.params.city, request.params.line)) return;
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
        const updated = sqlite.transaction(() => {
          let nextDataJson = existing.currentDataJson;
          let nextSummaryJson = existing.statusSummaryJson;
          const nextTopology = parsed.data.topology ?? existing.topology;

          if (parsed.data.topology && parsed.data.topology !== existing.topology) {
            const parsedData = LineDataSchema.parse(JSON.parse(existing.currentDataJson));
            if (parsedData.topology !== parsed.data.topology) {
              parsedData.topology = parsed.data.topology;
              nextDataJson = JSON.stringify(parsedData);
              nextSummaryJson = JSON.stringify(computeLineStats(parsedData));
              const nextVer = getNextVersion(existing.id);
              db.insert(lineRevisions)
                .values({
                  lineId: existing.id,
                  version: nextVer,
                  dataJson: nextDataJson,
                  changeNote: `调整线路拓扑为 ${parsed.data.topology}`,
                  operatorId: request.adminUser?.id ?? null,
                  createdAt: now,
                })
                .run();
            }
          }

          return db
            .update(lines)
            .set({
              name: parsed.data.name ?? existing.name,
              lineColor: parsed.data.lineColor ?? existing.lineColor,
              topology: nextTopology,
              currentDataJson: nextDataJson,
              statusSummaryJson: nextSummaryJson,
              logoUrl:
                parsed.data.logoUrl !== undefined
                  ? (parsed.data.logoUrl || null)
                  : existing.logoUrl,
              backgroundUrl:
                parsed.data.backgroundUrl !== undefined
                  ? (parsed.data.backgroundUrl || null)
                  : existing.backgroundUrl,
              published:
                parsed.data.published !== undefined ? parsed.data.published : existing.published,
              updatedAt: now,
            })
            .where(eq(lines.id, existing.id))
            .returning()
            .get();
        })();

        writeAuditLog(
          request.adminUser,
          'line.update',
          'line',
          `${updated.cityCode}/${updated.code}`,
          `更新线路配置（published=${Boolean(updated.published)}）`,
          { request },
        );

        return {
          id: updated.id,
          cityCode: updated.cityCode,
          code: updated.code,
          name: updated.name,
          lineColor: updated.lineColor,
          topology: updated.topology,
          logoUrl: updated.logoUrl,
          backgroundUrl: updated.backgroundUrl,
          published: Boolean(updated.published),
          updatedAt: updated.updatedAt,
          statusSummary: safeParseStatusSummary(updated.statusSummaryJson),
        };
      },
    );

    protectedApp.delete<{ Params: { city: string; line: string } }>(
      '/api/admin/lines/:city/:line',
      { preHandler: requirePermission('lines:delete') },
      async (request, reply) => {
        if (!assertLineAccess(request, reply, request.params.city, request.params.line)) return;
        const existing = db
          .select()
          .from(lines)
          .where(and(eq(lines.cityCode, request.params.city), eq(lines.code, request.params.line)))
          .get();
        if (!existing) {
          return reply.code(404).send({ error: '未找到线路' });
        }
        db.delete(lines).where(eq(lines.id, existing.id)).run();
        writeAuditLog(
          request.adminUser,
          'line.delete',
          'line',
          `${existing.cityCode}/${existing.code}`,
          `删除线路 ${existing.name}`,
          { request },
        );
        return { ok: true };
      },
    );

    // Save LineData + Snapshot
    protectedApp.put<{ Params: { city: string; line: string } }>(
      '/api/admin/lines/:city/:line/data',
      { preHandler: requirePermission('tracks:edit') },
      async (request, reply) => {
        if (!assertLineAccess(request, reply, request.params.city, request.params.line)) return;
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

        writeAuditLog(
          request.adminUser,
          'line.data.save',
          'line',
          `${lineRow.cityCode}/${lineRow.code}`,
          `发布 v${version}: ${parsed.data.changeNote}`,
          { request },
        );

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
      { preHandler: requirePermission('tracks:rollback') },
      async (request, reply) => {
        if (!assertLineAccess(request, reply, request.params.city, request.params.line)) return;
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
      { preHandler: requirePermission('tracks:rollback') },
      async (request, reply) => {
        if (!assertLineAccess(request, reply, request.params.city, request.params.line)) return;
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

        writeAuditLog(
          request.adminUser,
          'line.rollback',
          'line',
          `${lineRow.cityCode}/${lineRow.code}`,
          `回滚至 v${targetVer}（生成 v${newVersion}）`,
          { request },
        );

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
      { preHandler: requirePermission('tracks:edit') },
      async (request, reply) => {
        if (!assertLineAccess(request, reply, request.params.city, request.params.line)) return;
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
        writeAuditLog(
          request.adminUser,
          'milestone.create',
          'milestone',
          String(created.id),
          `${lineRow.cityCode}/${lineRow.code}: ${created.title}`,
          { request },
        );
        return reply.code(201).send(created);
      },
    );

    protectedApp.delete<{ Params: { id: string } }>(
      '/api/admin/milestones/:id',
      { preHandler: requirePermission('tracks:edit') },
      async (request, reply) => {
        const id = parsePositiveIntId(request.params.id);
        if (!id) {
          return reply.code(400).send({ error: '无效里程碑 ID' });
        }
        const existing = db.select().from(milestones).where(eq(milestones.id, id)).get();
        if (!existing) {
          return reply.code(404).send({ error: '未找到里程碑' });
        }
        const lineRow = db.select().from(lines).where(eq(lines.id, existing.lineId)).get();
        if (!lineRow) {
          return reply.code(404).send({ error: '关联线路不存在' });
        }
        if (!assertLineAccess(request, reply, lineRow.cityCode, lineRow.code)) return;
        db.delete(milestones).where(eq(milestones.id, id)).run();
        writeAuditLog(
          request.adminUser,
          'milestone.delete',
          'milestone',
          String(id),
          existing.title,
          { request },
        );
        return { ok: true };
      },
    );

    // Submissions Moderation
    protectedApp.get<{ Querystring: { status?: string } }>(
      '/api/admin/submissions',
      { preHandler: requirePermission('submissions:read') },
      async (request) => {
        const admin = request.adminUser!;
        const statusFilter = request.query.status;
        const baseQuery = db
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
          .innerJoin(cities, eq(lines.cityCode, cities.code));

        const rows = (
          statusFilter && statusFilter !== 'all'
            ? baseQuery.where(eq(progressSubmissions.reviewStatus, statusFilter))
            : baseQuery
        )
          .orderBy(desc(progressSubmissions.id))
          .all()
          .filter((r) => canAccessLineScope(admin, r.cityCode, r.lineCode));

        return rows;
      },
    );

    protectedApp.post<{ Params: { id: string } }>(
      '/api/admin/submissions/:id/approve',
      { preHandler: requirePermission('submissions:review') },
      async (request, reply) => {
        const id = parsePositiveIntId(request.params.id);
        if (!id) {
          return reply.code(400).send({ error: '无效投稿 ID' });
        }
        const parsed = ReviewActionSchema.safeParse(request.body ?? {});
        if (!parsed.success) {
          return reply.code(400).send({ error: '审核参数无效' });
        }

        const now = new Date().toISOString();
        const txResult = sqlite.transaction(() => {
          const sub = db
            .select()
            .from(progressSubmissions)
            .where(eq(progressSubmissions.id, id))
            .get();
          if (!sub) {
            return { kind: 'not_found' as const };
          }
          if (sub.reviewStatus !== 'pending') {
            return { kind: 'already_reviewed' as const, status: sub.reviewStatus };
          }

          const lineRow = db.select().from(lines).where(eq(lines.id, sub.lineId)).get();
          if (!lineRow) {
            return { kind: 'line_missing' as const };
          }
          if (!canAccessLineScope(request.adminUser!, lineRow.cityCode, lineRow.code)) {
            return { kind: 'forbidden' as const, lineRow };
          }

          const lineData = LineDataSchema.parse(JSON.parse(lineRow.currentDataJson));
          const mutated = applySubmissionTargetMutation(
            lineData,
            sub.targetType,
            sub.targetId,
            sub.proposedStatus,
            sub.proposedProgress,
          );
          if (!mutated.updated) {
            return { kind: 'target_missing' as const, sub, lineRow };
          }

          const validated = LineDataSchema.parse(lineData);
          const summary = computeLineStats(validated);
          const dataJson = JSON.stringify(validated);

          const updatedSub = db
            .update(progressSubmissions)
            .set({
              reviewStatus: 'approved',
              reviewNote: parsed.data.reviewNote ?? '已审核采纳并同步更新线路图',
              reviewedBy: request.adminUser?.id ?? null,
              reviewedAt: now,
            })
            .where(
              and(
                eq(progressSubmissions.id, sub.id),
                eq(progressSubmissions.reviewStatus, 'pending'),
              ),
            )
            .returning()
            .get();
          if (!updatedSub) {
            return { kind: 'already_reviewed' as const, status: 'processed' };
          }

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

          return {
            kind: 'ok' as const,
            sub,
            lineRow,
            payload: {
              ok: true,
              mutatedTargetFound: true,
              version: nextVer,
              milestone: milestoneRow,
              submission: updatedSub,
            },
          };
        })();

        if (txResult.kind === 'not_found') {
          return reply.code(404).send({ error: '未找到投稿记录' });
        }
        if (txResult.kind === 'line_missing') {
          return reply.code(404).send({ error: '关联线路不存在' });
        }
        if (txResult.kind === 'forbidden') {
          assertLineAccess(request, reply, txResult.lineRow.cityCode, txResult.lineRow.code);
          return;
        }
        if (txResult.kind === 'already_reviewed') {
          return reply.code(409).send({ error: `该投稿已处理（当前状态：${txResult.status}）` });
        }
        if (txResult.kind === 'target_missing') {
          return reply.code(409).send({
            error: `目标对象（${txResult.sub.targetType}:${txResult.sub.targetId}）在线路中已不存在，无法自动更新，请驳回或手动修改`,
          });
        }

        writeAuditLog(
          request.adminUser,
          'submission.approve',
          'submission',
          String(txResult.sub.id),
          `${txResult.lineRow.cityCode}/${txResult.lineRow.code} ${txResult.sub.targetLabel} → ${txResult.sub.proposedStatus}`,
          { request },
        );

        return txResult.payload;
      },
    );

    protectedApp.post<{ Params: { id: string } }>(
      '/api/admin/submissions/:id/reject',
      { preHandler: requirePermission('submissions:review') },
      async (request, reply) => {
        const id = parsePositiveIntId(request.params.id);
        if (!id) {
          return reply.code(400).send({ error: '无效投稿 ID' });
        }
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
        if (!assertLineAccess(request, reply, lineRow.cityCode, lineRow.code)) return;

        const now = new Date().toISOString();
        const updated = db
          .update(progressSubmissions)
          .set({
            reviewStatus: 'rejected',
            reviewNote: parsed.data.reviewNote || '暂未采纳，请补充可靠来源后重新提交',
            reviewedBy: request.adminUser?.id ?? null,
            reviewedAt: now,
          })
          .where(
            and(
              eq(progressSubmissions.id, id),
              eq(progressSubmissions.reviewStatus, 'pending'),
            ),
          )
          .returning()
          .get();
        if (!updated) {
          return reply.code(409).send({ error: '该投稿已被处理' });
        }

        writeAuditLog(
          request.adminUser,
          'submission.reject',
          'submission',
          String(sub.id),
          `驳回投稿：${sub.targetLabel}`,
          { request },
        );

        return { ok: true, submission: updated };
      },
    );

    // Admin Users Management
    protectedApp.get(
      '/api/admin/users',
      { preHandler: requirePermission('admins:manage') },
      async () => {
        const allAdmins = db.select().from(admins).orderBy(asc(admins.id)).all();
        const allRoles = db.select().from(adminRoles).all();
        const roleMetaMap = new Map<
          string,
          { role: string; roleName: string; permissions: AdminPermission[] }
        >();
        for (const r of allRoles) {
          let perms: AdminPermission[] = [];
          try {
            const parsed = JSON.parse(r.permissionsJson);
            if (Array.isArray(parsed)) {
              perms = parsed.filter(
                (p): p is AdminPermission => AdminPermissionSchema.safeParse(p).success,
              );
            }
          } catch {
            perms = [];
          }
          roleMetaMap.set(r.code, { role: r.code, roleName: r.name, permissions: perms });
        }

        const nowIso = new Date().toISOString();
        const sessionCounts = db
          .select({ adminId: adminSessions.adminId, cnt: count() })
          .from(adminSessions)
          .where(
            and(
              isNull(adminSessions.revokedAt),
              gt(adminSessions.expiresAt, nowIso),
            ),
          )
          .groupBy(adminSessions.adminId)
          .all();
        const activeSessionCountMap = new Map(
          sessionCounts.map((s) => [s.adminId, Number(s.cnt)]),
        );

        return allAdmins.map((row) =>
          serializeAdminRow(row, roleMetaMap, activeSessionCountMap),
        );
      },
    );

    protectedApp.post(
      '/api/admin/users',
      { preHandler: requirePermission('admins:manage') },
      async (request, reply) => {
        const caller = request.adminUser!;
        const parsed = AdminUserCreateSchema.safeParse(request.body);
        if (!parsed.success) {
          return reply.code(400).send({ error: '账号参数无效（用户名需为 3-32 位字母数字下划线）' });
        }

        const targetRoleCode = parsed.data.role === 'admin' ? 'super_admin' : parsed.data.role;
        const roleExists = db
          .select()
          .from(adminRoles)
          .where(eq(adminRoles.code, targetRoleCode))
          .get();
        if (!roleExists) {
          return reply.code(400).send({ error: `角色不存在: ${parsed.data.role}` });
        }
        const targetRoleMeta = resolveRoleMetadata(targetRoleCode);

        if (!isCallerSuperAdmin(caller)) {
          if (targetRoleCode === 'super_admin') {
            return reply.code(403).send({ error: '权限不足：仅超级管理员可创建超级管理员账号' });
          }
          if (!callerHasAllPermissions(caller, targetRoleMeta.permissions)) {
            return reply.code(403).send({ error: '权限不足：不能授予超出自身拥有的角色权限' });
          }
        }

        const strength = validatePasswordStrength(parsed.data.password, parsed.data.username);
        if (!strength.valid) {
          return reply.code(400).send({ error: strength.reason || '密码强度不足' });
        }

        const dup = db
          .select()
          .from(admins)
          .where(eq(admins.username, parsed.data.username))
          .get();
        if (dup) {
          return reply.code(409).send({ error: `用户名已存在: ${parsed.data.username}` });
        }

        const isSuper = targetRoleCode === 'super_admin';
        const scopeType: AdminScopeType = isSuper ? 'all' : parsed.data.scopeType;
        const allowedCitiesList =
          scopeType === 'cities' && parsed.data.allowedCities?.length
            ? parsed.data.allowedCities
            : null;
        const allowedLinesList =
          scopeType === 'lines' && parsed.data.allowedLines?.length
            ? parsed.data.allowedLines
            : null;

        if (scopeType === 'cities' && !allowedCitiesList) {
          return reply.code(400).send({ error: '指定城市作用域时请至少选择一个城市' });
        }
        if (scopeType === 'lines' && !allowedLinesList) {
          return reply.code(400).send({ error: '指定线路作用域时请至少选择一条线路' });
        }

        if (!callerCoversScope(caller, scopeType, allowedCitiesList, allowedLinesList)) {
          return reply.code(403).send({ error: '权限不足：不能授予超出自身管辖范围的作用域' });
        }

        let created: typeof admins.$inferSelect;
        try {
          created = db
            .insert(admins)
            .values({
              username: parsed.data.username,
              displayName: parsed.data.displayName?.trim() || parsed.data.username,
              passwordHash: hashPassword(parsed.data.password),
              role: targetRoleCode,
              scopeType,
              allowedCitiesJson: allowedCitiesList ? JSON.stringify(allowedCitiesList) : null,
              allowedLinesJson: allowedLinesList ? JSON.stringify(allowedLinesList) : null,
              disabled: false,
              mustChangePassword: parsed.data.mustChangePassword,
              failedLoginCount: 0,
              createdAt: new Date().toISOString(),
            })
            .returning()
            .get();
        } catch (err) {
          if (isSqliteUniqueError(err)) {
            return reply.code(409).send({ error: `用户名已存在: ${parsed.data.username}` });
          }
          throw err;
        }

        writeAuditLog(
          caller,
          'admin.user.create',
          'admin',
          String(created.id),
          `创建账号 ${created.username}（角色 ${targetRoleCode}，作用域 ${scopeType}）`,
          { request },
        );

        return reply.code(201).send(serializeAdminRow(created));
      },
    );

    protectedApp.put<{ Params: { id: string } }>(
      '/api/admin/users/:id',
      { preHandler: requirePermission('admins:manage') },
      async (request, reply) => {
        const caller = request.adminUser!;
        const id = parsePositiveIntId(request.params.id);
        if (!id) {
          return reply.code(400).send({ error: '无效账号 ID' });
        }
        const parsed = AdminUserUpdateSchema.safeParse(request.body);
        if (!parsed.success) {
          return reply.code(400).send({ error: '账号更新参数无效' });
        }
        const existing = db.select().from(admins).where(eq(admins.id, id)).get();
        if (!existing) {
          return reply.code(404).send({ error: '未找到管理员账号' });
        }

        const existingIsSuper = existing.role === 'super_admin' || existing.role === 'admin';
        if (!isCallerSuperAdmin(caller) && existingIsSuper) {
          return reply.code(403).send({ error: '权限不足：仅超级管理员可修改超级管理员账号' });
        }

        const nextRoleRaw = parsed.data.role ?? existing.role;
        const nextRole = nextRoleRaw === 'admin' ? 'super_admin' : nextRoleRaw;
        const roleExists = db.select().from(adminRoles).where(eq(adminRoles.code, nextRole)).get();
        if (!roleExists) {
          return reply.code(400).send({ error: `角色不存在: ${nextRole}` });
        }
        const nextRoleMeta = resolveRoleMetadata(nextRole);

        if (!isCallerSuperAdmin(caller)) {
          if (nextRole === 'super_admin') {
            return reply.code(403).send({ error: '权限不足：仅超级管理员可分配超级管理员角色' });
          }
          if (!callerHasAllPermissions(caller, nextRoleMeta.permissions)) {
            return reply.code(403).send({ error: '权限不足：不能授予超出自身拥有的角色权限' });
          }
        }

        const nextDisabled =
          parsed.data.disabled !== undefined ? parsed.data.disabled : Boolean(existing.disabled);

        if (id === caller.id) {
          if (nextDisabled) {
            return reply.code(400).send({ error: '不能停用当前登录的自己的账号' });
          }
          if (existingIsSuper && nextRole !== 'super_admin') {
            return reply.code(400).send({ error: '不能降级当前登录的自己的超级管理员权限' });
          }
        }

        if (
          existingIsSuper &&
          (nextDisabled || nextRole !== 'super_admin') &&
          countActiveSuperAdmins(id) === 0
        ) {
          return reply.code(400).send({ error: '系统至少需要保留一名启用中的超级管理员' });
        }

        if (parsed.data.newPassword) {
          const strength = validatePasswordStrength(parsed.data.newPassword, existing.username);
          if (!strength.valid) {
            return reply.code(400).send({ error: strength.reason || '新密码强度不足' });
          }
        }

        const isSuper = nextRole === 'super_admin';
        const nextScopeType: AdminScopeType = isSuper
          ? 'all'
          : parsed.data.scopeType ??
            (existing.scopeType === 'cities' || existing.scopeType === 'lines'
              ? existing.scopeType
              : 'all');

        const nextAllowedCitiesList =
          nextScopeType === 'cities'
            ? parsed.data.allowedCities !== undefined
              ? parsed.data.allowedCities?.length
                ? parsed.data.allowedCities
                : null
              : parseStringArrayJson(existing.allowedCitiesJson)
            : null;

        const nextAllowedLinesList =
          nextScopeType === 'lines'
            ? parsed.data.allowedLines !== undefined
              ? parsed.data.allowedLines?.length
                ? parsed.data.allowedLines
                : null
              : parseStringArrayJson(existing.allowedLinesJson)
            : null;

        if (nextScopeType === 'cities' && !nextAllowedCitiesList) {
          return reply.code(400).send({ error: '指定城市作用域时请至少选择一个城市' });
        }
        if (nextScopeType === 'lines' && !nextAllowedLinesList) {
          return reply.code(400).send({ error: '指定线路作用域时请至少选择一条线路' });
        }

        if (!callerCoversScope(caller, nextScopeType, nextAllowedCitiesList, nextAllowedLinesList)) {
          return reply.code(403).send({ error: '权限不足：不能授予超出自身管辖范围的作用域' });
        }

        const nextMustChange =
          parsed.data.newPassword !== undefined
            ? parsed.data.mustChangePassword ?? true
            : parsed.data.mustChangePassword !== undefined
              ? parsed.data.mustChangePassword
              : Boolean(existing.mustChangePassword);

        const updated = db
          .update(admins)
          .set({
            displayName:
              parsed.data.displayName !== undefined
                ? parsed.data.displayName.trim() || existing.username
                : existing.displayName,
            role: nextRole,
            scopeType: nextScopeType,
            allowedCitiesJson: nextAllowedCitiesList ? JSON.stringify(nextAllowedCitiesList) : null,
            allowedLinesJson: nextAllowedLinesList ? JSON.stringify(nextAllowedLinesList) : null,
            disabled: nextDisabled,
            mustChangePassword: nextMustChange,
            failedLoginCount: parsed.data.newPassword ? 0 : existing.failedLoginCount,
            lockedUntil: parsed.data.newPassword ? null : existing.lockedUntil,
            passwordHash: parsed.data.newPassword
              ? hashPassword(parsed.data.newPassword)
              : existing.passwordHash,
            passwordChangedAt: parsed.data.newPassword
              ? new Date().toISOString()
              : existing.passwordChangedAt,
          })
          .where(eq(admins.id, id))
          .returning()
          .get();

        // Revoke active sessions immediately when disabled or password is reset
        if (nextDisabled || parsed.data.newPassword) {
          revokeAllAdminSessions(id);
        }

        writeAuditLog(
          caller,
          'admin.user.update',
          'admin',
          String(updated.id),
          `更新账号 ${updated.username}（角色 ${nextRole}，作用域 ${nextScopeType}，停用=${nextDisabled}${parsed.data.newPassword ? '，已重置密码并踢下线' : ''}）`,
          { request },
        );

        return serializeAdminRow(updated);
      },
    );

    protectedApp.post<{ Params: { id: string } }>(
      '/api/admin/users/:id/unlock',
      { preHandler: requirePermission('admins:manage') },
      async (request, reply) => {
        const caller = request.adminUser!;
        const id = parsePositiveIntId(request.params.id);
        if (!id) {
          return reply.code(400).send({ error: '无效账号 ID' });
        }
        const existing = db.select().from(admins).where(eq(admins.id, id)).get();
        if (!existing) {
          return reply.code(404).send({ error: '未找到管理员账号' });
        }
        if ((existing.role === 'super_admin' || existing.role === 'admin') && !isCallerSuperAdmin(caller)) {
          return reply.code(403).send({ error: '权限不足：无权操作超级管理员账号' });
        }
        const updated = db
          .update(admins)
          .set({ failedLoginCount: 0, lockedUntil: null })
          .where(eq(admins.id, id))
          .returning()
          .get();
        writeAuditLog(
          caller,
          'admin.user.unlock',
          'admin',
          String(id),
          `手动解除账号 ${existing.username} 的登录锁定`,
          { request },
        );
        return serializeAdminRow(updated);
      },
    );

    protectedApp.post<{ Params: { id: string } }>(
      '/api/admin/users/:id/revoke-sessions',
      { preHandler: requirePermission('admins:manage') },
      async (request, reply) => {
        const caller = request.adminUser!;
        const id = parsePositiveIntId(request.params.id);
        if (!id) {
          return reply.code(400).send({ error: '无效账号 ID' });
        }
        const existing = db.select().from(admins).where(eq(admins.id, id)).get();
        if (!existing) {
          return reply.code(404).send({ error: '未找到管理员账号' });
        }
        if ((existing.role === 'super_admin' || existing.role === 'admin') && !isCallerSuperAdmin(caller)) {
          return reply.code(403).send({ error: '权限不足：无权踢出超级管理员的会话' });
        }
        const count = revokeAllAdminSessions(
          id,
          id === caller.id ? caller.sessionId : undefined,
        );
        writeAuditLog(
          caller,
          'admin.user.revoke_sessions',
          'admin',
          String(id),
          `强制下线 ${existing.username} 的 ${count} 个在线会话`,
          { request },
        );
        return { ok: true, revokedCount: count };
      },
    );

    protectedApp.delete<{ Params: { id: string } }>(
      '/api/admin/users/:id',
      { preHandler: requirePermission('admins:manage') },
      async (request, reply) => {
        const caller = request.adminUser!;
        const id = parsePositiveIntId(request.params.id);
        if (!id) {
          return reply.code(400).send({ error: '无效账号 ID' });
        }
        if (id === caller.id) {
          return reply.code(400).send({ error: '不能删除当前登录的账号' });
        }
        const existing = db.select().from(admins).where(eq(admins.id, id)).get();
        if (!existing) {
          return reply.code(404).send({ error: '未找到管理员账号' });
        }
        const existingIsSuper = existing.role === 'super_admin' || existing.role === 'admin';
        if (existingIsSuper && !isCallerSuperAdmin(caller)) {
          return reply.code(403).send({ error: '权限不足：仅超级管理员可删除超级管理员账号' });
        }
        if (
          existingIsSuper &&
          !existing.disabled &&
          countActiveSuperAdmins(id) === 0
        ) {
          return reply.code(400).send({ error: '不能删除最后一名超级管理员' });
        }
        db.delete(admins).where(eq(admins.id, id)).run();
        writeAuditLog(
          caller,
          'admin.user.delete',
          'admin',
          String(id),
          `删除账号 ${existing.username}`,
          { request },
        );
        return { ok: true };
      },
    );

    // Roles & Permission Matrix CRUD
    protectedApp.get('/api/admin/roles', async (request, reply) => {
      const perms = request.adminUser!.permissions;
      if (!perms.includes('admins:manage') && !perms.includes('roles:manage')) {
        return reply.code(403).send({ error: '无权查看角色列表' });
      }
      const allAdmins = db.select({ role: admins.role }).from(admins).all();
      return db
        .select()
        .from(adminRoles)
        .orderBy(desc(adminRoles.isSystem), asc(adminRoles.createdAt))
        .all()
        .map((r) => {
          let parsedPerms: AdminPermission[] = [];
          try {
            const arr = JSON.parse(r.permissionsJson);
            if (Array.isArray(arr)) {
              parsedPerms = arr.filter(
                (p): p is AdminPermission => AdminPermissionSchema.safeParse(p).success,
              );
            }
          } catch {
            parsedPerms = [];
          }
          return {
            code: r.code,
            name: r.name,
            description: r.description,
            permissions: parsedPerms,
            isSystem: Boolean(r.isSystem),
            userCount: allAdmins.filter((a) => a.role === r.code).length,
            createdAt: r.createdAt,
          };
        });
    });

    protectedApp.post(
      '/api/admin/roles',
      { preHandler: requirePermission('roles:manage') },
      async (request, reply) => {
        const caller = request.adminUser!;
        const parsed = CustomRoleCreateSchema.safeParse(request.body);
        if (!parsed.success) {
          return reply.code(400).send({ error: '角色参数无效（代码 2-40 位小写字母/数字/下划线，且至少选择 1 项权限）' });
        }
        const uniquePerms = Array.from(new Set(parsed.data.permissions));
        if (!callerHasAllPermissions(caller, uniquePerms)) {
          return reply.code(403).send({ error: '权限不足：不能授予超出自身拥有的权限项' });
        }

        const dup = db
          .select()
          .from(adminRoles)
          .where(eq(adminRoles.code, parsed.data.code))
          .get();
        if (dup) {
          return reply.code(409).send({ error: `角色代码已存在: ${parsed.data.code}` });
        }

        let created: typeof adminRoles.$inferSelect;
        try {
          created = db
            .insert(adminRoles)
            .values({
              code: parsed.data.code,
              name: parsed.data.name.trim(),
              description: parsed.data.description.trim(),
              permissionsJson: JSON.stringify(uniquePerms),
              isSystem: false,
              createdAt: new Date().toISOString(),
            })
            .returning()
            .get();
        } catch (err) {
          if (isSqliteUniqueError(err)) {
            return reply.code(409).send({ error: `角色代码已存在: ${parsed.data.code}` });
          }
          throw err;
        }

        writeAuditLog(
          caller,
          'admin.role.create',
          'role',
          created.code,
          `新建自定义角色 ${created.name}（${uniquePerms.length} 项权限）`,
          { request },
        );

        return reply.code(201).send({
          code: created.code,
          name: created.name,
          description: created.description,
          permissions: uniquePerms,
          isSystem: false,
          userCount: 0,
          createdAt: created.createdAt,
        });
      },
    );

    protectedApp.put<{ Params: { code: string } }>(
      '/api/admin/roles/:code',
      { preHandler: requirePermission('roles:manage') },
      async (request, reply) => {
        const caller = request.adminUser!;
        const parsed = CustomRoleUpdateSchema.safeParse(request.body);
        if (!parsed.success) {
          return reply.code(400).send({ error: '角色更新参数无效' });
        }
        const existing = db
          .select()
          .from(adminRoles)
          .where(eq(adminRoles.code, request.params.code))
          .get();
        if (!existing) {
          return reply.code(404).send({ error: '未找到角色' });
        }
        if (existing.isSystem) {
          return reply.code(400).send({ error: '系统内置角色受保护，不可修改' });
        }
        if (!isCallerSuperAdmin(caller) && existing.code === caller.role) {
          return reply.code(403).send({ error: '权限不足：不能修改当前账号自身所属的角色权限' });
        }

        let existingPerms: AdminPermission[] = [];
        try {
          const arr = JSON.parse(existing.permissionsJson);
          if (Array.isArray(arr)) {
            existingPerms = arr.filter(
              (p): p is AdminPermission => AdminPermissionSchema.safeParse(p).success,
            );
          }
        } catch {
          existingPerms = [];
        }

        const nextPerms = parsed.data.permissions
          ? Array.from(new Set(parsed.data.permissions))
          : existingPerms;

        if (!callerHasAllPermissions(caller, nextPerms)) {
          return reply.code(403).send({ error: '权限不足：不能授予超出自身拥有的权限项' });
        }

        const updated = db
          .update(adminRoles)
          .set({
            name: parsed.data.name?.trim() || existing.name,
            description:
              parsed.data.description !== undefined
                ? parsed.data.description.trim()
                : existing.description,
            permissionsJson: JSON.stringify(nextPerms),
          })
          .where(eq(adminRoles.code, existing.code))
          .returning()
          .get();

        const userCountRow = db
          .select({ cnt: count() })
          .from(admins)
          .where(eq(admins.role, updated.code))
          .get();

        writeAuditLog(
          caller,
          'admin.role.update',
          'role',
          updated.code,
          `更新自定义角色 ${updated.name}（${nextPerms.length} 项权限）`,
          { request },
        );

        return {
          code: updated.code,
          name: updated.name,
          description: updated.description,
          permissions: nextPerms,
          isSystem: false,
          userCount: Number(userCountRow?.cnt ?? 0),
          createdAt: updated.createdAt,
        };
      },
    );

    protectedApp.delete<{ Params: { code: string } }>(
      '/api/admin/roles/:code',
      { preHandler: requirePermission('roles:manage') },
      async (request, reply) => {
        const existing = db
          .select()
          .from(adminRoles)
          .where(eq(adminRoles.code, request.params.code))
          .get();
        if (!existing) {
          return reply.code(404).send({ error: '未找到角色' });
        }
        if (existing.isSystem) {
          return reply.code(400).send({ error: '系统内置角色受保护，不可删除' });
        }
        const assignedUsers = db
          .select({ id: admins.id })
          .from(admins)
          .where(eq(admins.role, existing.code))
          .all();
        if (assignedUsers.length > 0) {
          return reply.code(400).send({
            error: `仍有 ${assignedUsers.length} 个账号使用该角色，请先调整账号角色后再删除`,
          });
        }
        db.delete(adminRoles).where(eq(adminRoles.code, existing.code)).run();
        writeAuditLog(
          request.adminUser,
          'admin.role.delete',
          'role',
          existing.code,
          `删除自定义角色 ${existing.name}`,
          { request },
        );
        return { ok: true };
      },
    );

    // Global Active Sessions View
    protectedApp.get('/api/admin/sessions', async (request, reply) => {
      const perms = request.adminUser!.permissions;
      if (!perms.includes('audit:read') && !perms.includes('admins:manage')) {
        return reply.code(403).send({ error: '权限不足：无法查看全局在线会话' });
      }
      const nowIso = new Date().toISOString();
      return db
        .select({
          id: adminSessions.id,
          adminId: adminSessions.adminId,
          ip: adminSessions.ip,
          userAgent: adminSessions.userAgent,
          lastActiveAt: adminSessions.lastActiveAt,
          expiresAt: adminSessions.expiresAt,
          createdAt: adminSessions.createdAt,
          username: admins.username,
          displayName: admins.displayName,
          role: admins.role,
        })
        .from(adminSessions)
        .innerJoin(admins, eq(adminSessions.adminId, admins.id))
        .where(
          and(
            isNull(adminSessions.revokedAt),
            gt(adminSessions.expiresAt, nowIso),
          ),
        )
        .orderBy(desc(adminSessions.lastActiveAt))
        .all()
        .map((s) => ({
          ...s,
          displayName: s.displayName || s.username,
          isCurrent: s.id === request.adminUser!.sessionId,
        }));
    });

    // Audit Logs (Filterable + SQL Paginated)
    protectedApp.get<{
      Querystring: {
        username?: string;
        action?: string;
        result?: string;
        q?: string;
        page?: string;
        pageSize?: string;
      };
    }>(
      '/api/admin/audit-logs',
      { preHandler: requirePermission('audit:read') },
      async (request) => {
        const { username, action, result, q } = request.query;
        const page = Math.max(1, Math.floor(Number(request.query.page) || 1));
        const pageSize = Math.min(100, Math.max(5, Math.floor(Number(request.query.pageSize) || 30)));

        const conditions = [];
        if (username) {
          conditions.push(eq(adminAuditLogs.adminUsername, username));
        }
        if (action) {
          const escaped = action.replace(/[%_\\]/g, '\\$&');
          conditions.push(like(adminAuditLogs.action, `%${escaped}%`));
        }
        if (result && result !== 'all') {
          conditions.push(eq(adminAuditLogs.result, result));
        }
        if (q && q.trim()) {
          const needle = q.trim().toLowerCase().replace(/[%_\\]/g, '\\$&');
          const pat = `%${needle}%`;
          conditions.push(
            or(
              sql`lower(${adminAuditLogs.adminUsername}) LIKE ${pat} ESCAPE '\\'`,
              sql`lower(${adminAuditLogs.action}) LIKE ${pat} ESCAPE '\\'`,
              sql`lower(coalesce(${adminAuditLogs.targetId}, '')) LIKE ${pat} ESCAPE '\\'`,
              sql`lower(coalesce(${adminAuditLogs.detail}, '')) LIKE ${pat} ESCAPE '\\'`,
              sql`lower(coalesce(${adminAuditLogs.ip}, '')) LIKE ${pat} ESCAPE '\\'`,
            ),
          );
        }

        const whereExpr = conditions.length > 0 ? and(...conditions) : undefined;
        const totalRow = (
          whereExpr
            ? db.select({ cnt: count() }).from(adminAuditLogs).where(whereExpr)
            : db.select({ cnt: count() }).from(adminAuditLogs)
        ).get();
        const total = Number(totalRow?.cnt ?? 0);

        const items = (
          whereExpr
            ? db.select().from(adminAuditLogs).where(whereExpr)
            : db.select().from(adminAuditLogs)
        )
          .orderBy(desc(adminAuditLogs.id))
          .limit(pageSize)
          .offset((page - 1) * pageSize)
          .all();

        return {
          items,
          total,
          page,
          pageSize,
        };
      },
    );
  });
}
