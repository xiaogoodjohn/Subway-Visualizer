<template>
  <div class="min-h-screen canvas-grid-bg p-4 sm:p-6">
    <div class="max-w-7xl mx-auto space-y-5">
      <!-- Top Admin Header -->
      <header class="fluent-card rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <router-link to="/map" class="fluent-btn rounded-lg px-3 py-1.5 text-xs sm:text-sm no-underline inline-flex items-center gap-1">
            <ArrowLeft class="w-3.5 h-3.5" />
            <span>返回线路图</span>
          </router-link>
          <router-link to="/" class="fluent-btn rounded-lg px-3 py-1.5 text-xs sm:text-sm no-underline">
            首页
          </router-link>
          <h1 class="text-base sm:text-lg font-bold m-0 ml-1">线路维护与安全权限工作台</h1>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <div v-if="adminUser" class="hidden sm:flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg border border-[var(--fluent-border)]">
            <Shield class="w-3.5 h-3.5 text-[var(--fluent-accent)]" />
            <span class="font-medium">{{ adminUser.displayName }}</span>
            <span class="px-1.5 py-0.2 rounded bg-[var(--fluent-surface-hover)] text-[11px] text-[var(--fluent-text-secondary)]">
              {{ adminUser.roleName }}
            </span>
            <span class="text-[11px] text-[var(--fluent-text-secondary)]">
              · {{ scopeBadgeText }}
            </span>
          </div>

          <button
            v-if="adminUser && !adminUser.mustChangePassword"
            type="button"
            class="fluent-btn rounded-lg px-2.5 py-1.5 text-xs cursor-pointer inline-flex items-center gap-1"
            @click="openSecurityModal"
          >
            <KeyRound class="w-3.5 h-3.5" />
            <span>账号安全 & 设备</span>
          </button>

          <button
            type="button"
            class="fluent-btn rounded-lg px-3 py-1.5 text-xs sm:text-sm cursor-pointer inline-flex items-center gap-1.5"
            @click="store.cycleTheme()"
          >
            <Moon v-if="store.theme === 'dark'" class="w-3.5 h-3.5" />
            <Contrast v-else-if="store.theme === 'high-contrast'" class="w-3.5 h-3.5" />
            <Sun v-else class="w-3.5 h-3.5" />
            <span>{{ themeLabel }}</span>
          </button>

          <button
            v-if="adminUser"
            type="button"
            class="fluent-btn rounded-lg px-3 py-1.5 text-xs sm:text-sm cursor-pointer inline-flex items-center gap-1"
            @click="logout"
          >
            <LogOut class="w-3.5 h-3.5" />
            <span>退出</span>
          </button>
        </div>
      </header>

      <!-- Checking session -->
      <div v-if="checkingAuth" class="fluent-card rounded-2xl p-10 text-center text-sm text-[var(--fluent-text-secondary)]">
        正在校验管理员会话状态...
      </div>

      <!-- Login Gate -->
      <div v-else-if="!adminUser" class="max-w-md mx-auto pt-8">
        <form class="fluent-card rounded-2xl p-6 sm:p-8 space-y-4" @submit.prevent="login">
          <div>
            <h2 class="text-lg font-bold m-0">管理员登录</h2>
            <p class="text-xs text-[var(--fluent-text-secondary)] mt-1 mb-0">
              连续输错密码 5 次将自动锁定 15 分钟；登录后按角色权限与城市/线路范围进入工作台。
            </p>
          </div>

          <div v-if="loginError" class="p-3 rounded-lg border border-red-500/40 bg-red-500/10 text-xs text-red-500">
            {{ loginError }}
          </div>

          <label class="block space-y-1">
            <span class="text-xs font-medium text-[var(--fluent-text-secondary)]">用户名</span>
            <input id="admin-username" name="username" autocomplete="username" v-model="loginForm.username" required class="w-full fluent-btn rounded-lg px-3 py-2 text-sm" />
          </label>
          <label class="block space-y-1">
            <span class="text-xs font-medium text-[var(--fluent-text-secondary)]">密码</span>
            <input id="admin-password" name="password" autocomplete="current-password" v-model="loginForm.password" type="password" required class="w-full fluent-btn rounded-lg px-3 py-2 text-sm" />
          </label>

          <button type="submit" class="w-full fluent-btn-primary rounded-lg py-2.5 text-sm cursor-pointer">
            登录后台
          </button>

          <div class="text-[11px] text-[var(--fluent-text-secondary)] text-center">
            本地默认超级管理员：<code>admin</code> / <code>admin123</code>（建议登录后立即在「账号安全」中改密）
          </div>
        </form>
      </div>

      <!-- Forced Password Change Gate -->
      <div v-else-if="adminUser.mustChangePassword" class="max-w-md mx-auto pt-8">
        <form class="fluent-card rounded-2xl p-6 sm:p-8 space-y-4 border-2 border-[var(--fluent-accent)]" @submit.prevent="submitChangePassword">
          <div class="flex items-center gap-2 text-[var(--fluent-accent)]">
            <ShieldAlert class="w-5 h-5" />
            <h2 class="text-base font-bold m-0">需要修改密码才能继续</h2>
          </div>
          <p class="text-xs text-[var(--fluent-text-secondary)] m-0 leading-relaxed">
            您的账号是首次登录或刚被管理员重置密码，请先设置一个符合安全策略的个人强密码。
          </p>

          <div v-if="pwdMsg" class="p-2.5 rounded-lg text-xs border" :class="pwdErr ? 'border-red-500/40 bg-red-500/10 text-red-500' : 'border-emerald-500/40 bg-emerald-500/10'">
            {{ pwdMsg }}
          </div>

          <input
            v-model="pwdForm.currentPassword"
            type="password"
            required
            placeholder="当前临时密码"
            class="w-full fluent-btn rounded-lg px-3 py-2 text-xs"
          />
          <div class="space-y-1">
            <input
              v-model="pwdForm.newPassword"
              type="password"
              required
              placeholder="新密码（至少8位，含大小写/数字/符号中3类）"
              class="w-full fluent-btn rounded-lg px-3 py-2 text-xs"
            />
            <div v-if="pwdForm.newPassword" class="text-[11px]" :class="pwdStrength.valid ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'">
              {{ pwdStrength.valid ? `密码强度良好 (${pwdStrength.score}/4)` : pwdStrength.reason }}
            </div>
          </div>

          <button type="submit" :disabled="!pwdStrength.valid" class="w-full fluent-btn-primary rounded-lg py-2.5 text-xs cursor-pointer disabled:opacity-50">
            确认更新密码并进入后台
          </button>
        </form>
      </div>

      <!-- Authenticated Workspace -->
      <template v-else>
        <nav class="flex flex-wrap items-center gap-2">
          <button
            v-if="canShowCitiesTab"
            type="button"
            class="rounded-xl px-4 py-2 text-xs sm:text-sm cursor-pointer"
            :class="activeTab === 'cities' ? 'fluent-btn-primary' : 'fluent-btn'"
            @click="activeTab = 'cities'"
          >
            城市与线路管理
          </button>
          <button
            v-if="canShowEditorTab"
            type="button"
            class="rounded-xl px-4 py-2 text-xs sm:text-sm cursor-pointer"
            :class="activeTab === 'editor' ? 'fluent-btn-primary' : 'fluent-btn'"
            @click="activeTab = 'editor'"
          >
            可视化配线编辑器
          </button>
          <button
            v-if="canShowSubmissionsTab"
            type="button"
            class="rounded-xl px-4 py-2 text-xs sm:text-sm cursor-pointer flex items-center gap-1.5"
            :class="activeTab === 'submissions' ? 'fluent-btn-primary' : 'fluent-btn'"
            @click="activeTab = 'submissions'"
          >
            <span>投稿审核队列</span>
            <span
              v-if="pendingCount > 0"
              class="px-1.5 py-0.2 rounded-full text-[11px] bg-amber-500 text-white"
            >
              {{ pendingCount }}
            </span>
          </button>
          <button
            v-if="canShowUsersTab"
            type="button"
            class="rounded-xl px-4 py-2 text-xs sm:text-sm cursor-pointer inline-flex items-center gap-1.5"
            :class="activeTab === 'users' ? 'fluent-btn-primary' : 'fluent-btn'"
            @click="activeTab = 'users'"
          >
            <Users class="w-3.5 h-3.5" />
            <span>安全与权限中心</span>
          </button>
        </nav>

        <AdminCitiesLinesTab
          v-if="activeTab === 'cities' && canShowCitiesTab"
          :permissions="adminUser.permissions"
          @open-editor="openEditorForLine"
          @refresh-public="store.fetchCities()"
        />
        <AdminTrackEditorTab
          v-else-if="activeTab === 'editor' && canShowEditorTab"
          :initial-city="editorTarget.city"
          :initial-line="editorTarget.line"
          :permissions="adminUser.permissions"
          @refresh-public="store.fetchCities()"
        />
        <AdminSubmissionsTab
          v-else-if="activeTab === 'submissions' && canShowSubmissionsTab"
          :permissions="adminUser.permissions"
          @pending-count="(n) => (pendingCount = n)"
          @refresh-public="store.fetchCities()"
        />
        <AdminUsersTab
          v-else-if="activeTab === 'users' && canShowUsersTab"
          :current-user-id="adminUser.id"
          :permissions="adminUser.permissions"
        />
      </template>
    </div>

    <!-- Self-service Account Security & Devices Modal -->
    <div
      v-if="securityModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      @click.self="securityModalOpen = false"
    >
      <div
        class="fluent-card rounded-2xl w-full max-w-lg p-5 space-y-5 max-h-[85vh] overflow-y-auto"
        style="background-color: var(--fluent-surface-solid); backdrop-filter: none; -webkit-backdrop-filter: none;"
      >
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-bold m-0">账号安全与登录设备管理</h3>
          <button type="button" class="fluent-btn rounded px-2 py-1 text-xs cursor-pointer" @click="securityModalOpen = false">
            关闭
          </button>
        </div>

        <!-- Change Password -->
        <form class="space-y-2.5 p-3.5 rounded-xl border border-[var(--fluent-border)]" @submit.prevent="submitChangePassword">
          <div class="text-xs font-semibold">修改登录密码（修改后将自动踢出其他设备）</div>
          <div v-if="pwdMsg" class="p-2 rounded-lg text-xs border" :class="pwdErr ? 'border-red-500/40 bg-red-500/10 text-red-500' : 'border-emerald-500/40 bg-emerald-500/10'">
            {{ pwdMsg }}
          </div>
          <input
            v-model="pwdForm.currentPassword"
            type="password"
            required
            placeholder="当前密码"
            class="w-full fluent-btn rounded-lg px-3 py-1.5 text-xs"
          />
          <input
            v-model="pwdForm.newPassword"
            type="password"
            required
            placeholder="新密码（至少8位，含大小写/数字/符号中3类）"
            class="w-full fluent-btn rounded-lg px-3 py-1.5 text-xs"
          />
          <div v-if="pwdForm.newPassword" class="text-[11px]" :class="pwdStrength.valid ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'">
            {{ pwdStrength.valid ? `密码强度良好 (${pwdStrength.score}/4)` : pwdStrength.reason }}
          </div>
          <button type="submit" :disabled="!pwdStrength.valid" class="fluent-btn-primary rounded-lg px-4 py-1.5 text-xs cursor-pointer disabled:opacity-50">
            确认修改密码
          </button>
        </form>

        <!-- My Active Sessions -->
        <div class="space-y-2">
          <div class="text-xs font-semibold">我的在线设备 ({{ mySessions.length }})</div>
          <div v-for="s in mySessions" :key="s.id" class="p-2.5 rounded-xl border border-[var(--fluent-border)] flex items-center justify-between gap-2 text-xs">
            <div class="min-w-0">
              <div class="font-medium flex items-center gap-1.5">
                <span class="font-mono">{{ s.ip || '未知 IP' }}</span>
                <span v-if="s.isCurrent" class="text-[10px] px-1.5 py-0.2 rounded bg-[var(--fluent-accent)] text-[var(--fluent-accent-text)]">
                  当前设备
                </span>
              </div>
              <div class="text-[11px] text-[var(--fluent-text-secondary)] truncate">
                最近活跃：{{ s.lastActiveAt.slice(0, 19).replace('T', ' ') }}
              </div>
            </div>
            <button
              v-if="!s.isCurrent"
              type="button"
              class="fluent-btn rounded px-2.5 py-1 text-[11px] text-red-500 cursor-pointer shrink-0"
              @click="revokeMySession(s.id)"
            >
              下线
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import {
  ArrowLeft,
  Contrast,
  KeyRound,
  LogOut,
  Moon,
  Shield,
  ShieldAlert,
  Sun,
  Users,
} from 'lucide-vue-next';
import {
  validatePasswordStrength,
  type AdminPermission,
  type AdminScopeType,
} from '@subway/shared';
import { useAppStore } from '../stores/app';
import AdminCitiesLinesTab from '../components/admin/AdminCitiesLinesTab.vue';
import AdminTrackEditorTab from '../components/admin/AdminTrackEditorTab.vue';
import AdminSubmissionsTab from '../components/admin/AdminSubmissionsTab.vue';
import AdminUsersTab from '../components/admin/AdminUsersTab.vue';

interface AdminSessionUser {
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

interface MySessionItem {
  id: number;
  ip: string | null;
  userAgent: string | null;
  lastActiveAt: string;
  expiresAt: string;
  isCurrent: boolean;
}

const store = useAppStore();
const checkingAuth = ref(true);
const adminUser = ref<AdminSessionUser | null>(null);
const loginError = ref<string | null>(null);
const activeTab = ref<'cities' | 'editor' | 'submissions' | 'users'>('cities');
const pendingCount = ref(0);

const securityModalOpen = ref(false);
const mySessions = ref<MySessionItem[]>([]);
const pwdMsg = ref<string | null>(null);
const pwdErr = ref(false);
const pwdForm = reactive({ currentPassword: '', newPassword: '' });

const pwdStrength = computed(() =>
  validatePasswordStrength(pwdForm.newPassword, adminUser.value?.username),
);

const editorTarget = reactive({
  city: 'tianjin',
  line: 'line1',
});

const loginForm = reactive({
  username: 'admin',
  password: '',
});

const canShowCitiesTab = computed(() => {
  const perms = adminUser.value?.permissions ?? [];
  return (
    perms.includes('cities:read') ||
    perms.includes('cities:write') ||
    perms.includes('cities:delete') ||
    perms.includes('lines:write') ||
    perms.includes('lines:delete')
  );
});

const canShowEditorTab = computed(() =>
  Boolean(adminUser.value?.permissions.includes('tracks:edit')),
);

const canShowSubmissionsTab = computed(() => {
  const perms = adminUser.value?.permissions ?? [];
  return perms.includes('submissions:read') || perms.includes('submissions:review');
});

const canShowUsersTab = computed(() => {
  const perms = adminUser.value?.permissions ?? [];
  return (
    perms.includes('admins:manage') ||
    perms.includes('roles:manage') ||
    perms.includes('audit:read')
  );
});

const scopeBadgeText = computed(() => {
  const u = adminUser.value;
  if (!u || u.role === 'super_admin' || u.scopeType === 'all') return '全部范围';
  if (u.scopeType === 'cities') {
    return `限 ${u.allowedCities?.length ?? 0} 个城市`;
  }
  return `限 ${u.allowedLines?.length ?? 0} 条线路`;
});

const themeLabel = computed(() => {
  if (store.theme === 'dark') return '深色';
  if (store.theme === 'high-contrast') return '高对比';
  return '浅色';
});

function pickDefaultTab() {
  if (canShowCitiesTab.value) activeTab.value = 'cities';
  else if (canShowEditorTab.value) activeTab.value = 'editor';
  else if (canShowSubmissionsTab.value) activeTab.value = 'submissions';
  else if (canShowUsersTab.value) activeTab.value = 'users';
}

async function checkMe() {
  checkingAuth.value = true;
  try {
    const res = await fetch('/api/admin/me');
    if (res.ok) {
      const body = await res.json();
      adminUser.value = body.authenticated ? (body.admin as AdminSessionUser) : null;
      if (adminUser.value && !adminUser.value.mustChangePassword) {
        pickDefaultTab();
        if (canShowSubmissionsTab.value) {
          const subRes = await fetch('/api/admin/submissions?status=pending');
          if (subRes.ok) {
            const list = await subRes.json();
            pendingCount.value = Array.isArray(list) ? list.length : 0;
          }
        }
      }
    }
  } finally {
    checkingAuth.value = false;
  }
}

async function login() {
  loginError.value = null;
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(loginForm),
  });
  const body = await res.json();
  if (!res.ok) {
    loginError.value = body.error || '登录失败';
    return;
  }
  adminUser.value = body.admin as AdminSessionUser;
  await checkMe();
}

async function logout() {
  await fetch('/api/admin/logout', { method: 'POST' });
  adminUser.value = null;
}

async function loadMySessions() {
  const res = await fetch('/api/admin/sessions/mine');
  if (res.ok) {
    mySessions.value = (await res.json()) as MySessionItem[];
  }
}

async function openSecurityModal() {
  pwdMsg.value = null;
  pwdErr.value = false;
  securityModalOpen.value = true;
  await loadMySessions();
}

async function revokeMySession(sessionId: number) {
  const res = await fetch(`/api/admin/sessions/${sessionId}`, { method: 'DELETE' });
  if (res.ok) {
    await loadMySessions();
  }
}

async function submitChangePassword() {
  pwdMsg.value = null;
  pwdErr.value = false;
  const res = await fetch('/api/admin/change-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(pwdForm),
  });
  const body = await res.json();
  if (!res.ok) {
    pwdErr.value = true;
    pwdMsg.value = body.error || '修改失败';
    return;
  }
  pwdMsg.value = `密码已更新，已下线其他 ${body.revokedOtherSessions ?? 0} 台设备`;
  pwdForm.currentPassword = '';
  pwdForm.newPassword = '';
  if (adminUser.value?.mustChangePassword) {
    await checkMe();
  } else {
    await loadMySessions();
  }
}

function openEditorForLine(cityCode: string, lineCode: string) {
  if (!canShowEditorTab.value) return;
  editorTarget.city = cityCode;
  editorTarget.line = lineCode;
  activeTab.value = 'editor';
}

onMounted(checkMe);
</script>
