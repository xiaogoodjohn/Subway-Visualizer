<template>
  <div class="min-h-screen canvas-grid-bg p-4 sm:p-6">
    <div class="max-w-7xl mx-auto space-y-5">
      <!-- Top Admin Header -->
      <header class="fluent-card rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <router-link to="/map" class="fluent-btn rounded-lg px-3 py-1.5 text-xs sm:text-sm no-underline">
            ← 返回线路图
          </router-link>
          <router-link to="/" class="fluent-btn rounded-lg px-3 py-1.5 text-xs sm:text-sm no-underline">
            首页
          </router-link>
          <h1 class="text-base sm:text-lg font-bold m-0 ml-1">线路维护与配线工作台</h1>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            class="fluent-btn rounded-lg px-3 py-1.5 text-xs sm:text-sm cursor-pointer"
            @click="store.cycleTheme()"
          >
            {{ themeLabel }}
          </button>
          <button
            v-if="adminUser"
            type="button"
            class="fluent-btn rounded-lg px-3 py-1.5 text-xs sm:text-sm cursor-pointer"
            @click="logout"
          >
            退出 ({{ adminUser.username }})
          </button>
        </div>
      </header>

      <!-- Checking session -->
      <div v-if="checkingAuth" class="fluent-card rounded-2xl p-10 text-center text-sm text-[var(--fluent-text-secondary)]">
        正在校验管理员登录状态...
      </div>

      <!-- Login Gate -->
      <div v-else-if="!adminUser" class="max-w-md mx-auto pt-8">
        <form class="fluent-card rounded-2xl p-6 sm:p-8 space-y-4" @submit.prevent="login">
          <div>
            <h2 class="text-lg font-bold m-0">管理员登录</h2>
            <p class="text-xs text-[var(--fluent-text-secondary)] mt-1 mb-0">
              登录后可维护城市/线路、使用可视化配线编辑器及审核网友提交进度。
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
            本地默认测试账号：<code>admin</code> / <code>admin123</code>（线上部署请通过环境变量修改）
          </div>
        </form>
      </div>

      <!-- Authenticated Workspace -->
      <template v-else>
        <nav class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            class="rounded-xl px-4 py-2 text-xs sm:text-sm cursor-pointer"
            :class="activeTab === 'cities' ? 'fluent-btn-primary' : 'fluent-btn'"
            @click="activeTab = 'cities'"
          >
            城市与线路管理
          </button>
          <button
            type="button"
            class="rounded-xl px-4 py-2 text-xs sm:text-sm cursor-pointer"
            :class="activeTab === 'editor' ? 'fluent-btn-primary' : 'fluent-btn'"
            @click="activeTab = 'editor'"
          >
            可视化配线编辑器
          </button>
          <button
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
        </nav>

        <AdminCitiesLinesTab
          v-if="activeTab === 'cities'"
          @open-editor="openEditorForLine"
          @refresh-public="store.fetchCities()"
        />
        <AdminTrackEditorTab
          v-else-if="activeTab === 'editor'"
          :initial-city="editorTarget.city"
          :initial-line="editorTarget.line"
          @refresh-public="store.fetchCities()"
        />
        <AdminSubmissionsTab
          v-else
          @pending-count="(n) => (pendingCount = n)"
          @refresh-public="store.fetchCities()"
        />
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useAppStore } from '../stores/app';
import AdminCitiesLinesTab from '../components/admin/AdminCitiesLinesTab.vue';
import AdminTrackEditorTab from '../components/admin/AdminTrackEditorTab.vue';
import AdminSubmissionsTab from '../components/admin/AdminSubmissionsTab.vue';

const store = useAppStore();
const checkingAuth = ref(true);
const adminUser = ref<{ id: number; username: string; role: string } | null>(null);
const loginError = ref<string | null>(null);
const activeTab = ref<'cities' | 'editor' | 'submissions'>('cities');
const pendingCount = ref(0);

const editorTarget = reactive({
  city: 'tianjin',
  line: 'line1',
});

const loginForm = reactive({
  username: 'admin',
  password: '',
});

const themeLabel = computed(() => {
  if (store.theme === 'dark') return '🌙 深色';
  if (store.theme === 'high-contrast') return '◐ 高对比';
  return '☀️ 浅色';
});

async function checkMe() {
  checkingAuth.value = true;
  try {
    const res = await fetch('/api/admin/me');
    if (res.ok) {
      const body = await res.json();
      adminUser.value = body.authenticated ? body.admin : null;
      if (adminUser.value) {
        const subRes = await fetch('/api/admin/submissions?status=pending');
        if (subRes.ok) {
          const list = await subRes.json();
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
  adminUser.value = body.admin;
  await checkMe();
}

async function logout() {
  await fetch('/api/admin/logout', { method: 'POST' });
  adminUser.value = null;
}

function openEditorForLine(cityCode: string, lineCode: string) {
  editorTarget.city = cityCode;
  editorTarget.line = lineCode;
  activeTab.value = 'editor';
}

onMounted(checkMe);
</script>
