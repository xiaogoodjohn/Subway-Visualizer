import { z } from 'zod';

export const AdminRoleSchema = z.enum([
  'super_admin',
  'city_admin',
  'editor',
  'reviewer',
  'auditor',
]);
export type AdminRole = z.infer<typeof AdminRoleSchema>;

export const RoleCodeSchema = z
  .string()
  .min(2)
  .max(40)
  .regex(/^[a-z0-9_-]+$/);

export const AdminPermissionSchema = z.enum([
  'cities:read',
  'cities:write',
  'cities:delete',
  'lines:write',
  'lines:delete',
  'tracks:edit',
  'tracks:rollback',
  'submissions:read',
  'submissions:review',
  'admins:manage',
  'roles:manage',
  'audit:read',
]);
export type AdminPermission = z.infer<typeof AdminPermissionSchema>;

export const ALL_ADMIN_PERMISSIONS: AdminPermission[] = [
  'cities:read',
  'cities:write',
  'cities:delete',
  'lines:write',
  'lines:delete',
  'tracks:edit',
  'tracks:rollback',
  'submissions:read',
  'submissions:review',
  'admins:manage',
  'roles:manage',
  'audit:read',
];

export interface AdminPermissionMeta {
  code: AdminPermission;
  label: string;
  description: string;
}

export const ADMIN_PERMISSION_META: Record<AdminPermission, AdminPermissionMeta> = {
  'cities:read': {
    code: 'cities:read',
    label: '查看城市与线路',
    description: '读取授权范围内的城市、线路及草稿数据',
  },
  'cities:write': {
    code: 'cities:write',
    label: '新增/修改城市',
    description: '创建城市与修改城市名称、Logo 和排序',
  },
  'cities:delete': {
    code: 'cities:delete',
    label: '删除城市',
    description: '删除城市及其下全部线路数据（高危）',
  },
  'lines:write': {
    code: 'lines:write',
    label: '新增/维护线路元信息',
    description: '创建线路、改名/颜色/底图、切换发布与下线',
  },
  'lines:delete': {
    code: 'lines:delete',
    label: '删除线路',
    description: '永久删除授权范围内的线路（高危）',
  },
  'tracks:edit': {
    code: 'tracks:edit',
    label: '编辑配线与里程碑',
    description: '使用可视化配线编辑器保存拓扑、画笔染色、增删里程碑',
  },
  'tracks:rollback': {
    code: 'tracks:rollback',
    label: '版本快照回滚',
    description: '查看历史版本快照并执行线路版本回滚',
  },
  'submissions:read': {
    code: 'submissions:read',
    label: '查看投稿队列',
    description: '查看授权范围内网友提交的施工进度详情与联系方式',
  },
  'submissions:review': {
    code: 'submissions:review',
    label: '审核采纳/驳回投稿',
    description: '一键采纳并同步更新线路图或驳回社区投稿',
  },
  'admins:manage': {
    code: 'admins:manage',
    label: '管理账号与会话',
    description: '增删改后台账号、重置密码、解锁锁定账号与踢出在线设备',
  },
  'roles:manage': {
    code: 'roles:manage',
    label: '管理角色权限矩阵',
    description: '新建、修改和删除自定义角色及其权限配置',
  },
  'audit:read': {
    code: 'audit:read',
    label: '查看安全审计与会话',
    description: '检索后台操作审计日志、登录失败/越权记录与在线设备',
  },
};

export interface PermissionGroup {
  id: string;
  title: string;
  permissions: AdminPermission[];
}

export const PERMISSION_GROUPS: PermissionGroup[] = [
  {
    id: 'cities',
    title: '城市与目录',
    permissions: ['cities:read', 'cities:write', 'cities:delete'],
  },
  {
    id: 'lines-tracks',
    title: '线路与配线图',
    permissions: ['lines:write', 'lines:delete', 'tracks:edit', 'tracks:rollback'],
  },
  {
    id: 'submissions',
    title: '社区协作投稿',
    permissions: ['submissions:read', 'submissions:review'],
  },
  {
    id: 'security',
    title: '安全与系统管理',
    permissions: ['admins:manage', 'roles:manage', 'audit:read'],
  },
];

export interface AdminRoleMeta {
  role: AdminRole;
  label: string;
  description: string;
  permissions: AdminPermission[];
}

export const ADMIN_ROLE_META: Record<AdminRole, AdminRoleMeta> = {
  super_admin: {
    role: 'super_admin',
    label: '超级管理员',
    description: '拥有全局城市、线路、配线编辑、投稿审核、账号角色管理与安全审计全部权限',
    permissions: [...ALL_ADMIN_PERMISSIONS],
  },
  city_admin: {
    role: 'city_admin',
    label: '城市负责人',
    description: '全权维护授权城市下的线路、配线编辑、版本回滚与投稿审核，不可删除城市或管理全局账号',
    permissions: [
      'cities:read',
      'lines:write',
      'lines:delete',
      'tracks:edit',
      'tracks:rollback',
      'submissions:read',
      'submissions:review',
    ],
  },
  editor: {
    role: 'editor',
    label: '线路编辑员',
    description: '可维护授权城市/线路的元信息、配线图、里程碑、版本回滚与投稿审核',
    permissions: [
      'cities:read',
      'lines:write',
      'tracks:edit',
      'tracks:rollback',
      'submissions:read',
      'submissions:review',
    ],
  },
  reviewer: {
    role: 'reviewer',
    label: '投稿审核员',
    description: '仅可查看并审核授权范围内的用户进度投稿',
    permissions: ['cities:read', 'submissions:read', 'submissions:review'],
  },
  auditor: {
    role: 'auditor',
    label: '只读审计员',
    description: '仅可只读查看线路、投稿记录与安全审计日志，无任何修改权限',
    permissions: ['cities:read', 'submissions:read', 'audit:read'],
  },
};

export const BUILTIN_ROLES = Object.values(ADMIN_ROLE_META);

export function resolveBuiltinRole(raw?: string | null): AdminRole | null {
  if (!raw) return null;
  if (raw === 'admin' || raw === 'super_admin') return 'super_admin';
  if (raw === 'city_admin') return 'city_admin';
  if (raw === 'editor') return 'editor';
  if (raw === 'reviewer') return 'reviewer';
  if (raw === 'auditor') return 'auditor';
  return null;
}

export function normalizeAdminRole(raw?: string | null): AdminRole {
  return resolveBuiltinRole(raw) ?? 'reviewer';
}

export function getRolePermissions(role?: string | null): AdminPermission[] {
  const resolved = resolveBuiltinRole(role);
  if (!resolved) return [];
  return [...ADMIN_ROLE_META[resolved].permissions];
}

export function hasPermission(
  roleOrPermissions: string | AdminPermission[] | null | undefined,
  permission: AdminPermission,
): boolean {
  if (Array.isArray(roleOrPermissions)) {
    return roleOrPermissions.includes(permission);
  }
  return getRolePermissions(roleOrPermissions).includes(permission);
}

export const AdminScopeTypeSchema = z.enum(['all', 'cities', 'lines']);
export type AdminScopeType = z.infer<typeof AdminScopeTypeSchema>;

export interface AdminAccessScope {
  role: string;
  scopeType: AdminScopeType;
  allowedCities: string[] | null;
  allowedLines: string[] | null;
}

export function canAccessCity(
  role: string | null | undefined,
  allowedCities: string[] | null | undefined,
  cityCode: string,
): boolean {
  if (role === 'admin' || role === 'super_admin') {
    return true;
  }
  if (allowedCities === null || allowedCities === undefined) {
    return true;
  }
  if (allowedCities.length === 0) {
    return false;
  }
  if (allowedCities.includes('*')) {
    return true;
  }
  return allowedCities.includes(cityCode);
}

export function canAccessCityScope(scope: AdminAccessScope, cityCode: string): boolean {
  if (scope.role === 'super_admin' || scope.role === 'admin') return true;
  if (scope.scopeType === 'all') return true;
  if (scope.scopeType === 'cities') {
    if (!scope.allowedCities || scope.allowedCities.length === 0) return false;
    return scope.allowedCities.includes(cityCode);
  }
  if (scope.scopeType === 'lines') {
    if (!scope.allowedLines || scope.allowedLines.length === 0) return false;
    return scope.allowedLines.some((entry) => entry.startsWith(`${cityCode}/`));
  }
  return false;
}

export function canAccessLineScope(
  scope: AdminAccessScope,
  cityCode: string,
  lineCode: string,
): boolean {
  if (scope.role === 'super_admin' || scope.role === 'admin') return true;
  if (scope.scopeType === 'all') return true;
  if (scope.scopeType === 'cities') {
    if (!scope.allowedCities || scope.allowedCities.length === 0) return false;
    return scope.allowedCities.includes(cityCode);
  }
  if (scope.scopeType === 'lines') {
    if (!scope.allowedLines || scope.allowedLines.length === 0) return false;
    return scope.allowedLines.includes(`${cityCode}/${lineCode}`);
  }
  return false;
}

const COMMON_WEAK_PASSWORDS = new Set([
  'admin123',
  'admin1234',
  'password',
  'password123',
  '12345678',
  '123456789',
  '11111111',
  '00000000',
  'qwerty123',
  'abc12345',
]);

export interface PasswordValidationResult {
  valid: boolean;
  reason?: string;
  score: number; // 0..4
}

export function validatePasswordStrength(
  password: string,
  username?: string,
): PasswordValidationResult {
  if (!password || password.length < 8) {
    return { valid: false, reason: '密码长度至少需要 8 位', score: 0 };
  }
  if (password.length > 100) {
    return { valid: false, reason: '密码长度不能超过 100 位', score: 0 };
  }
  const lower = password.toLowerCase();
  if (COMMON_WEAK_PASSWORDS.has(lower)) {
    return { valid: false, reason: '禁止使用常见弱密码', score: 1 };
  }
  if (username && username.trim().length >= 3 && lower.includes(username.trim().toLowerCase())) {
    return { valid: false, reason: '密码不能包含用户名', score: 1 };
  }

  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasDigit = /[0-9]/.test(password);
  const hasSymbol = /[^a-zA-Z0-9\s]/.test(password);
  const classes = [hasLower, hasUpper, hasDigit, hasSymbol].filter(Boolean).length;

  let score = classes;
  if (password.length >= 12 && classes >= 2) score = Math.max(score, 3);
  if (password.length >= 14 && classes >= 3) score = 4;
  score = Math.min(4, score);

  const passes = (password.length >= 8 && classes >= 3) || (password.length >= 12 && classes >= 2);
  if (!passes) {
    return {
      valid: false,
      reason: '密码需包含大小写字母、数字、特殊字符中的至少 3 类（或不少于 12 位且含 2 类）',
      score,
    };
  }
  return { valid: true, score };
}
