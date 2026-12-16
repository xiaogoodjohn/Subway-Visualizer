<template>
  <div class="min-h-screen flex flex-col m365-page">
    <SiteHeader />

    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5">
      <!-- Top Workspace Bar -->
      <div class="fluent-layer-1 rounded-2xl px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-3 min-w-0">
          <router-link
            to="/map"
            class="fluent-btn rounded-xl px-3 py-1.5 text-xs sm:text-sm no-underline inline-flex items-center gap-1 shrink-0"
          >
            <ArrowLeft class="w-3.5 h-3.5" />
            <span>返回线路图</span>
          </router-link>
          <h1 class="text-base sm:text-lg font-semibold text-[var(--m365-heading)] m-0 truncate">
            线路维护与安全权限工作台
          </h1>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <div
            v-if="adminUser"
            class="hidden sm:flex items-center gap-1.5 text-xs px-3 py-1 rounded-xl border border-[var(--m365-card-border)] bg-[var(--m365-surface)]"
          >
            <Shield class="w-3.5 h-3.5 text-[var(--fluent-accent)]" />
            <span class="font-medium">{{ adminUser.displayName }}</span>
            <span class="px-1.5 py-0.5 rounded bg-[var(--m365-pill-inactive)] text-[11px] text-[var(--m365-ink-secondary)]">
              {{ adminUser.roleName }}
            </span>
            <span class="text-[11px] text-[var(--m365-ink-muted)]">· {{ scopeBadgeText }}</span>
          </div>

          <router-link
            v-if="adminUser && !adminUser.mustChangePassword"
            to="/account"
            class="fluent-btn rounded-xl px-3 py-1.5 text-xs no-underline inline-flex items-center gap-1.5"
          >
            <KeyRound class="w-3.5 h-3.5" />
            <span>账号与改密</span>
          </router-link>

          <button
            v-if="adminUser && !adminUser.mustChangePassword"
            type="button"
            class="fluent-btn rounded-xl px-3 py-1.5 text-xs cursor-pointer inline-flex items-center gap-1"
            @click="openSecurityModal"
          >
            <span>快捷改密 & 设备</span>
          </button>

          <button
            v-if="adminUser"
            type="button"
            class="fluent-btn rounded-xl px-3 py-1.5 text-xs cursor-pointer inline-flex items-center gap-1"
            @click="logout"
          >
            <LogOut class="w-3.5 h-3.5" />
            <span>退出</span>
          </button>
        </div>
      </div>

      <!-- Checking session -->
      <div v-if="checkingAuth" class="fluent-layer-1 rounded-2xl p-10 text-center text-sm text-[var(--m365-ink-muted)]">
        正在校验管理员会话状态...
      </div>

      <!-- Login Gate -->
      <div v-else-if="!adminUser" class="max-w-md mx-auto py-8">
        <form class="m365-card rounded-3xl p-6 sm:p-8 space-y-4" @submit.prevent="login">
          <div>
            <h2 class="text-lg font-semibold text-[var(--m365-heading)] m-0">管理员登录</h2>
            <p class="text-xs text-[var(--m365-ink-muted)] mt-1 mb-0 leading-relaxed">
              连续输错密码 5 次将自动锁定 15 分钟；登录后按角色权限与城市/线路范围进入工作台。
            </p>
          </div>

          <div v-if="loginError" class="p-3 rounded-xl border border-red-500/40 bg-red-500/10 text-xs text-red-500">
            {{ loginError }}
          </div>

          <label class="block space-y-1">
            <span class="text-xs font-medium text-[var(--m365-ink-secondary)]">用户名</span>
            <input
              id="admin-username"
              name="username"
              autocomplete="username"
              v-model="loginForm.username"
              required
              class="w-full fluent-input rounded-xl px-3.5 py-2 text-sm"
            />
          </label>
          <label class="block space-y-1">
            <span class="text-xs font-medium text-[var(--m365-ink-secondary)]">密码</span>
            <input
              id="admin-password"
              name="password"
              autocomplete="current-password"
              v-model="loginForm.password"
              type="password"
              required
              class="w-full fluent-input rounded-xl px-3.5 py-2 text-sm"
            />
          </label>

          <LoginCaptchaField
            ref="captchaFieldRef"
            v-model="loginForm.captchaCode"
            input-id="admin-captcha"
            :disabled="loggingIn"
            @update:captcha-id="loginForm.captchaId = $event"
          />

          <button
            type="submit"
            :disabled="loggingIn"
            class="w-full m365-btn-primary rounded-xl py-2.5 text-sm cursor-pointer disabled:opacity-60"
          >
            {{ loggingIn ? '正在验证...' : '登录后台' }}
          </button>

          <div class="flex items-center justify-end text-[11px] text-[var(--m365-ink-muted)] pt-1">
            <router-link to="/account" class="text-[var(--fluent-accent)] no-underline hover:underline">
              前往账号中心 ›
            </router-link>
          </div>
        </form>
      </div>

      <!-- Forced Password Change Gate -->
      <div v-else-if="adminUser.mustChangePassword" class="max-w-md mx-auto py-8">
        <form class="m365-card rounded-3xl p-6 sm:p-8 space-y-4 border-2 border-[var(--fluent-accent)]" @submit.prevent="submitChangePassword">
          <div class="flex items-center gap-2 text-[var(--fluent-accent)]">
            <ShieldAlert class="w-5 h-5" />
            <h2 class="text-base font-semibold m-0">需要修改密码才能继续</h2>
          </div>
          <p class="text-xs text-[var(--m365-ink-secondary)] m-0 leading-relaxed">
            您的账号是首次登录或刚被管理员重置密码，请先设置一个符合安全策略的个人强密码。
          </p>

          <div v-if="pwdMsg" class="p-2.5 rounded-xl text-xs border" :class="pwdErr ? 'border-red-500/40 bg-red-500/10 text-red-500' : 'border-emerald-500/40 bg-emerald-500/10'">
            {{ pwdMsg }}
          </div>

          <input
            id="admin-force-current-pwd"
            name="currentPassword"
            v-model="pwdForm.currentPassword"
            type="password"
            required
            placeholder="当前临时密码"
            class="w-full fluent-input rounded-xl px-3 py-2 text-xs"
          />
          <div class="space-y-1">
            <input
              id="admin-force-new-pwd"
              name="newPassword"
              v-model="pwdForm.newPassword"
              type="password"
              required
              placeholder="新密码（至少8位，含大小写/数字/符号中3类）"
              class="w-full fluent-input rounded-xl px-3 py-2 text-xs"
            />
            <div v-if="pwdForm.newPassword" class="text-[11px]" :class="pwdStrength.valid ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'">
              {{ pwdStrength.valid ? `密码强度良好 (${pwdStrength.score}/4)` : pwdStrength.reason }}
            </div>
          </div>

          <div class="space-y-1">
            <input
              id="admin-force-confirm-pwd"
              name="confirmPassword"
              v-model="pwdForm.confirmPassword"
              type="password"
              required
              placeholder="确认新密码"
              class="w-full fluent-input rounded-xl px-3 py-2 text-xs"
            />
            <div v-if="pwdMismatch" class="text-[11px] text-red-500">
              两次输入的新密码不一致
            </div>
          </div>

          <button type="submit" :disabled="!canSubmitPwd" class="w-full m365-btn-primary rounded-xl py-2.5 text-xs cursor-pointer disabled:opacity-50">
            {{ submittingPwd ? '提交中...' : '确认更新密码并进入后台' }}
          </button>
        </form>
      </div>

      <!-- Authenticated Workspace -->
      <div
        v-else-if="!store.canAccessAdmin"
        class="m365-card rounded-3xl p-8 text-center space-y-3"
      >
        <h2 class="text-base font-semibold text-[var(--m365-heading)] m-0">
          当前账号暂无后台维护权限
        </h2>
        <p class="text-xs text-[var(--m365-ink-muted)] m-0">
          如需维护城市线路、配线图或审核投稿，请联系超级管理员为您分配相应角色权限。
        </p>
        <div class="pt-1">
          <router-link to="/account" class="fluent-btn rounded-xl px-4 py-2 text-xs no-underline inline-block">
            返回账号中心
          </router-link>
        </div>
      </div>

      <template v-else>
        <!-- Fluent 2 Pivot Tabs -->
        <nav
          class="flex items-center gap-1 border-b border-[var(--m365-hairline)] overflow-x-auto pb-0.5"
          role="tablist"
          aria-label="后台工作区切换"
        >
          <button
            v-if="canShowCitiesTab"
            type="button"
            role="tab"
            :aria-selected="activeTab === 'cities'"
            class="fluent-pivot-tab rounded-t-lg px-3.5 py-2.5 text-xs sm:text-sm cursor-pointer shrink-0 border-0 bg-transparent"
            @click="activeTab = 'cities'"
          >
            城市与线路管理
          </button>
          <button
            v-if="canShowEditorTab"
            type="button"
            role="tab"
            :aria-selected="activeTab === 'editor'"
            class="fluent-pivot-tab rounded-t-lg px-3.5 py-2.5 text-xs sm:text-sm cursor-pointer shrink-0 border-0 bg-transparent"
            @click="activeTab = 'editor'"
          >
            可视化配线编辑器
          </button>
          <button
            v-if="canShowSubmissionsTab"
            type="button"
            role="tab"
            :aria-selected="activeTab === 'submissions'"
            class="fluent-pivot-tab rounded-t-lg px-3.5 py-2.5 text-xs sm:text-sm cursor-pointer shrink-0 border-0 bg-transparent inline-flex items-center gap-1.5"
            @click="activeTab = 'submissions'"
          >
            <span>投稿审核队列</span>
            <span
              v-if="pendingCount > 0"
              class="px-1.5 py-0.5 rounded-full text-[10px] bg-amber-500 text-white tabular-nums"
            >
              {{ pendingCount }}
            </span>
          </button>
          <button
            v-if="canShowUsersTab"
            type="button"
            role="tab"
            :aria-selected="activeTab === 'users'"
            class="fluent-pivot-tab rounded-t-lg px-3.5 py-2.5 text-xs sm:text-sm cursor-pointer shrink-0 border-0 bg-transparent inline-flex items-center gap-1.5"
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
          @refresh-public="store.fetchCities(true)"
        />
        <AdminTrackEditorTab
          v-else-if="activeTab === 'editor' && canShowEditorTab"
          :initial-city="editorTarget.city"
          :initial-line="editorTarget.line"
          :permissions="adminUser.permissions"
          @refresh-public="store.fetchCities(true)"
        />
        <AdminSubmissionsTab
          v-else-if="activeTab === 'submissions' && canShowSubmissionsTab"
          :permissions="adminUser.permissions"
          @pending-count="(n) => (pendingCount = n)"
          @refresh-public="store.fetchCities(true)"
        />
        <AdminUsersTab
          v-else-if="activeTab === 'users' && canShowUsersTab"
          :current-user-id="adminUser.id"
          :permissions="adminUser.permissions"
        />
      </template>
    </main>

    <!-- Self-service Account Security & Devices Modal -->
    <div
      v-if="securityModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="账号安全与登录设备管理"
      @click.self="securityModalOpen = false"
    >
      <div
        class="fluent-layer-2 rounded-3xl w-full max-w-lg p-5 sm:p-6 space-y-5 max-h-[85dvh] overflow-y-auto"
      >
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-semibold m-0">账号安全与登录设备管理</h3>
          <button type="button" class="fluent-btn rounded-lg px-2.5 py-1 text-xs cursor-pointer" @click="securityModalOpen = false">
            关闭
          </button>
        </div>

        <form class="space-y-2.5 p-3.5 rounded-2xl border border-[var(--m365-card-border)]" @submit.prevent="submitChangePassword">
          <div class="text-xs font-semibold">修改登录密码（修改后将自动踢出其他设备）</div>
          <div v-if="pwdMsg" class="p-2 rounded-lg text-xs border" :class="pwdErr ? 'border-red-500/40 bg-red-500/10 text-red-500' : 'border-emerald-500/40 bg-emerald-500/10'">
            {{ pwdMsg }}
          </div>
          <input
            id="modal-current-pwd"
            name="modalCurrentPwd"
            v-model="pwdForm.currentPassword"
            type="password"
            required
            placeholder="当前密码"
            class="w-full fluent-input rounded-xl px-3 py-1.5 text-xs"
          />
          <input
            id="modal-new-pwd"
            name="modalNewPwd"
            v-model="pwdForm.newPassword"
            type="password"
            required
            placeholder="新密码（至少8位，含大小写/数字/符号中3类）"
            class="w-full fluent-input rounded-xl px-3 py-1.5 text-xs"
          />
          <div v-if="pwdForm.newPassword" class="text-[11px]" :class="pwdStrength.valid ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'">
            {{ pwdStrength.valid ? `密码强度良好 (${pwdStrength.score}/4)` : pwdStrength.reason }}
          </div>
          <input
            id="modal-confirm-pwd"
            name="modalConfirmPwd"
            v-model="pwdForm.confirmPassword"
            type="password"
            required
            placeholder="确认新密码"
            class="w-full fluent-input rounded-xl px-3 py-1.5 text-xs"
          />
          <div v-if="pwdMismatch" class="text-[11px] text-red-500">
            两次输入的新密码不一致
          </div>
          <button type="submit" :disabled="!canSubmitPwd" class="m365-btn-primary rounded-xl px-4 py-1.5 text-xs cursor-pointer disabled:opacity-50">
            {{ submittingPwd ? '提交中...' : '确认修改密码' }}
          </button>
        </form>

        <div class="space-y-2">
          <div class="text-xs font-semibold">我的在线设备 ({{ mySessions.length }})</div>
          <div v-for="s in mySessions" :key="s.id" class="p-2.5 rounded-xl border border-[var(--m365-card-border)] flex items-center justify-between gap-2 text-xs">
            <div class="min-w-0">
              <div class="font-medium flex items-center gap-1.5">
                <span class="font-mono">{{ s.ip || '未知 IP' }}</span>
                <span v-if="s.isCurrent" class="text-[10px] px-1.5 py-0.5 rounded bg-[var(--fluent-accent)] text-[var(--fluent-accent-text)]">
                  当前设备
                </span>
              </div>
              <div class="text-[11px] text-[var(--m365-ink-muted)] truncate tabular-nums">
                最近活跃：{{ s.lastActiveAt.slice(0, 19).replace('T', ' ') }}
              </div>
            </div>
            <button
              v-if="!s.isCurrent"
              type="button"
              class="fluent-btn rounded-lg px-2.5 py-1 text-[11px] text-red-500 cursor-pointer shrink-0"
              @click="revokeMySession(s.id)"
            >
              下线
            </button>
          </div>
        </div>
      </div>
    </div>

    <SiteFooter />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref } from 'vue';
import {
  ArrowLeft,
  KeyRound,
  LogOut,
  Shield,
  ShieldAlert,
  Users,
} from 'lucide-vue-next';
import { validatePasswordStrength } from '@subway/shared';
import { useAppStore, type AdminSessionUser } from '../stores/app';
import SiteHeader from '../components/layout/SiteHeader.vue';
import SiteFooter from '../components/layout/SiteFooter.vue';
import LoginCaptchaField from '../components/auth/LoginCaptchaField.vue';
import AdminCitiesLinesTab from '../components/admin/AdminCitiesLinesTab.vue';
import AdminTrackEditorTab from '../components/admin/AdminTrackEditorTab.vue';
import AdminSubmissionsTab from '../components/admin/AdminSubmissionsTab.vue';
import AdminUsersTab from '../components/admin/AdminUsersTab.vue';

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
const loggingIn = ref(false);
const adminUser = computed(() => store.adminUser);
const loginError = ref<string | null>(null);
const captchaFieldRef = ref<InstanceType<typeof LoginCaptchaField> | null>(null);
const activeTab = ref<'cities' | 'editor' | 'submissions' | 'users'>('cities');
const pendingCount = ref(0);

const securityModalOpen = ref(false);
const mySessions = ref<MySessionItem[]>([]);
const pwdMsg = ref<string | null>(null);
const pwdErr = ref(false);
const submittingPwd = ref(false);
const pwdForm = reactive({ currentPassword: '', newPassword: '', confirmPassword: '' });

const pwdStrength = computed(() =>
  validatePasswordStrength(pwdForm.newPassword, adminUser.value?.username),
);
const pwdMismatch = computed(
  () => Boolean(pwdForm.confirmPassword) && pwdForm.newPassword !== pwdForm.confirmPassword,
);
const canSubmitPwd = computed(
  () =>
    !submittingPwd.value &&
    Boolean(pwdForm.currentPassword) &&
    pwdStrength.value.valid &&
    pwdForm.newPassword === pwdForm.confirmPassword,
);

const editorTarget = reactive({
  city: 'tianjin',
  line: 'line1',
});

const loginForm = reactive({
  username: '',
  password: '',
  captchaId: '',
  captchaCode: '',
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
  return perms.includes('submissions:read');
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

function pickDefaultTab() {
  if (canShowCitiesTab.value) activeTab.value = 'cities';
  else if (canShowEditorTab.value) activeTab.value = 'editor';
  else if (canShowSubmissionsTab.value) activeTab.value = 'submissions';
  else if (canShowUsersTab.value) activeTab.value = 'users';
}

async function checkMe() {
  checkingAuth.value = true;
  try {
    await store.fetchCurrentAdmin(true);
    if (adminUser.value && !adminUser.value.mustChangePassword) {
      pickDefaultTab();
      if (canShowSubmissionsTab.value) {
        const subRes = await fetch('/api/admin/submissions?status=pending');
        if (subRes.ok) {
          const list = await subRes.json().catch(() => null);
          pendingCount.value = Array.isArray(list) ? list.length : 0;
        }
      }
    }
  } finally {
    checkingAuth.value = false;
  }
}

async function login() {
  loginError.value = null;
  if (!loginForm.captchaId || !loginForm.captchaCode.trim()) {
    loginError.value = '请输入验证码';
    return;
  }
  loggingIn.value = true;
  try {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: loginForm.username,
        password: loginForm.password,
        captchaId: loginForm.captchaId,
        captchaCode: loginForm.captchaCode.trim(),
      }),
    });
    const body = (await res.json().catch(() => ({}))) as { admin?: AdminSessionUser; error?: string };
    if (!res.ok || !body.admin) {
      loginError.value = body.error || `登录失败 (${res.status})`;
      await captchaFieldRef.value?.refresh(true);
      return;
    }
    store.setAdminUser(body.admin);
    loginForm.password = '';
    loginForm.captchaCode = '';
    await checkMe();
  } catch (err) {
    loginError.value = err instanceof Error ? err.message : '网络请求失败';
  } finally {
    loggingIn.value = false;
  }
}

async function logout() {
  await store.logoutAdmin();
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
  if (!canSubmitPwd.value) return;
  pwdMsg.value = null;
  pwdErr.value = false;
  submittingPwd.value = true;
  try {
    const res = await fetch('/api/admin/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        currentPassword: pwdForm.currentPassword,
        newPassword: pwdForm.newPassword,
      }),
    });
    const body = (await res.json().catch(() => ({}))) as {
      error?: string;
      revokedOtherSessions?: number;
    };
    if (!res.ok) {
      pwdErr.value = true;
      pwdMsg.value = body.error || `修改失败 (${res.status})`;
      return;
    }
    pwdMsg.value = `密码已更新，已下线其他 ${body.revokedOtherSessions ?? 0} 台设备`;
    pwdForm.currentPassword = '';
    pwdForm.newPassword = '';
    pwdForm.confirmPassword = '';
    if (adminUser.value?.mustChangePassword) {
      await checkMe();
    } else {
      await store.fetchCurrentAdmin(true);
      await loadMySessions();
    }
  } catch (err) {
    pwdErr.value = true;
    pwdMsg.value = err instanceof Error ? err.message : '网络请求失败';
  } finally {
    submittingPwd.value = false;
  }
}

function openEditorForLine(cityCode: string, lineCode: string) {
  if (!canShowEditorTab.value) return;
  editorTarget.city = cityCode;
  editorTarget.line = lineCode;
  activeTab.value = 'editor';
}

function handleAdminKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && securityModalOpen.value) {
    securityModalOpen.value = false;
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleAdminKeydown);
  void checkMe();
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleAdminKeydown);
});
</script>
