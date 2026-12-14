<template>
  <div class="space-y-5">
    <!-- Sub-Navigation inside Security & Permissions Center -->
    <div class="fluent-card rounded-2xl p-2 flex flex-wrap items-center gap-1.5">
      <button
        v-if="canManageAdmins"
        type="button"
        class="rounded-xl px-3.5 py-1.5 text-xs cursor-pointer inline-flex items-center gap-1.5"
        :class="subTab === 'accounts' ? 'fluent-btn-primary' : 'fluent-btn border-0'"
        @click="subTab = 'accounts'"
      >
        <Users class="w-3.5 h-3.5" />
        <span>账号与作用域</span>
      </button>
      <button
        v-if="canManageAdmins || canManageRoles"
        type="button"
        class="rounded-xl px-3.5 py-1.5 text-xs cursor-pointer inline-flex items-center gap-1.5"
        :class="subTab === 'roles' ? 'fluent-btn-primary' : 'fluent-btn border-0'"
        @click="subTab = 'roles'"
      >
        <KeySquare class="w-3.5 h-3.5" />
        <span>角色权限矩阵</span>
      </button>
      <button
        v-if="canManageAdmins || canReadAudit"
        type="button"
        class="rounded-xl px-3.5 py-1.5 text-xs cursor-pointer inline-flex items-center gap-1.5"
        :class="subTab === 'sessions' ? 'fluent-btn-primary' : 'fluent-btn border-0'"
        @click="subTab = 'sessions'"
      >
        <MonitorSmartphone class="w-3.5 h-3.5" />
        <span>全站在线会话</span>
      </button>
      <button
        v-if="canReadAudit"
        type="button"
        class="rounded-xl px-3.5 py-1.5 text-xs cursor-pointer inline-flex items-center gap-1.5"
        :class="subTab === 'audit' ? 'fluent-btn-primary' : 'fluent-btn border-0'"
        @click="subTab = 'audit'"
      >
        <ScrollText class="w-3.5 h-3.5" />
        <span>安全审计日志</span>
      </button>
    </div>

    <!-- Sub-Tab 1: Accounts & Scope -->
    <template v-if="subTab === 'accounts' && canManageAdmins">
      <div v-if="errorMsg" class="p-3 rounded-xl border border-red-500/40 bg-red-500/10 text-xs text-red-500">
        {{ errorMsg }}
      </div>
      <div v-if="successMsg" class="p-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-xs">
        {{ successMsg }}
      </div>

      <!-- Create Account Form -->
      <form class="fluent-card rounded-2xl p-5 space-y-3" @submit.prevent="createUser">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <UserPlus class="w-4 h-4 text-[var(--fluent-accent)]" />
            <h3 class="text-sm font-semibold m-0">新增管理员 / 协作者账号</h3>
          </div>
          <button
            type="button"
            class="fluent-btn rounded-lg px-2.5 py-1 text-[11px] cursor-pointer inline-flex items-center gap-1"
            @click="generateStrongTempPassword"
          >
            <Wand2 class="w-3 h-3" />
            <span>生成强临时密码</span>
          </button>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
          <input
            v-model="createForm.username"
            required
            pattern="[a-zA-Z0-9_-]{3,32}"
            placeholder="用户名 (3-32位字母数字)"
            class="fluent-btn rounded-lg px-3 py-1.5 text-xs"
          />
          <input
            v-model="createForm.displayName"
            placeholder="显示名称 (如 Z4线维护员)"
            class="fluent-btn rounded-lg px-3 py-1.5 text-xs"
          />
          <div class="space-y-1">
            <div class="flex items-center gap-1">
              <input
                v-model="createForm.password"
                required
                minlength="8"
                :type="showCreatePwd ? 'text' : 'password'"
                placeholder="强密码 (至少8位含3类字符)"
                class="fluent-btn rounded-lg px-2.5 py-1.5 text-xs flex-1 min-w-0"
              />
              <button
                type="button"
                class="fluent-btn rounded-lg px-2 py-1.5 text-[11px] cursor-pointer shrink-0"
                @click="showCreatePwd = !showCreatePwd"
              >
                {{ showCreatePwd ? '隐藏' : '显示' }}
              </button>
            </div>
            <div v-if="createForm.password" class="text-[10px]" :class="createStrength.valid ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'">
              {{ createStrength.valid ? `密码强度良好 (${createStrength.score}/4)` : createStrength.reason }}
            </div>
          </div>
          <select v-model="createForm.role" class="fluent-btn rounded-lg px-3 py-1.5 text-xs">
            <option v-for="r in roles" :key="r.code" :value="r.code">
              {{ r.name }} ({{ r.code }})
            </option>
          </select>
        </div>

        <!-- Scope & Must Change Password -->
        <div v-if="createForm.role !== 'super_admin'" class="p-3 rounded-xl border border-[var(--fluent-border)] space-y-2.5 text-xs">
          <div class="flex flex-wrap items-center gap-3">
            <span class="font-medium text-[var(--fluent-text-secondary)]">数据作用域：</span>
            <label class="flex items-center gap-1 cursor-pointer">
              <input v-model="createForm.scopeType" type="radio" value="all" />
              <span>全部城市与线路</span>
            </label>
            <label class="flex items-center gap-1 cursor-pointer">
              <input v-model="createForm.scopeType" type="radio" value="cities" />
              <span>指定城市</span>
            </label>
            <label class="flex items-center gap-1 cursor-pointer">
              <input v-model="createForm.scopeType" type="radio" value="lines" />
              <span>指定具体线路</span>
            </label>
          </div>

          <div v-if="createForm.scopeType === 'cities'" class="flex flex-wrap gap-3">
            <label v-for="c in allCities" :key="c.code" class="flex items-center gap-1 cursor-pointer">
              <input v-model="createForm.allowedCities" type="checkbox" :value="c.code" />
              <span>{{ c.name }}</span>
            </label>
          </div>

          <div v-if="createForm.scopeType === 'lines'" class="space-y-2 max-h-40 overflow-y-auto">
            <div v-for="c in allCities" :key="`ln_${c.code}`" class="space-y-1">
              <div class="text-[11px] font-semibold text-[var(--fluent-text-secondary)]">{{ c.name }}</div>
              <div class="flex flex-wrap gap-2.5 pl-2">
                <label v-for="l in c.lines" :key="`${c.code}/${l.code}`" class="flex items-center gap-1 cursor-pointer">
                  <input v-model="createForm.allowedLines" type="checkbox" :value="`${c.code}/${l.code}`" />
                  <span>{{ l.name }}</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
          <label class="flex items-center gap-1.5 cursor-pointer">
            <input v-model="createForm.mustChangePassword" type="checkbox" />
            <span>首次登录强制修改为个人密码</span>
          </label>
          <button type="submit" class="fluent-btn-primary rounded-lg px-4 py-1.5 text-xs cursor-pointer shrink-0">
            创建账号
          </button>
        </div>
      </form>

      <!-- Account List -->
      <div class="fluent-card rounded-2xl p-5 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <Users class="w-4 h-4 text-[var(--fluent-accent)]" />
            <h3 class="text-sm font-semibold m-0">账号列表 ({{ filteredUsers.length }}/{{ users.length }})</h3>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <input v-model="userQuery" placeholder="搜索账号/名称..." class="fluent-btn rounded-lg px-2.5 py-1 text-xs w-40" />
            <select v-model="roleFilter" class="fluent-btn rounded-lg px-2 py-1 text-xs">
              <option value="all">全部角色</option>
              <option v-for="r in roles" :key="`flt_${r.code}`" :value="r.code">{{ r.name }}</option>
            </select>
            <button type="button" class="fluent-btn rounded-lg px-3 py-1 text-xs cursor-pointer" @click="loadUsers">
              刷新
            </button>
          </div>
        </div>

        <div class="space-y-2.5">
          <div
            v-for="u in filteredUsers"
            :key="u.id"
            class="p-3.5 rounded-xl border border-[var(--fluent-border)] space-y-2.5 text-xs"
            :class="u.disabled ? 'opacity-65' : ''"
          >
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex flex-wrap items-center gap-2">
                <span class="font-bold text-sm">{{ u.displayName }}</span>
                <span class="font-mono text-[11px] text-[var(--fluent-text-secondary)]">@{{ u.username }}</span>
                <span class="px-2 py-0.5 rounded-full text-[11px] font-medium border border-[var(--fluent-border-strong)]">
                  {{ u.roleName }}
                </span>
                <span
                  class="px-2 py-0.5 rounded-full text-[11px]"
                  :class="u.disabled ? 'bg-red-500/20 text-red-500' : 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300'"
                >
                  {{ u.disabled ? '已停用' : '启用中' }}
                </span>
                <span
                  v-if="isUserLocked(u)"
                  class="px-2 py-0.5 rounded-full text-[11px] bg-amber-500/20 text-amber-700 dark:text-amber-300"
                >
                  已锁定 (输错{{ u.failedLoginCount }}次)
                </span>
                <span
                  v-if="u.mustChangePassword"
                  class="px-2 py-0.5 rounded-full text-[11px] bg-blue-500/15 text-[var(--fluent-accent)]"
                >
                  待改密
                </span>
                <span v-if="u.id === currentUserId" class="text-[11px] text-[var(--fluent-accent)] font-medium">
                  （当前登录）
                </span>
              </div>

              <div class="flex flex-wrap items-center gap-1.5">
                <button
                  v-if="isUserLocked(u)"
                  type="button"
                  class="fluent-btn rounded-md px-2.5 py-1 text-[11px] text-amber-600 dark:text-amber-300 cursor-pointer"
                  @click="unlockUser(u)"
                >
                  解除锁定
                </button>
                <button
                  type="button"
                  class="fluent-btn rounded-md px-2.5 py-1 text-[11px] cursor-pointer"
                  @click="startEdit(u)"
                >
                  编辑/重置密码
                </button>
                <button
                  v-if="u.activeSessionCount > 0"
                  type="button"
                  class="fluent-btn rounded-md px-2.5 py-1 text-[11px] cursor-pointer"
                  @click="revokeUserSessions(u)"
                >
                  踢下线 ({{ u.activeSessionCount }})
                </button>
                <button
                  v-if="u.id !== currentUserId"
                  type="button"
                  class="fluent-btn rounded-md px-2.5 py-1 text-[11px] cursor-pointer"
                  @click="toggleDisabled(u)"
                >
                  {{ u.disabled ? '启用' : '停用' }}
                </button>
                <button
                  v-if="u.id !== currentUserId"
                  type="button"
                  class="fluent-btn rounded-md px-2.5 py-1 text-[11px] text-red-500 cursor-pointer"
                  @click="deleteUser(u)"
                >
                  删除
                </button>
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-4 text-[11px] text-[var(--fluent-text-secondary)]">
              <span>作用域：{{ formatUserScope(u) }}</span>
              <span>活跃会话：{{ u.activeSessionCount }}</span>
              <span>最后登录：{{ u.lastLoginAt ? u.lastLoginAt.slice(0, 16).replace('T', ' ') : '从未登录' }}</span>
            </div>

            <!-- Inline Edit Form -->
            <div v-if="editingId === u.id" class="pt-2.5 border-t border-[var(--fluent-border)] space-y-2.5">
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input v-model="editForm.displayName" placeholder="显示名称" class="fluent-btn rounded-lg px-2.5 py-1.5 text-xs" />
                <select
                  v-model="editForm.role"
                  :disabled="u.id === currentUserId"
                  class="fluent-btn rounded-lg px-2.5 py-1.5 text-xs"
                >
                  <option v-for="r in roles" :key="`ed_${r.code}`" :value="r.code">
                    {{ r.name }} ({{ r.code }})
                  </option>
                </select>
                <input
                  v-model="editForm.newPassword"
                  type="text"
                  placeholder="重置强密码 (留空不修改)"
                  class="fluent-btn rounded-lg px-2.5 py-1.5 text-xs"
                />
              </div>

              <div v-if="editForm.role !== 'super_admin'" class="p-2.5 rounded-lg border border-[var(--fluent-border)] space-y-2">
                <div class="flex flex-wrap items-center gap-3">
                  <span class="text-[var(--fluent-text-secondary)]">作用域：</span>
                  <label class="flex items-center gap-1 cursor-pointer">
                    <input v-model="editForm.scopeType" type="radio" value="all" />
                    <span>全部</span>
                  </label>
                  <label class="flex items-center gap-1 cursor-pointer">
                    <input v-model="editForm.scopeType" type="radio" value="cities" />
                    <span>指定城市</span>
                  </label>
                  <label class="flex items-center gap-1 cursor-pointer">
                    <input v-model="editForm.scopeType" type="radio" value="lines" />
                    <span>指定线路</span>
                  </label>
                </div>

                <div v-if="editForm.scopeType === 'cities'" class="flex flex-wrap gap-3">
                  <label v-for="c in allCities" :key="`edc_${c.code}`" class="flex items-center gap-1 cursor-pointer">
                    <input v-model="editForm.allowedCities" type="checkbox" :value="c.code" />
                    <span>{{ c.name }}</span>
                  </label>
                </div>

                <div v-if="editForm.scopeType === 'lines'" class="space-y-1.5 max-h-36 overflow-y-auto">
                  <div v-for="c in allCities" :key="`edl_${c.code}`" class="space-y-1">
                    <div class="text-[11px] font-semibold text-[var(--fluent-text-secondary)]">{{ c.name }}</div>
                    <div class="flex flex-wrap gap-2.5 pl-2">
                      <label v-for="l in c.lines" :key="`edl_${c.code}/${l.code}`" class="flex items-center gap-1 cursor-pointer">
                        <input v-model="editForm.allowedLines" type="checkbox" :value="`${c.code}/${l.code}`" />
                        <span>{{ l.name }}</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <div class="flex flex-wrap items-center justify-between gap-2">
                <label class="flex items-center gap-1.5 cursor-pointer">
                  <input v-model="editForm.mustChangePassword" type="checkbox" />
                  <span>要求下次登录强制改密</span>
                </label>
                <div class="flex gap-2">
                  <button type="button" class="fluent-btn rounded-lg px-3 py-1 text-xs cursor-pointer" @click="editingId = null">
                    取消
                  </button>
                  <button type="button" class="fluent-btn-primary rounded-lg px-3 py-1 text-xs cursor-pointer" @click="saveUserEdit(u.id)">
                    保存修改
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- Sub-Tab 2: Roles Matrix -->
    <AdminRolesPanel
      v-else-if="subTab === 'roles'"
      :roles="roles"
      :permissions="permissions"
      @refresh-roles="loadRoles"
    />

    <!-- Sub-Tab 3: Global Active Sessions -->
    <AdminSessionsPanel
      v-else-if="subTab === 'sessions'"
      :permissions="permissions"
    />

    <!-- Sub-Tab 4: Audit Logs -->
    <AdminAuditPanel v-else-if="subTab === 'audit' && canReadAudit" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import {
  KeySquare,
  MonitorSmartphone,
  ScrollText,
  UserPlus,
  Users,
  Wand2,
} from 'lucide-vue-next';
import {
  validatePasswordStrength,
  type AdminPermission,
  type AdminScopeType,
  type CityWithLines,
} from '@subway/shared';
import AdminRolesPanel, { type RoleCatalogItem } from './AdminRolesPanel.vue';
import AdminSessionsPanel from './AdminSessionsPanel.vue';
import AdminAuditPanel from './AdminAuditPanel.vue';

interface AdminAccountRow {
  id: number;
  username: string;
  displayName: string;
  role: string;
  roleName: string;
  permissions: AdminPermission[];
  scopeType: AdminScopeType;
  allowedCities: string[] | null;
  allowedLines: string[] | null;
  disabled: boolean;
  mustChangePassword: boolean;
  failedLoginCount: number;
  lockedUntil: string | null;
  lastLoginAt: string | null;
  activeSessionCount: number;
  createdAt: string;
}

const props = defineProps<{
  currentUserId: number;
  permissions: AdminPermission[];
}>();

const canManageAdmins = computed(() => props.permissions.includes('admins:manage'));
const canManageRoles = computed(() => props.permissions.includes('roles:manage'));
const canReadAudit = computed(() => props.permissions.includes('audit:read'));

const subTab = ref<'accounts' | 'roles' | 'sessions' | 'audit'>(
  canManageAdmins.value ? 'accounts' : canManageRoles.value ? 'roles' : 'audit',
);

const users = ref<AdminAccountRow[]>([]);
const roles = ref<RoleCatalogItem[]>([]);
const allCities = ref<CityWithLines[]>([]);
const userQuery = ref('');
const roleFilter = ref('all');
const showCreatePwd = ref(false);
const errorMsg = ref<string | null>(null);
const successMsg = ref<string | null>(null);

const createForm = reactive({
  username: '',
  displayName: '',
  password: '',
  role: 'editor',
  scopeType: 'all' as AdminScopeType,
  allowedCities: [] as string[],
  allowedLines: [] as string[],
  mustChangePassword: true,
});

const createStrength = computed(() =>
  validatePasswordStrength(createForm.password, createForm.username),
);

const editingId = ref<number | null>(null);
const editForm = reactive({
  displayName: '',
  role: 'editor',
  scopeType: 'all' as AdminScopeType,
  allowedCities: [] as string[],
  allowedLines: [] as string[],
  newPassword: '',
  mustChangePassword: false,
});

const filteredUsers = computed(() => {
  const q = userQuery.value.trim().toLowerCase();
  return users.value.filter((u) => {
    if (roleFilter.value !== 'all' && u.role !== roleFilter.value) return false;
    if (q) {
      const hay = `${u.username} ${u.displayName} ${u.roleName}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
});

function isUserLocked(u: AdminAccountRow): boolean {
  if (!u.lockedUntil) return false;
  return new Date(u.lockedUntil).getTime() > Date.now();
}

function cityName(code: string): string {
  return allCities.value.find((c) => c.code === code)?.name ?? code;
}

function formatUserScope(u: AdminAccountRow): string {
  if (u.role === 'super_admin' || u.scopeType === 'all') return '全部城市与线路';
  if (u.scopeType === 'cities') {
    return u.allowedCities?.length ? `城市：${u.allowedCities.map(cityName).join('、')}` : '未分配城市';
  }
  if (u.scopeType === 'lines') {
    return u.allowedLines?.length ? `指定 ${u.allowedLines.length} 条线路` : '未分配线路';
  }
  return '全部';
}

function generateStrongTempPassword() {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const syms = '!@#$%^&*';
  const all = upper + lower + digits + syms;
  const arr = new Uint32Array(12);
  crypto.getRandomValues(arr);
  const chars = [
    upper[arr[0] % upper.length],
    lower[arr[1] % lower.length],
    digits[arr[2] % digits.length],
    syms[arr[3] % syms.length],
    ...Array.from(arr.slice(4), (v) => all[v % all.length]),
  ];
  createForm.password = chars.join('');
  showCreatePwd.value = true;
}

async function loadCities() {
  const res = await fetch('/api/admin/cities');
  if (res.ok) {
    allCities.value = (await res.json()) as CityWithLines[];
  }
}

async function loadRoles() {
  if (!canManageAdmins.value && !canManageRoles.value) return;
  const res = await fetch('/api/admin/roles');
  if (res.ok) {
    roles.value = (await res.json()) as RoleCatalogItem[];
  }
}

async function loadUsers() {
  if (!canManageAdmins.value) return;
  const res = await fetch('/api/admin/users');
  if (res.ok) {
    users.value = (await res.json()) as AdminAccountRow[];
  }
}

async function createUser() {
  errorMsg.value = null;
  successMsg.value = null;
  const res = await fetch('/api/admin/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: createForm.username.trim(),
      displayName: createForm.displayName.trim() || undefined,
      password: createForm.password,
      role: createForm.role,
      scopeType: createForm.role === 'super_admin' ? 'all' : createForm.scopeType,
      allowedCities: createForm.scopeType === 'cities' ? createForm.allowedCities : null,
      allowedLines: createForm.scopeType === 'lines' ? createForm.allowedLines : null,
      mustChangePassword: createForm.mustChangePassword,
    }),
  });
  const body = await res.json();
  if (!res.ok) {
    errorMsg.value = body.error || '创建账号失败';
    return;
  }
  const createdPwd = createForm.password;
  createForm.username = '';
  createForm.displayName = '';
  createForm.password = '';
  createForm.allowedCities = [];
  createForm.allowedLines = [];
  successMsg.value = `已创建账号 @${body.username}${createForm.mustChangePassword ? '（首次登录需修改密码）' : ''}，初始密码：${createdPwd}`;
  await Promise.all([loadUsers(), loadRoles()]);
}

function startEdit(u: AdminAccountRow) {
  editingId.value = u.id;
  editForm.displayName = u.displayName;
  editForm.role = u.role;
  editForm.scopeType = u.scopeType;
  editForm.allowedCities = u.allowedCities ? [...u.allowedCities] : [];
  editForm.allowedLines = u.allowedLines ? [...u.allowedLines] : [];
  editForm.newPassword = '';
  editForm.mustChangePassword = u.mustChangePassword;
}

async function saveUserEdit(id: number) {
  errorMsg.value = null;
  successMsg.value = null;
  const hasNewPwd = Boolean(editForm.newPassword.trim());
  const res = await fetch(`/api/admin/users/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      displayName: editForm.displayName,
      role: editForm.role,
      scopeType: editForm.role === 'super_admin' ? 'all' : editForm.scopeType,
      allowedCities: editForm.scopeType === 'cities' ? editForm.allowedCities : null,
      allowedLines: editForm.scopeType === 'lines' ? editForm.allowedLines : null,
      newPassword: hasNewPwd ? editForm.newPassword.trim() : undefined,
      mustChangePassword: hasNewPwd ? true : editForm.mustChangePassword,
    }),
  });
  const body = await res.json();
  if (!res.ok) {
    errorMsg.value = body.error || '更新账号失败';
    return;
  }
  editingId.value = null;
  successMsg.value = `已更新账号 @${body.username} 的权限配置`;
  await Promise.all([loadUsers(), loadRoles()]);
}

async function unlockUser(u: AdminAccountRow) {
  errorMsg.value = null;
  const res = await fetch(`/api/admin/users/${u.id}/unlock`, { method: 'POST' });
  if (res.ok) {
    successMsg.value = `已解除 @${u.username} 的登录锁定`;
    await loadUsers();
  }
}

async function revokeUserSessions(u: AdminAccountRow) {
  errorMsg.value = null;
  const res = await fetch(`/api/admin/users/${u.id}/revoke-sessions`, { method: 'POST' });
  const body = await res.json();
  if (res.ok) {
    successMsg.value = `已下线 @${u.username} 的 ${body.revokedCount} 个会话`;
    await loadUsers();
  }
}

async function toggleDisabled(u: AdminAccountRow) {
  errorMsg.value = null;
  const res = await fetch(`/api/admin/users/${u.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ disabled: !u.disabled }),
  });
  const body = await res.json();
  if (!res.ok) {
    errorMsg.value = body.error || '操作失败';
    return;
  }
  await loadUsers();
}

async function deleteUser(u: AdminAccountRow) {
  if (!confirm(`确定删除管理员账号「${u.displayName} (@${u.username})」吗？`)) return;
  errorMsg.value = null;
  const res = await fetch(`/api/admin/users/${u.id}`, { method: 'DELETE' });
  const body = await res.json();
  if (!res.ok) {
    errorMsg.value = body.error || '删除账号失败';
    return;
  }
  await Promise.all([loadUsers(), loadRoles()]);
}

onMounted(async () => {
  await Promise.all([loadCities(), loadRoles(), loadUsers()]);
});
</script>
