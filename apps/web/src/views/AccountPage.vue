<template>
  <div class="min-h-screen flex flex-col m365-page">
    <SiteHeader />

    <main class="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <!-- Loading Session -->
      <div v-if="checkingAuth" class="max-w-md mx-auto fluent-layer-1 rounded-3xl p-8 space-y-4">
        <div class="h-6 w-40 rounded fluent-skeleton" />
        <div class="h-10 w-full rounded-xl fluent-skeleton" />
        <div class="h-10 w-full rounded-xl fluent-skeleton" />
      </div>

      <!-- Unauthenticated: Responsive Split Fluent 2 Login + Multi-City RBAC Overview -->
      <section
        v-else-if="!adminUser"
        class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center py-4 sm:py-8"
      >
        <!-- Left 6 cols: Multi-City Permission Architecture Overview -->
        <div class="lg:col-span-6 space-y-6">
          <div class="space-y-3">
            <p class="text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--m365-ink-muted)] m-0">
              ACCOUNT &amp; MULTI-CITY RBAC
            </p>
            <h1
              class="text-3xl sm:text-4xl font-medium tracking-[-0.025em] leading-[1.15] text-[var(--m365-heading)] m-0"
            >
              账号登录与<br />多城市管理员权限中心
            </h1>
            <p class="text-sm sm:text-[15px] leading-relaxed text-[var(--m365-ink-secondary)] m-0">
              为不同城市与线路配置独立管理员与协作者账号，实现基于角色权限与数据作用域的安全隔离。
            </p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div
              v-for="tier in rbacHighlights"
              :key="tier.role"
              class="fluent-layer-1 rounded-2xl p-4 space-y-1.5"
            >
              <div class="text-xs font-semibold text-[var(--m365-heading)] flex items-center gap-1.5">
                <span class="w-2 h-2 rounded-full bg-[var(--fluent-accent)] shrink-0" />
                <span>{{ tier.title }}</span>
              </div>
              <p class="text-xs leading-relaxed text-[var(--m365-ink-secondary)] m-0">
                {{ tier.desc }}
              </p>
            </div>
          </div>
        </div>

        <!-- Right 6 cols: Fluent 2 Login Card -->
        <div class="lg:col-span-6">
          <form
            class="m365-card rounded-3xl p-6 sm:p-8 space-y-5 max-w-md mx-auto lg:ml-auto lg:mr-0"
            @submit.prevent="login"
          >
            <div class="space-y-1">
              <h2 class="text-xl font-semibold tracking-tight text-[var(--m365-heading)] m-0">
                登录账号
              </h2>
              <p class="text-xs text-[var(--m365-ink-muted)] m-0 leading-relaxed">
                连续输错密码 5 次将自动锁定 15 分钟；登录后自动识别所属城市与线路权限。
              </p>
            </div>

            <div
              v-if="loginError"
              class="p-3 rounded-xl border border-red-500/40 bg-red-500/10 text-xs text-red-500"
            >
              {{ loginError }}
            </div>

            <div class="space-y-3.5">
              <label class="block space-y-1.5">
                <span class="text-xs font-medium text-[var(--m365-ink-secondary)]">用户名</span>
                <input
                  id="account-username"
                  name="username"
                  v-model="loginForm.username"
                  autocomplete="username"
                  required
                  placeholder="请输入账号"
                  class="w-full fluent-input rounded-xl px-3.5 py-2.5 text-sm"
                />
              </label>

              <label class="block space-y-1.5">
                <span class="text-xs font-medium text-[var(--m365-ink-secondary)]">密码</span>
                <div class="flex items-center gap-1.5">
                  <input
                    id="account-password"
                    name="password"
                    v-model="loginForm.password"
                    :type="showLoginPwd ? 'text' : 'password'"
                    autocomplete="current-password"
                    required
                    placeholder="请输入密码"
                    class="w-full fluent-input rounded-xl px-3.5 py-2.5 text-sm flex-1 min-w-0"
                  />
                  <button
                    type="button"
                    class="fluent-btn rounded-xl px-3 py-2.5 text-xs cursor-pointer shrink-0"
                    @click="showLoginPwd = !showLoginPwd"
                  >
                    {{ showLoginPwd ? '隐藏' : '显示' }}
                  </button>
                </div>
              </label>

              <LoginCaptchaField
                ref="captchaFieldRef"
                v-model="loginForm.captchaCode"
                input-id="account-captcha"
                :disabled="loggingIn"
                @update:captcha-id="loginForm.captchaId = $event"
              />
            </div>

            <button
              type="submit"
              :disabled="loggingIn"
              class="w-full m365-btn-primary rounded-xl py-3 text-sm cursor-pointer disabled:opacity-60"
            >
              {{ loggingIn ? '正在验证...' : '登录账号' }}
            </button>
          </form>
        </div>
      </section>

      <!-- Forced Password Change Gate -->
      <section v-else-if="adminUser.mustChangePassword" class="max-w-md mx-auto py-8">
        <form
          class="m365-card rounded-3xl p-6 sm:p-8 space-y-4 border-2 border-[var(--fluent-accent)]"
          @submit.prevent="submitChangePassword"
        >
          <div class="flex items-center gap-2 text-[var(--fluent-accent)]">
            <ShieldAlert class="w-5 h-5" />
            <h1 class="text-lg font-semibold m-0">首次登录或重置后需修改密码</h1>
          </div>
          <p class="text-xs text-[var(--m365-ink-secondary)] m-0 leading-relaxed">
            为保障多城市管理安全，请立即设置个人强密码（至少 8 位，含大小写字母、数字、符号中至少 3 类）。
          </p>

          <div
            v-if="pwdMsg"
            class="p-3 rounded-xl text-xs border"
            :class="pwdErr ? 'border-red-500/40 bg-red-500/10 text-red-500' : 'border-emerald-500/40 bg-emerald-500/10'"
          >
            {{ pwdMsg }}
          </div>

          <input
            id="force-current-password"
            name="currentPassword"
            v-model="pwdForm.currentPassword"
            type="password"
            autocomplete="current-password"
            required
            placeholder="当前临时密码"
            class="w-full fluent-input rounded-xl px-3.5 py-2.5 text-sm"
          />

          <div class="space-y-1.5">
            <input
              id="force-new-password"
              name="newPassword"
              v-model="pwdForm.newPassword"
              type="password"
              autocomplete="new-password"
              required
              placeholder="设置新强密码"
              class="w-full fluent-input rounded-xl px-3.5 py-2.5 text-sm"
            />
            <div class="grid grid-cols-4 gap-1 pt-0.5">
              <span
                v-for="bar in 4"
                :key="bar"
                class="h-1 rounded-full transition-colors"
                :class="
                  pwdForm.newPassword && pwdStrength.score >= bar
                    ? pwdStrength.valid
                      ? 'bg-emerald-500'
                      : 'bg-amber-500'
                    : 'bg-[var(--fluent-track-bg)]'
                "
              />
            </div>
            <div
              v-if="pwdForm.newPassword"
              class="text-[11px]"
              :class="pwdStrength.valid ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'"
            >
              {{ pwdStrength.valid ? `密码强度良好 (${pwdStrength.score}/4)` : pwdStrength.reason }}
            </div>
          </div>

          <input
            id="force-confirm-password"
            name="confirmPassword"
            v-model="pwdForm.confirmPassword"
            type="password"
            autocomplete="new-password"
            required
            placeholder="再次输入新密码"
            class="w-full fluent-input rounded-xl px-3.5 py-2.5 text-sm"
          />

          <div class="flex items-center gap-2 pt-1">
            <button
              type="submit"
              :disabled="!canSubmitPwd"
              class="flex-1 m365-btn-primary rounded-xl py-2.5 text-sm cursor-pointer disabled:opacity-50"
            >
              确认修改密码
            </button>
            <button
              type="button"
              class="fluent-btn rounded-xl px-4 py-2.5 text-sm cursor-pointer"
              @click="logout"
            >
              退出
            </button>
          </div>
        </form>
      </section>

      <!-- Authenticated Workspace -->
      <div v-else class="space-y-6">
        <!-- Profile & Multi-City Scope Header Banner -->
        <section class="m365-card rounded-3xl p-5 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div class="flex items-start sm:items-center gap-4 min-w-0">
            <div
              class="w-12 h-12 rounded-2xl bg-[var(--m365-ink)] text-[var(--m365-ink-inverse)] flex items-center justify-center text-lg font-semibold shrink-0"
            >
              {{ adminUser.displayName.slice(0, 1).toUpperCase() }}
            </div>
            <div class="min-w-0 space-y-1.5">
              <div class="flex flex-wrap items-center gap-2">
                <h1 class="text-lg sm:text-xl font-semibold text-[var(--m365-heading)] m-0">
                  {{ adminUser.displayName }}
                </h1>
                <span class="font-mono text-xs text-[var(--m365-ink-muted)]">@{{ adminUser.username }}</span>
                <span class="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[var(--fluent-accent-subtle)] text-[var(--fluent-accent)] border border-[var(--fluent-accent-border)]">
                  {{ adminUser.roleName }}
                </span>
              </div>

              <div class="flex flex-wrap items-center gap-1.5 text-xs text-[var(--m365-ink-secondary)]">
                <span>管辖作用域：</span>
                <span
                  v-for="tag in scopeTags"
                  :key="tag"
                  class="px-2 py-0.5 rounded-md bg-[var(--m365-pill-inactive)] text-[var(--m365-heading)] font-medium"
                >
                  {{ tag }}
                </span>
              </div>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2.5 shrink-0">
            <router-link
              v-if="store.canAccessAdmin"
              to="/admin"
              class="m365-btn-primary rounded-xl px-4 py-2 text-xs sm:text-sm no-underline inline-flex items-center gap-1.5"
            >
              <LayoutDashboard class="w-3.5 h-3.5" />
              <span>进入后台维护工作台</span>
            </router-link>
            <button
              type="button"
              class="fluent-btn rounded-xl px-4 py-2 text-xs sm:text-sm cursor-pointer inline-flex items-center gap-1.5"
              @click="logout"
            >
              <LogOut class="w-3.5 h-3.5" />
              <span>退出登录</span>
            </button>
          </div>
        </section>

        <!-- Fluent 2 Pivot Navigation -->
        <div
          class="flex items-center gap-1 border-b border-[var(--m365-hairline)] overflow-x-auto pb-0.5"
          role="tablist"
          aria-label="账号与权限中心功能区"
        >
          <button
            type="button"
            role="tab"
            :aria-selected="activeTab === 'profile'"
            class="fluent-pivot-tab rounded-t-lg px-3.5 py-2.5 text-xs sm:text-sm cursor-pointer inline-flex items-center gap-1.5 shrink-0 border-0 bg-transparent"
            @click="activeTab = 'profile'"
          >
            <KeyRound class="w-3.5 h-3.5" />
            <span>我的账号与密码</span>
          </button>

          <button
            v-if="canManageAdmins"
            type="button"
            role="tab"
            :aria-selected="activeTab === 'users'"
            class="fluent-pivot-tab rounded-t-lg px-3.5 py-2.5 text-xs sm:text-sm cursor-pointer inline-flex items-center gap-1.5 shrink-0 border-0 bg-transparent"
            @click="activeTab = 'users'"
          >
            <Users class="w-3.5 h-3.5" />
            <span>城市管理员与用户</span>
          </button>

          <button
            v-if="canManageAdmins || canManageRoles"
            type="button"
            role="tab"
            :aria-selected="activeTab === 'roles'"
            class="fluent-pivot-tab rounded-t-lg px-3.5 py-2.5 text-xs sm:text-sm cursor-pointer inline-flex items-center gap-1.5 shrink-0 border-0 bg-transparent"
            @click="activeTab = 'roles'"
          >
            <KeySquare class="w-3.5 h-3.5" />
            <span>角色权限矩阵</span>
          </button>

          <button
            v-if="canManageAdmins || canReadAudit"
            type="button"
            role="tab"
            :aria-selected="activeTab === 'security'"
            class="fluent-pivot-tab rounded-t-lg px-3.5 py-2.5 text-xs sm:text-sm cursor-pointer inline-flex items-center gap-1.5 shrink-0 border-0 bg-transparent"
            @click="activeTab = 'security'"
          >
            <ScrollText class="w-3.5 h-3.5" />
            <span>会话与安全审计</span>
          </button>
        </div>

        <!-- Tab 1: My Account, Password & Permissions -->
        <div v-if="activeTab === 'profile'" class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <!-- Left 5 cols: Change Password -->
          <form
            class="lg:col-span-5 fluent-layer-1 rounded-2xl p-5 sm:p-6 space-y-4"
            @submit.prevent="submitChangePassword"
          >
            <div class="flex items-center gap-2">
              <KeyRound class="w-4 h-4 text-[var(--fluent-accent)]" />
              <h2 class="text-base font-semibold m-0">修改登录密码</h2>
            </div>
            <p class="text-xs text-[var(--m365-ink-muted)] m-0 leading-relaxed">
              修改密码后将自动下线除本设备外的其他登录会话。
            </p>

            <div
              v-if="pwdMsg"
              class="p-3 rounded-xl text-xs border"
              :class="pwdErr ? 'border-red-500/40 bg-red-500/10 text-red-500' : 'border-emerald-500/40 bg-emerald-500/10'"
            >
              {{ pwdMsg }}
            </div>

            <label class="block space-y-1">
              <span class="text-xs font-medium text-[var(--m365-ink-secondary)]">当前密码</span>
              <input
                id="profile-current-pwd"
                name="profileCurrentPwd"
                v-model="pwdForm.currentPassword"
                type="password"
                autocomplete="current-password"
                required
                class="w-full fluent-input rounded-xl px-3 py-2 text-xs sm:text-sm"
              />
            </label>

            <label class="block space-y-1">
              <span class="text-xs font-medium text-[var(--m365-ink-secondary)]">新密码</span>
              <input
                id="profile-new-pwd"
                name="profileNewPwd"
                v-model="pwdForm.newPassword"
                type="password"
                autocomplete="new-password"
                required
                placeholder="至少8位，含大小写/数字/符号中3类"
                class="w-full fluent-input rounded-xl px-3 py-2 text-xs sm:text-sm"
              />
            </label>

            <div class="grid grid-cols-4 gap-1">
              <span
                v-for="bar in 4"
                :key="`pbar_${bar}`"
                class="h-1 rounded-full transition-colors"
                :class="
                  pwdForm.newPassword && pwdStrength.score >= bar
                    ? pwdStrength.valid
                      ? 'bg-emerald-500'
                      : 'bg-amber-500'
                    : 'bg-[var(--fluent-track-bg)]'
                "
              />
            </div>

            <div
              v-if="pwdForm.newPassword"
              class="text-[11px]"
              :class="pwdStrength.valid ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'"
            >
              {{ pwdStrength.valid ? `密码强度良好 (${pwdStrength.score}/4)` : pwdStrength.reason }}
            </div>

            <label class="block space-y-1">
              <span class="text-xs font-medium text-[var(--m365-ink-secondary)]">确认新密码</span>
              <input
                id="profile-confirm-pwd"
                name="profileConfirmPwd"
                v-model="pwdForm.confirmPassword"
                type="password"
                autocomplete="new-password"
                required
                class="w-full fluent-input rounded-xl px-3 py-2 text-xs sm:text-sm"
              />
            </label>

            <div v-if="pwdMismatch" class="text-[11px] text-red-500">
              两次输入的新密码不一致
            </div>

            <button
              type="submit"
              :disabled="!canSubmitPwd || submittingPwd"
              class="w-full m365-btn-primary rounded-xl py-2.5 text-xs sm:text-sm cursor-pointer disabled:opacity-50"
            >
              {{ submittingPwd ? '提交中...' : '确认更新密码' }}
            </button>
          </form>

          <!-- Right 7 cols: My Permissions + Active Sessions -->
          <div class="lg:col-span-7 space-y-5">
            <!-- Permissions Granted -->
            <div class="fluent-layer-1 rounded-2xl p-5 sm:p-6 space-y-3.5">
              <div class="flex items-center gap-2">
                <Shield class="w-4 h-4 text-[var(--fluent-accent)]" />
                <h2 class="text-base font-semibold m-0">当前账号已授予权限 ({{ adminUser.permissions.length }})</h2>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div
                  v-for="grp in PERMISSION_GROUPS"
                  :key="grp.id"
                  class="fluent-layer-2 rounded-xl p-3 space-y-2"
                >
                  <div class="text-[11px] font-semibold text-[var(--m365-ink-muted)]">{{ grp.title }}</div>
                  <div class="flex flex-wrap gap-1.5">
                    <span
                      v-for="perm in grp.permissions"
                      :key="perm"
                      class="px-2 py-0.5 rounded-md text-[11px] border"
                      :class="
                        adminUser.permissions.includes(perm)
                          ? 'bg-[var(--fluent-accent-subtle)] border-[var(--fluent-accent-border)] text-[var(--m365-heading)] font-medium'
                          : 'bg-transparent border-[var(--m365-card-border)] text-[var(--m365-ink-muted)] opacity-50 line-through'
                      "
                    >
                      {{ ADMIN_PERMISSION_META[perm].label }}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <!-- My Active Sessions -->
            <div class="fluent-layer-1 rounded-2xl p-5 sm:p-6 space-y-3">
              <div class="flex items-center justify-between gap-2">
                <h2 class="text-base font-semibold m-0 flex items-center gap-2">
                  <MonitorSmartphone class="w-4 h-4 text-[var(--fluent-accent)]" />
                  <span>我的在线设备 ({{ mySessions.length }})</span>
                </h2>
                <button
                  type="button"
                  class="fluent-btn rounded-lg px-2.5 py-1 text-xs cursor-pointer"
                  @click="loadMySessions"
                >
                  刷新
                </button>
              </div>

              <div class="space-y-2">
                <div
                  v-for="s in mySessions"
                  :key="s.id"
                  class="fluent-layer-2 p-3 rounded-xl flex items-center justify-between gap-3 text-xs"
                >
                  <div class="min-w-0 space-y-0.5">
                    <div class="font-medium flex items-center gap-2">
                      <span class="font-mono">{{ s.ip || '未知 IP' }}</span>
                      <span
                        v-if="s.isCurrent"
                        class="text-[10px] px-2 py-0.5 rounded-full bg-[var(--fluent-accent)] text-[var(--fluent-accent-text)]"
                      >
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
                    class="fluent-btn rounded-lg px-3 py-1 text-xs text-red-500 cursor-pointer shrink-0"
                    @click="revokeMySession(s.id)"
                  >
                    下线
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Tab 2: City Admins & User Accounts -->
        <AdminUsersTab
          v-else-if="activeTab === 'users' && canManageAdmins"
          :current-user-id="adminUser.id"
          :permissions="adminUser.permissions"
          embedded-mode
        />

        <!-- Tab 3: Role Matrix -->
        <AdminRolesPanel
          v-else-if="activeTab === 'roles' && (canManageAdmins || canManageRoles)"
          :roles="roles"
          :permissions="adminUser.permissions"
          @refresh-roles="loadRoles"
        />

        <!-- Tab 4: Sessions & Security Audit -->
        <div
          v-else-if="activeTab === 'security' && (canManageAdmins || canReadAudit)"
          class="space-y-6"
        >
          <AdminSessionsPanel :permissions="adminUser.permissions" />
          <AdminAuditPanel v-if="canReadAudit" />
        </div>
      </div>
    </main>

    <SiteFooter />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import {
  KeyRound,
  KeySquare,
  LayoutDashboard,
  LogOut,
  MonitorSmartphone,
  ScrollText,
  Shield,
  ShieldAlert,
  Users,
} from 'lucide-vue-next';
import {
  ADMIN_PERMISSION_META,
  PERMISSION_GROUPS,
  validatePasswordStrength,
} from '@subway/shared';
import { useAppStore, type AdminSessionUser } from '../stores/app';
import SiteHeader from '../components/layout/SiteHeader.vue';
import SiteFooter from '../components/layout/SiteFooter.vue';
import LoginCaptchaField from '../components/auth/LoginCaptchaField.vue';
import AdminUsersTab from '../components/admin/AdminUsersTab.vue';
import AdminRolesPanel, { type RoleCatalogItem } from '../components/admin/AdminRolesPanel.vue';
import AdminSessionsPanel from '../components/admin/AdminSessionsPanel.vue';
import AdminAuditPanel from '../components/admin/AdminAuditPanel.vue';
import { safeReadJson } from '../utils/http';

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
const showLoginPwd = ref(false);
const loginError = ref<string | null>(null);
const captchaFieldRef = ref<InstanceType<typeof LoginCaptchaField> | null>(null);
const activeTab = ref<'profile' | 'users' | 'roles' | 'security'>('profile');

const mySessions = ref<MySessionItem[]>([]);
const roles = ref<RoleCatalogItem[]>([]);
const pwdMsg = ref<string | null>(null);
const pwdErr = ref(false);
const submittingPwd = ref(false);

const loginForm = reactive({
  username: '',
  password: '',
  captchaId: '',
  captchaCode: '',
});

const pwdForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
});

const rbacHighlights = [
  {
    role: 'super_admin',
    title: '超级管理员',
    desc: '全局城市、线路、配线编辑、账号角色与安全审计全权限。',
  },
  {
    role: 'city_admin',
    title: '城市负责人',
    desc: '独立管理授权城市下的线路、配线编辑、回滚与投稿审核。',
  },
  {
    role: 'editor',
    title: '线路编辑员',
    desc: '按授权城市或指定单条线路维护配线拓扑与工程里程碑。',
  },
  {
    role: 'reviewer',
    title: '投稿审核 & 只读审计',
    desc: '分管社区进度核验或安全审计日志查阅，严格最小权限隔离。',
  },
];

const adminUser = computed(() => store.adminUser);
const canManageAdmins = computed(() => Boolean(adminUser.value?.permissions.includes('admins:manage')));
const canManageRoles = computed(() => Boolean(adminUser.value?.permissions.includes('roles:manage')));
const canReadAudit = computed(() => Boolean(adminUser.value?.permissions.includes('audit:read')));

const pwdStrength = computed(() =>
  validatePasswordStrength(pwdForm.newPassword, adminUser.value?.username),
);

const pwdMismatch = computed(
  () => Boolean(pwdForm.confirmPassword) && pwdForm.newPassword !== pwdForm.confirmPassword,
);

const canSubmitPwd = computed(
  () =>
    Boolean(pwdForm.currentPassword) &&
    pwdStrength.value.valid &&
    pwdForm.newPassword === pwdForm.confirmPassword,
);

const scopeTags = computed(() => {
  const u = adminUser.value;
  if (!u || u.role === 'super_admin' || u.scopeType === 'all') {
    return ['全部城市与线路'];
  }
  if (u.scopeType === 'cities') {
    if (!u.allowedCities?.length) return ['未分配城市'];
    return u.allowedCities.map((code) => store.cities.find((c) => c.code === code)?.name ?? code);
  }
  if (!u.allowedLines?.length) return ['未分配线路'];
  return u.allowedLines;
});

async function loadMySessions() {
  const res = await fetch('/api/admin/sessions/mine');
  if (res.ok) {
    mySessions.value = (await res.json()) as MySessionItem[];
  }
}

async function loadRoles() {
  if (!canManageAdmins.value && !canManageRoles.value) return;
  const res = await fetch('/api/admin/roles');
  if (res.ok) {
    roles.value = (await res.json()) as RoleCatalogItem[];
  }
}

async function hydrateAuthenticated() {
  if (!adminUser.value || adminUser.value.mustChangePassword) return;
  await Promise.all([loadMySessions(), loadRoles()]);
}

async function checkAuth() {
  checkingAuth.value = true;
  try {
    await store.fetchCurrentAdmin(true);
    await hydrateAuthenticated();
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
    const body = await safeReadJson<{ admin?: AdminSessionUser; error?: string }>(res);
    if (!res.ok || !body?.admin) {
      loginError.value = body?.error || `登录失败 (${res.status})`;
      await captchaFieldRef.value?.refresh(true);
      return;
    }
    store.setAdminUser(body.admin);
    loginForm.password = '';
    loginForm.captchaCode = '';
    await store.fetchCurrentAdmin(true);
    await hydrateAuthenticated();
  } catch (err) {
    loginError.value = err instanceof Error ? err.message : '网络请求失败';
  } finally {
    loggingIn.value = false;
  }
}

async function logout() {
  await store.logoutAdmin();
  mySessions.value = [];
  roles.value = [];
  activeTab.value = 'profile';
}

async function revokeMySession(sessionId: number) {
  const res = await fetch(`/api/admin/sessions/${sessionId}`, { method: 'DELETE' });
  if (res.ok) {
    await loadMySessions();
  }
}

async function submitChangePassword() {
  if (!canSubmitPwd.value || submittingPwd.value) return;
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
    const body = await safeReadJson<{ error?: string; revokedOtherSessions?: number }>(res);
    if (!res.ok) {
      pwdErr.value = true;
      pwdMsg.value = body?.error || `修改失败 (${res.status})`;
      return;
    }
    pwdMsg.value = `密码已更新，已下线其他 ${body?.revokedOtherSessions ?? 0} 台设备`;
    pwdForm.currentPassword = '';
    pwdForm.newPassword = '';
    pwdForm.confirmPassword = '';
    await store.fetchCurrentAdmin(true);
    await hydrateAuthenticated();
  } catch (err) {
    pwdErr.value = true;
    pwdMsg.value = err instanceof Error ? err.message : '网络请求失败';
  } finally {
    submittingPwd.value = false;
  }
}

onMounted(checkAuth);
</script>
