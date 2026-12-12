<template>
  <div class="min-h-screen flex flex-col justify-between p-4 sm:p-8 canvas-grid-bg">
    <!-- Top Bar -->
    <header class="max-w-5xl w-full mx-auto flex items-center justify-between gap-3">
      <div class="flex items-center gap-2.5">
        <img src="/tjmetro_logo.png" alt="Logo" class="w-8 h-8 rounded-md object-contain" />
        <span class="font-semibold text-sm sm:text-base tracking-tight">中国地铁配线与施工进度</span>
      </div>
      <div class="flex items-center gap-2">
        <router-link to="/submit" class="fluent-btn rounded-lg px-3 py-1.5 text-xs sm:text-sm no-underline">
          提交进度
        </router-link>
        <router-link to="/admin" class="fluent-btn rounded-lg px-3 py-1.5 text-xs sm:text-sm no-underline">
          后台维护
        </router-link>
        <button
          type="button"
          class="fluent-btn rounded-lg px-3 py-1.5 text-xs sm:text-sm cursor-pointer"
          @click="store.cycleTheme()"
          title="切换主题：浅色 / 深色 / 高对比度"
        >
          {{ themeLabel }}
        </button>
      </div>
    </header>

    <!-- Main Hero + Overview -->
    <main class="max-w-5xl w-full mx-auto my-8 space-y-6">
      <section class="fluent-card rounded-2xl p-6 sm:p-10 text-center space-y-4">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--fluent-border-strong)] text-xs font-medium text-[var(--fluent-text-secondary)]">
          <span>工程级 45° 配线图引擎</span>
          <span>·</span>
          <span>多端自适应</span>
        </div>
        <h1 class="text-2xl sm:text-4xl font-bold tracking-tight m-0">
          中国地铁配线与施工进度可视化
        </h1>
        <p class="text-sm sm:text-base text-[var(--fluent-text-secondary)] max-w-2xl mx-auto leading-relaxed">
          精确呈现上下行正线、单/交叉渡线、折返停车线、存车引出线及车辆段接驳关系，实时追踪各站与区间的土建、盾构、铺轨及开通状态。
        </p>
        <div class="pt-2 flex flex-wrap items-center justify-center gap-3">
          <router-link
            to="/map/tianjin/line1"
            class="fluent-btn-primary rounded-lg px-6 py-2.5 text-sm sm:text-base no-underline inline-flex items-center gap-2"
          >
            进入线路视图
            <span aria-hidden="true">→</span>
          </router-link>
          <router-link
            to="/map/tianjin/lineZ4"
            class="fluent-btn rounded-lg px-5 py-2.5 text-sm sm:text-base no-underline"
          >
            查看天津 Z4 线施工进度
          </router-link>
        </div>
      </section>

      <!-- Overview Stats & Quick Line Cards -->
      <section v-if="overview" class="space-y-4">
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div class="fluent-card rounded-xl p-4">
            <div class="text-xs text-[var(--fluent-text-secondary)]">已收录城市</div>
            <div class="text-2xl font-bold mt-1">{{ overview.cityCount }}</div>
          </div>
          <div class="fluent-card rounded-xl p-4">
            <div class="text-xs text-[var(--fluent-text-secondary)]">已收录线路</div>
            <div class="text-2xl font-bold mt-1">{{ overview.lineCount }}</div>
          </div>
          <div class="fluent-card rounded-xl p-4 col-span-2 flex items-center justify-between gap-4">
            <div>
              <div class="text-xs text-[var(--fluent-text-secondary)]">架构模式</div>
              <div class="text-sm font-semibold mt-1">前后端分离 · SQLite 单库 · 支持 3 套主题</div>
            </div>
            <span class="text-2xl" aria-hidden="true">🚇</span>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="fluent-card rounded-xl p-5 space-y-3">
            <h2 class="text-sm font-semibold text-[var(--fluent-text-secondary)] m-0">最近更新线路</h2>
            <div class="space-y-2">
              <router-link
                v-for="l in overview.recentLines"
                :key="`${l.cityCode}-${l.code}`"
                :to="`/map/${l.cityCode}/${l.code}`"
                class="flex items-center justify-between p-2.5 rounded-lg border border-[var(--fluent-border)] hover:bg-[var(--fluent-surface-hover)] no-underline text-[var(--fluent-text-primary)]"
              >
                <div class="flex items-center gap-2.5 min-w-0">
                  <span
                    class="w-3 h-3 rounded-full shrink-0"
                    :style="{ backgroundColor: l.lineColor }"
                  />
                  <span class="font-medium text-sm truncate">{{ l.cityName }} · {{ l.name }}</span>
                </div>
                <div class="text-xs text-[var(--fluent-text-secondary)] shrink-0">
                  综合进度 {{ l.statusSummary.completionPercent }}%
                </div>
              </router-link>
            </div>
          </div>

          <div class="fluent-card rounded-xl p-5 space-y-3">
            <h2 class="text-sm font-semibold text-[var(--fluent-text-secondary)] m-0">近期工程动态</h2>
            <div class="space-y-2.5">
              <router-link
                v-for="m in overview.recentMilestones"
                :key="m.id"
                :to="`/map/${m.cityCode}/${m.lineCode}`"
                class="block p-2.5 rounded-lg border border-[var(--fluent-border)] hover:bg-[var(--fluent-surface-hover)] no-underline text-[var(--fluent-text-primary)]"
              >
                <div class="flex items-center justify-between text-[11px] text-[var(--fluent-text-secondary)] mb-1">
                  <span>{{ m.cityName }} {{ m.lineName }}</span>
                  <span>{{ m.eventDate }}</span>
                </div>
                <div class="text-xs sm:text-sm font-medium leading-snug">{{ m.title }}</div>
              </router-link>
            </div>
          </div>
        </div>
      </section>
    </main>

    <footer class="max-w-5xl w-full mx-auto text-center text-xs text-[var(--fluent-text-secondary)]">
      支持电脑、平板与手机自适应浏览 · Fluent 浅色 / 深色 / 高对比度三主题切换
    </footer>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useAppStore } from '../stores/app';

interface OverviewResponse {
  cityCount: number;
  lineCount: number;
  recentLines: Array<{
    id: number;
    cityCode: string;
    cityName: string;
    code: string;
    name: string;
    lineColor: string;
    statusSummary: { completionPercent: number };
  }>;
  recentMilestones: Array<{
    id: number;
    eventDate: string;
    title: string;
    cityCode: string;
    cityName: string;
    lineCode: string;
    lineName: string;
  }>;
}

const store = useAppStore();
const overview = ref<OverviewResponse | null>(null);

const themeLabel = computed(() => {
  if (store.theme === 'dark') return '🌙 深色';
  if (store.theme === 'high-contrast') return '◐ 高对比';
  return '☀️ 浅色';
});

onMounted(async () => {
  try {
    const res = await fetch('/api/overview');
    if (res.ok) {
      overview.value = (await res.json()) as OverviewResponse;
    }
  } catch {
    // Graceful fallback if API offline during static preview
  }
});
</script>
