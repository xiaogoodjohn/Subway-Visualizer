<template>
  <div class="min-h-screen flex flex-col justify-between p-4 sm:p-8 canvas-grid-bg">
    <!-- Top Bar -->
    <header class="max-w-5xl w-full mx-auto flex items-center justify-between gap-3">
      <div class="flex items-center gap-2.5">
        <img src="/tjmetro_logo.png" alt="Logo" class="w-8 h-8 rounded-md object-contain" />
        <span class="font-semibold text-sm sm:text-base tracking-tight">中国地铁配线与施工进度</span>
      </div>
      <div class="flex items-center gap-2">
        <router-link
          to="/submit"
          class="fluent-btn rounded-lg px-3 py-1.5 text-xs sm:text-sm no-underline inline-flex items-center gap-1.5"
        >
          <Send class="w-3.5 h-3.5" />
          <span>提交进度</span>
        </router-link>
        <router-link
          to="/admin"
          class="fluent-btn rounded-lg px-3 py-1.5 text-xs sm:text-sm no-underline inline-flex items-center gap-1.5"
        >
          <ShieldCheck class="w-3.5 h-3.5" />
          <span>后台维护</span>
        </router-link>
        <button
          type="button"
          class="fluent-btn rounded-lg px-3 py-1.5 text-xs sm:text-sm cursor-pointer inline-flex items-center gap-1.5"
          @click="store.cycleTheme()"
          title="切换主题：浅色 / 深色 / 高对比度"
        >
          <Moon v-if="store.theme === 'dark'" class="w-3.5 h-3.5" />
          <Contrast v-else-if="store.theme === 'high-contrast'" class="w-3.5 h-3.5" />
          <Sun v-else class="w-3.5 h-3.5" />
          <span>{{ themeLabel }}</span>
        </button>
      </div>
    </header>

    <!-- Main Hero + Overview -->
    <main class="max-w-5xl w-full mx-auto my-8 space-y-6">
      <!-- Hero with decorative 45-degree schematic SVG backdrop -->
      <section class="fluent-card rounded-2xl p-6 sm:p-10 text-center space-y-4 relative overflow-hidden">
        <svg
          class="absolute inset-0 w-full h-full pointer-events-none opacity-[0.07]"
          viewBox="0 0 900 280"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <g stroke="var(--fluent-accent)" stroke-width="3" fill="none" stroke-linecap="round">
            <line x1="20" y1="115" x2="880" y2="115" />
            <line x1="20" y1="145" x2="880" y2="145" />
            <line x1="200" y1="115" x2="230" y2="145" />
            <line x1="200" y1="145" x2="230" y2="115" />
            <polyline points="420,130 450,130 480,70 610,70" />
            <polyline points="620,145 660,185 830,185" stroke-dasharray="8 6" />
          </g>
          <g fill="var(--fluent-accent)">
            <circle cx="140" cy="130" r="9" />
            <circle cx="340" cy="130" r="9" />
            <circle cx="560" cy="130" r="9" />
            <circle cx="760" cy="130" r="9" />
          </g>
        </svg>

        <div class="relative z-10 space-y-4">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--fluent-border-strong)] text-xs font-medium text-[var(--fluent-text-secondary)]">
            <TrainFront class="w-3.5 h-3.5 text-[var(--fluent-accent)]" />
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
              <span>进入线路视图</span>
              <ArrowRight class="w-4 h-4" />
            </router-link>
            <router-link
              to="/map/tianjin/lineZ4"
              class="fluent-btn rounded-lg px-5 py-2.5 text-sm sm:text-base no-underline"
            >
              查看天津 Z4 线施工进度
            </router-link>
          </div>
        </div>
      </section>

      <!-- Overview Stats & City Line Matrix -->
      <section v-if="overview" class="space-y-5">
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div class="fluent-card rounded-xl p-4">
            <div class="text-xs text-[var(--fluent-text-secondary)] flex items-center gap-1.5">
              <Building2 class="w-3.5 h-3.5" />
              <span>已收录城市</span>
            </div>
            <div class="text-2xl font-bold mt-1 tabular-nums">{{ overview.cityCount }}</div>
          </div>
          <div class="fluent-card rounded-xl p-4">
            <div class="text-xs text-[var(--fluent-text-secondary)] flex items-center gap-1.5">
              <RouteIcon class="w-3.5 h-3.5" />
              <span>已收录线路</span>
            </div>
            <div class="text-2xl font-bold mt-1 tabular-nums">{{ overview.lineCount }}</div>
          </div>
          <div class="fluent-card rounded-xl p-4">
            <div class="text-xs text-[var(--fluent-text-secondary)] flex items-center gap-1.5">
              <MapPin class="w-3.5 h-3.5" />
              <span>追踪车站总数</span>
            </div>
            <div class="text-2xl font-bold mt-1 tabular-nums">{{ overview.totalStations ?? '-' }}</div>
          </div>
          <div class="fluent-card rounded-xl p-4">
            <div class="text-xs text-[var(--fluent-text-secondary)] flex items-center gap-1.5">
              <Activity class="w-3.5 h-3.5" />
              <span>记录工程动态</span>
            </div>
            <div class="text-2xl font-bold mt-1 tabular-nums">
              {{ overview.milestoneCount ?? overview.recentMilestones.length }}
            </div>
          </div>
        </div>

        <!-- City-grouped Line Progress Matrix -->
        <div v-if="overview.cities?.length" class="fluent-card rounded-xl p-5 space-y-4">
          <div class="flex items-center justify-between">
            <h2 class="text-sm font-semibold text-[var(--fluent-text-secondary)] m-0">城市线路进度总览</h2>
            <span class="text-xs text-[var(--fluent-text-secondary)]">点击任意线路直达配线图</span>
          </div>

          <div class="space-y-4">
            <div v-for="city in overview.cities" :key="city.code" class="space-y-2">
              <div class="flex items-center gap-2">
                <img
                  v-if="city.logoUrl"
                  :src="city.logoUrl"
                  :alt="city.name"
                  class="h-5 w-auto rounded bg-white px-1 object-contain border border-black/10"
                />
                <span class="text-xs font-semibold">{{ city.name }}</span>
                <span class="text-[11px] text-[var(--fluent-text-secondary)]">({{ city.lines.length }} 条)</span>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                <router-link
                  v-for="l in city.lines"
                  :key="`${city.code}-${l.code}`"
                  :to="`/map/${city.code}/${l.code}`"
                  class="p-3 rounded-xl border border-[var(--fluent-border)] hover:bg-[var(--fluent-surface-hover)] no-underline text-[var(--fluent-text-primary)] space-y-2 transition-colors"
                >
                  <div class="flex items-center justify-between gap-2">
                    <div class="flex items-center gap-2 min-w-0">
                      <span class="w-2.5 h-2.5 rounded-full shrink-0" :style="{ backgroundColor: l.lineColor }" />
                      <span class="font-semibold text-xs truncate">{{ l.name }}</span>
                    </div>
                    <span class="text-xs font-bold tabular-nums" :style="{ color: l.lineColor }">
                      估算 {{ l.statusSummary.completionPercent }}%
                    </span>
                  </div>
                  <div class="w-full h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                    <div
                      class="h-full rounded-full"
                      :style="{ width: `${l.statusSummary.completionPercent}%`, backgroundColor: l.lineColor }"
                    />
                  </div>
                  <div class="text-[11px] text-[var(--fluent-text-secondary)] flex justify-between">
                    <span>运营 {{ l.statusSummary.operatingStations }}/{{ l.statusSummary.totalStations }} 站</span>
                    <span>{{ l.updatedAt.slice(0, 10) }}</span>
                  </div>
                </router-link>
              </div>
            </div>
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
                <div class="text-xs text-[var(--fluent-text-secondary)] shrink-0 tabular-nums">
                  估算进度 {{ l.statusSummary.completionPercent }}%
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
import {
  Activity,
  ArrowRight,
  Building2,
  Contrast,
  MapPin,
  Moon,
  Route as RouteIcon,
  Send,
  ShieldCheck,
  Sun,
  TrainFront,
} from 'lucide-vue-next';
import { useAppStore } from '../stores/app';

interface OverviewResponse {
  cityCount: number;
  lineCount: number;
  totalStations?: number;
  milestoneCount?: number;
  approvedSubmissionCount?: number;
  cities?: Array<{
    code: string;
    name: string;
    logoUrl?: string | null;
    lines: Array<{
      id: number;
      code: string;
      name: string;
      lineColor: string;
      updatedAt: string;
      statusSummary: {
        completionPercent: number;
        totalStations: number;
        operatingStations: number;
      };
    }>;
  }>;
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
  if (store.theme === 'dark') return '深色';
  if (store.theme === 'high-contrast') return '高对比';
  return '浅色';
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
