import crypto from 'node:crypto';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { and, eq, isNull } from 'drizzle-orm';
import {
  AdminPermissionSchema,
  canAccessCityScope,
  canAccessLineScope,
  hasPermission,
  resolveBuiltinRole,
  type AdminPermission,
  type AdminScopeType,
} from '@subway/shared';
import { db, sqlite } from '../db/index.js';
import { adminAuditLogs, adminRoles, adminSessions, admins } from '../db/schema.js';

export const SESSION_COOKIE_NAME = 'subway_session';
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;
const SESSION_TOUCH_INTERVAL_MS = 5 * 60 * 1000;

export interface AuthenticatedAdmin {
  id: number;
  sessionId: number;
  username: string;
  displayName: string;
  role: string;
  roleName: string;
  permissions: AdminPermission[];
  scopeType: AdminScopeType;
  allowedCities: string[] | null;
  allowedLines: string[] | null;
  mustChangePassword: boolean;
  passwordChangedAt: string | null;
}

declare module 'fastify' {
  interface FastifyRequest {
    adminUser?: AuthenticatedAdmin;
  }
}

export function hashPassword(password: string): string {
  const N = 16384;
  const r = 8;
  const p = 1;
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64, { N, r, p }).toString('hex');
  return `scrypt$${N}$${r}$${p}$${salt}$${derived}`;
}

export function needsPasswordRehash(storedHash: string): boolean {
  return !storedHash.startsWith('scrypt$');
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (storedHash.startsWith('scrypt$')) {
    const parts = storedHash.split('$');
    if (parts.length !== 6) return false;
    const N = Number(parts[1]);
    const r = Number(parts[2]);
    const p = Number(parts[3]);
    const salt = parts[4];
    const hexHash = parts[5];
    if (!Number.isFinite(N) || !Number.isFinite(r) || !Number.isFinite(p) || !salt || !hexHash) {
      return false;
    }
    const expectedBuf = Buffer.from(hexHash, 'hex');
    const actualBuf = crypto.scryptSync(password, salt, 64, { N, r, p });
    if (expectedBuf.length !== actualBuf.length) return false;
    return crypto.timingSafeEqual(expectedBuf, actualBuf);
  }

  // Legacy salt:hexHash format
  const [salt, hexHash] = storedHash.split(':');
  if (!salt || !hexHash) return false;
  const expectedBuf = Buffer.from(hexHash, 'hex');
  const actualBuf = crypto.scryptSync(password, salt, 64);
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export function parseStringArrayJson(raw?: string | null): string[] | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const cleaned = parsed.filter((c): c is string => typeof c === 'string' && c.length > 0);
      return cleaned.length > 0 ? cleaned : null;
    }
    return null;
  } catch {
    return null;
  }
}

export function hashSessionToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export function extractUserAgentSummary(request: FastifyRequest): string | null {
  const ua = request.headers['user-agent'];
  if (!ua || typeof ua !== 'string') return null;
  return ua.slice(0, 200);
}

export const DUMMY_PASSWORD_HASH = hashPassword('Subway#DummyTimingPad2026!');

export function resolveRoleMetadata(roleCode: string): {
  role: string;
  roleName: string;
  permissions: AdminPermission[];
} {
  const effectiveCode = roleCode === 'admin' ? 'super_admin' : roleCode;
  const dbRole = db.select().from(adminRoles).where(eq(adminRoles.code, effectiveCode)).get();
  if (dbRole) {
    let perms: AdminPermission[] = [];
    try {
      const parsed = JSON.parse(dbRole.permissionsJson);
      if (Array.isArray(parsed)) {
        perms = parsed.filter(
          (p): p is AdminPermission => AdminPermissionSchema.safeParse(p).success,
        );
      }
    } catch {
      perms = [];
    }
    return {
      role: dbRole.code,
      roleName: dbRole.name,
      permissions: perms,
    };
  }
  const builtin = resolveBuiltinRole(effectiveCode);
  if (builtin) {
    return {
      role: builtin,
      roleName: builtin,
      permissions: [],
    };
  }
  return {
    role: effectiveCode,
    roleName: effectiveCode,
    permissions: [],
  };
}

export function createAdminSession(
  adminId: number,
  request: FastifyRequest,
): { token: string; sessionId: number; expiresAt: string } {
  const token = crypto.randomBytes(32).toString('base64url');
  const tokenHash = hashSessionToken(token);
  const now = Date.now();
  const createdAt = new Date(now).toISOString();
  const expiresAt = new Date(now + SESSION_MAX_AGE_SECONDS * 1000).toISOString();

  const row = db
    .insert(adminSessions)
    .values({
      adminId,
      tokenHash,
      ip: request.ip || null,
      userAgent: extractUserAgentSummary(request),
      lastActiveAt: createdAt,
      expiresAt,
      revokedAt: null,
      createdAt,
    })
    .returning()
    .get();

  return { token, sessionId: row.id, expiresAt };
}

export function revokeSessionByToken(rawToken: string): void {
  const tokenHash = hashSessionToken(rawToken);
  const now = new Date().toISOString();
  db.update(adminSessions)
    .set({ revokedAt: now })
    .where(and(eq(adminSessions.tokenHash, tokenHash), isNull(adminSessions.revokedAt)))
    .run();
}

export function revokeSessionById(sessionId: number): void {
  const now = new Date().toISOString();
  db.update(adminSessions)
    .set({ revokedAt: now })
    .where(and(eq(adminSessions.id, sessionId), isNull(adminSessions.revokedAt)))
    .run();
}

export function revokeAllAdminSessions(adminId: number, exceptSessionId?: number): number {
  const now = new Date().toISOString();
  const whereClause =
    exceptSessionId !== undefined
      ? and(
          eq(adminSessions.adminId, adminId),
          isNull(adminSessions.revokedAt),
          // ne is imported below? Let's use raw sqlite or drizzle ne
        )
      : and(eq(adminSessions.adminId, adminId), isNull(adminSessions.revokedAt));
  void whereClause;
  if (exceptSessionId !== undefined) {
    const info = sqlite
      .prepare('UPDATE admin_sessions SET revoked_at = ? WHERE admin_id = ? AND revoked_at IS NULL AND id != ?')
      .run(now, adminId, exceptSessionId);
    return info.changes;
  }
  const info = sqlite
    .prepare('UPDATE admin_sessions SET revoked_at = ? WHERE admin_id = ? AND revoked_at IS NULL')
    .run(now, adminId);
  return info.changes;
}

export function pruneExpiredSessions(): number {
  const now = new Date().toISOString();
  const info = sqlite
    .prepare('DELETE FROM admin_sessions WHERE expires_at <= ?')
    .run(now);
  return info.changes;
}

export function parseCookies(cookieHeader?: string): Record<string, string> {
  const result: Record<string, string> = Object.create(null);
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (!key) continue;
    try {
      result[key] = decodeURIComponent(val);
    } catch {
      result[key] = val;
    }
  }
  return result;
}

function isCookieSecure(): boolean {
  if (process.env.COOKIE_SECURE === 'true') return true;
  if (process.env.COOKIE_SECURE === 'false') return false;
  return process.env.NODE_ENV === 'production';
}

export function buildSessionCookie(token: string): string {
  const secure = isCookieSecure() ? '; Secure' : '';
  return `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${SESSION_MAX_AGE_SECONDS}${secure}`;
}

export function buildClearSessionCookie(): string {
  const secure = isCookieSecure() ? '; Secure' : '';
  return `${SESSION_COOKIE_NAME}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0${secure}`;
}

export function getRawSessionToken(request: FastifyRequest): string | null {
  const cookies = parseCookies(request.headers.cookie);
  return cookies[SESSION_COOKIE_NAME] || null;
}

export function getAdminFromRequest(request: FastifyRequest): AuthenticatedAdmin | null {
  const token = getRawSessionToken(request);
  if (!token) return null;

  const tokenHash = hashSessionToken(token);
  const sessionRow = db
    .select()
    .from(adminSessions)
    .where(eq(adminSessions.tokenHash, tokenHash))
    .get();

  if (!sessionRow || sessionRow.revokedAt) return null;
  if (new Date(sessionRow.expiresAt).getTime() <= Date.now()) return null;

  const row = db.select().from(admins).where(eq(admins.id, sessionRow.adminId)).get();
  if (!row || row.disabled) return null;

  const lastActiveMs = new Date(sessionRow.lastActiveAt).getTime();
  if (Number.isNaN(lastActiveMs) || Date.now() - lastActiveMs > SESSION_TOUCH_INTERVAL_MS) {
    db.update(adminSessions)
      .set({ lastActiveAt: new Date().toISOString() })
      .where(eq(adminSessions.id, sessionRow.id))
      .run();
  }

  const roleMeta = resolveRoleMetadata(row.role);
  const rawScope = row.scopeType === 'cities' || row.scopeType === 'lines' ? row.scopeType : 'all';
  const scopeType: AdminScopeType = roleMeta.role === 'super_admin' ? 'all' : rawScope;

  return {
    id: row.id,
    sessionId: sessionRow.id,
    username: row.username,
    displayName: row.displayName || row.username,
    role: roleMeta.role,
    roleName: roleMeta.roleName,
    permissions: roleMeta.permissions,
    scopeType,
    allowedCities:
      scopeType === 'cities' ? parseStringArrayJson(row.allowedCitiesJson) : null,
    allowedLines:
      scopeType === 'lines' ? parseStringArrayJson(row.allowedLinesJson) : null,
    mustChangePassword: Boolean(row.mustChangePassword),
    passwordChangedAt: row.passwordChangedAt ?? null,
  };
}

export function writeAuditLog(
  admin: Pick<AuthenticatedAdmin, 'id' | 'username'> | { id?: number | null; username: string } | undefined,
  action: string,
  targetType?: string,
  targetId?: string,
  detail?: string,
  opts?: {
    request?: FastifyRequest;
    result?: 'success' | 'failed' | 'denied';
  },
): void {
  const actorUsername = admin?.username || 'anonymous';
  const actorId = admin?.id ?? null;
  db.insert(adminAuditLogs)
    .values({
      adminId: actorId,
      adminUsername: actorUsername,
      action,
      targetType: targetType ?? null,
      targetId: targetId ?? null,
      detail: detail ?? null,
      ip: opts?.request?.ip ?? null,
      userAgent: opts?.request ? extractUserAgentSummary(opts.request) : null,
      result: opts?.result ?? 'success',
      createdAt: new Date().toISOString(),
    })
    .run();
}

export async function requireAdmin(request: FastifyRequest, reply: FastifyReply) {
  const admin = getAdminFromRequest(request);
  if (!admin) {
    return reply.code(401).send({ error: '请先登录管理员账号' });
  }
  request.adminUser = admin;
}

export async function requirePasswordChanged(request: FastifyRequest, reply: FastifyReply) {
  if (request.adminUser?.mustChangePassword) {
    return reply.code(403).send({
      error: '首次登录或密码已被重置，请先修改密码后再继续操作',
      code: 'PASSWORD_CHANGE_REQUIRED',
    });
  }
}

export function getAllowedOrigins(): Set<string> {
  const origins: string[] = [];
  if (process.env.NODE_ENV !== 'production') {
    origins.push(
      'http://localhost:3000',
      'http://127.0.0.1:3000',
      'http://localhost:3001',
      'http://127.0.0.1:3001',
    );
  }
  const envRaw = process.env.CORS_ALLOWED_ORIGINS;
  if (envRaw) {
    for (const part of envRaw.split(',')) {
      const trimmed = part.trim();
      if (trimmed) origins.push(trimmed);
    }
  }
  return new Set(origins);
}

export async function requireCsrfOriginCheck(request: FastifyRequest, reply: FastifyReply) {
  const method = request.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') return;

  const originHeader = request.headers.origin;
  const refererHeader = request.headers.referer;
  const candidateOrigin = originHeader || (typeof refererHeader === 'string' ? refererHeader : '');
  if (!candidateOrigin) return; // Non-browser clients / same-process inject / curl without Origin or Referer

  let parsedOrigin: URL | null = null;
  try {
    parsedOrigin = new URL(candidateOrigin);
  } catch {
    parsedOrigin = null;
  }

  const normalizedOrigin = parsedOrigin ? parsedOrigin.origin : candidateOrigin;
  const allowed = getAllowedOrigins();
  if (allowed.has(normalizedOrigin)) return;

  const hostHeader = request.headers.host;
  if (
    parsedOrigin &&
    (parsedOrigin.protocol === 'http:' || parsedOrigin.protocol === 'https:') &&
    hostHeader &&
    parsedOrigin.host === hostHeader
  ) {
    return;
  }

  writeAuditLog(
    request.adminUser,
    'security.csrf_blocked',
    'http',
    request.url,
    `拦截非法跨站来源 Origin=${candidateOrigin}`,
    { request, result: 'denied' },
  );
  return reply.code(403).send({ error: '安全校验失败：不允许的跨站请求来源' });
}

export function requirePermission(permission: AdminPermission) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    const admin = request.adminUser;
    if (!admin) {
      return reply.code(401).send({ error: '请先登录管理员账号' });
    }
    if (!hasPermission(admin.permissions, permission)) {
      writeAuditLog(
        admin,
        'security.permission_denied',
        'permission',
        permission,
        `访问 ${request.method} ${request.url} 缺少权限 ${permission}`,
        { request, result: 'denied' },
      );
      return reply.code(403).send({ error: `权限不足：需要「${permission}」操作权限` });
    }
  };
}

export function assertCityAccess(
  request: FastifyRequest,
  reply: FastifyReply,
  cityCode: string,
): boolean {
  const admin = request.adminUser;
  if (!admin) {
    void reply.code(401).send({ error: '请先登录管理员账号' });
    return false;
  }
  if (!canAccessCityScope(admin, cityCode)) {
    writeAuditLog(
      admin,
      'security.scope_denied',
      'city',
      cityCode,
      `无权访问城市 ${cityCode}`,
      { request, result: 'denied' },
    );
    void reply.code(403).send({ error: `无权操作城市「${cityCode}」的数据` });
    return false;
  }
  return true;
}

export function assertLineAccess(
  request: FastifyRequest,
  reply: FastifyReply,
  cityCode: string,
  lineCode: string,
): boolean {
  const admin = request.adminUser;
  if (!admin) {
    void reply.code(401).send({ error: '请先登录管理员账号' });
    return false;
  }
  if (!canAccessLineScope(admin, cityCode, lineCode)) {
    writeAuditLog(
      admin,
      'security.scope_denied',
      'line',
      `${cityCode}/${lineCode}`,
      `无权访问线路 ${cityCode}/${lineCode}`,
      { request, result: 'denied' },
    );
    void reply.code(403).send({ error: `无权操作线路「${cityCode}/${lineCode}」的数据` });
    return false;
  }
  return true;
}
