<template>
  <div class="h-screen w-screen flex flex-col overflow-hidden bg-[var(--fluent-bg-canvas)]">
    <!-- Top Header -->
    <header class="fluent-card z-30 px-3 sm:px-5 py-2.5 flex items-center justify-between gap-2 shrink-0">
      <div class="flex items-center gap-2 sm:gap-3 min-w-0">
        <router-link
          to="/"
          class="fluent-btn rounded-lg px-2.5 py-1.5 text-xs sm:text-sm no-underline shrink-0"
          title="返回首页"
        >
          ← 首页
        </router-link>

        <!-- City & Line Selectors -->
        <div class="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <select
            v-model="selectedCity"
            @change="onCityChange"
            aria-label="选择城市"
            class="fluent-btn rounded-lg px-2 sm:px-3 py-1.5 text-xs sm:text-sm cursor-pointer min-w-[82px]"
          >
            <option value="" disabled>城市</option>
            <option v-for="c in store.cities" :key="c.code" :value="c.code">
              {{ c.name }}
            </option>
          </select>

          <select
            v-model="selectedLine"
            @change="onLineChange"
            :disabled="!selectedCity"
            aria-label="选择线路"
            class="fluent-btn rounded-lg px-2 sm:px-3 py-1.5 text-xs sm:text-sm cursor-pointer min-w-[92px]"
          >
            <option value="" disabled>选择线路</option>
            <option v-for="l in availableLines" :key="l.code" :value="l.code">
              {{ l.name }}
            </option>
          </select>
        </div>
      </div>

      <!-- Station Quick Search (Desktop / Tablet) -->
      <div class="hidden md:flex items-center gap-2 max-w-xs flex-1 mx-2">
        <div class="relative w-full">
          <input
            v-model="stationQuery"
            type="text"
            placeholder="搜站名快速定位..."
            class="w-full rounded-lg px-3 py-1.5 text-xs border border-[var(--fluent-border-strong)] bg-[var(--fluent-surface-solid)] text-[var(--fluent-text-primary)]"
          />
          <div
            v-if="matchedStations.length > 0"
            class="absolute left-0 right-0 top-full mt-1 fluent-card rounded-lg max-h-48 overflow-y-auto z-40 shadow-lg"
          >
            <button
              v-for="st in matchedStations"
              :key="st.id"
              type="button"
              class="w-full text-left px-3 py-2 text-xs hover:bg-[var(--fluent-surface-hover)] flex items-center justify-between cursor-pointer border-0 bg-transparent text-[var(--fluent-text-primary)]"
              @click="locateStation(st.id, st.name, st.status, st.note)"
            >
              <span>{{ st.name }}</span>
              <span class="text-[11px] text-[var(--fluent-text-secondary)]">{{ st.status }}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Right Action Buttons -->
      <div class="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          class="fluent-btn rounded-lg px-2.5 py-1.5 text-xs sm:text-sm cursor-pointer"
          @click="showLegend = true"
          title="图例与筛选"
        >
          图例
        </button>
        <button
          type="button"
          class="fluent-btn rounded-lg px-2.5 py-1.5 text-xs sm:text-sm cursor-pointer hidden sm:inline-flex"
          @click="showBackground = !showBackground"
          title="切换线路底图"
        >
          {{ showBackground ? '底图开' : '底图关' }}
        </button>
        <button
          type="button"
          class="fluent-btn rounded-lg px-2.5 py-1.5 text-xs sm:text-sm cursor-pointer"
          @click="store.cycleTheme()"
          title="切换主题"
        >
          {{ themeIcon }}
        </button>
        <button
          type="button"
          class="fluent-btn rounded-lg px-2.5 py-1.5 text-xs sm:text-sm cursor-pointer"
          :class="drawerOpen ? 'fluent-btn-primary' : ''"
          @click="drawerOpen = !drawerOpen"
        >
          详情
        </button>
      </div>
    </header>

    <!-- Main Body: Canvas + Collapsible Side Drawer -->
    <div class="flex-1 relative flex overflow-hidden">
      <!-- Visualization Canvas Area -->
      <main class="flex-1 relative overflow-hidden">
        <!-- Background Layer: either full-bleed photo + readable acrylic scrim, or crisp engineering grid -->
        <template v-if="hasActiveBackground">
          <div
            class="absolute inset-0 bg-cover bg-center bg-no-repeat pointer-events-none"
            :style="{ backgroundImage: `url(${store.currentLineDetail?.line.backgroundUrl})` }"
          />
          <div
            class="absolute inset-0 pointer-events-none"
            :class="backgroundScrimClass"
          />
        </template>
        <div
          v-else
          class="absolute inset-0 canvas-grid-bg pointer-events-none"
        />

        <div
          v-if="store.loadingLine"
          class="relative z-10 h-full flex items-center justify-center text-sm text-[var(--fluent-text-secondary)]"
        >
          正在加载配线图...
        </div>

        <div
          v-else-if="store.lineError"
          class="relative z-10 h-full flex flex-col items-center justify-center gap-3 text-sm text-[var(--fluent-text-secondary)] p-6"
        >
          <div>{{ store.lineError }}</div>
          <button type="button" class="fluent-btn rounded-lg px-4 py-1.5 cursor-pointer" @click="onLineChange">
            重试
          </button>
        </div>

        <TrackCanvas
          v-else-if="store.currentLineDetail"
          ref="canvasRef"
          class="relative z-10"
          :line-data="store.currentLineDetail.data"
          :theme="store.theme"
          :selected-entity="store.selectedEntity"
          :status-filter="store.activeStatusFilter"
          @select="handleEntitySelect"
          @zoom-change="(k) => (currentZoom = k)"
        />

        <div
          v-else
          class="relative z-10 h-full flex flex-col items-center justify-center gap-2 text-sm text-[var(--fluent-text-secondary)]"
        >
          <span class="text-4xl">🚇</span>
          <span>请在上方选择城市和线路查看配线与施工进度</span>
        </div>

        <!-- City Logo Badge (always light pill so dark city emblems stay sharp) -->
        <div
          v-if="store.currentLineDetail?.city.logoUrl"
          class="hidden sm:flex absolute top-3 right-3 z-20 rounded-xl px-3 py-1.5 items-center gap-2 pointer-events-none bg-white/95 text-[#1b1b1b] border border-black/15 shadow-sm"
        >
          <img
            :src="store.currentLineDetail.city.logoUrl"
            :alt="store.currentLineDetail.city.name"
            class="h-8 w-auto object-contain"
          />
          <span class="text-xs font-semibold">{{ store.currentLineDetail.line.name }}</span>
        </div>

        <!-- Active Filter Pill -->
        <div
          v-if="store.activeStatusFilter"
          class="absolute top-3 left-3 fluent-card rounded-full px-3 py-1 text-xs flex items-center gap-2"
        >
          <span>筛选：<strong>{{ store.activeStatusFilter }}</strong></span>
          <button
            type="button"
            class="cursor-pointer bg-transparent border-0 text-[var(--fluent-accent)] font-semibold"
            @click="store.activeStatusFilter = null"
          >
            清除
          </button>
        </div>

        <!-- Zoom Controls -->
        <div
          v-if="store.currentLineDetail"
          class="absolute bottom-4 right-4 fluent-card rounded-xl p-1 flex items-center gap-1 z-20"
        >
          <button
            type="button"
            class="fluent-btn rounded-lg w-8 h-8 flex items-center justify-center text-base cursor-pointer border-0"
            @click="canvasRef?.zoomBy(0.8)"
            aria-label="缩小"
          >
            -
          </button>
          <span class="text-xs tabular-nums w-11 text-center text-[var(--fluent-text-secondary)]">
            {{ Math.round(currentZoom * 100) }}%
          </span>
          <button
            type="button"
            class="fluent-btn rounded-lg w-8 h-8 flex items-center justify-center text-base cursor-pointer border-0"
            @click="canvasRef?.zoomBy(1.25)"
            aria-label="放大"
          >
            +
          </button>
          <button
            type="button"
            class="fluent-btn rounded-lg px-2.5 h-8 text-xs cursor-pointer border-0"
            @click="canvasRef?.fitToView()"
          >
            全线
          </button>
        </div>
      </main>

      <!-- Desktop Side Drawer / Mobile Bottom Sheet -->
      <aside
        v-if="drawerOpen && store.currentLineDetail"
        class="fluent-card fixed md:static bottom-0 left-0 right-0 md:w-88 lg:w-96 max-h-[62vh] md:max-h-none md:h-full z-30 rounded-t-2xl md:rounded-none border-t md:border-t-0 md:border-l border-[var(--fluent-border)] flex flex-col overflow-hidden"
      >
        <div class="px-4 py-3 border-b border-[var(--fluent-border)] flex items-center justify-between">
          <div>
            <h3 class="text-sm font-semibold m-0">
              {{ store.currentLineDetail.city.name }}地铁{{ store.currentLineDetail.line.name }}
            </h3>
            <div class="text-[11px] text-[var(--fluent-text-secondary)] mt-0.5">
              更新于 {{ formatDate(store.currentLineDetail.line.updatedAt) }}
            </div>
          </div>
          <button
            type="button"
            class="fluent-btn rounded-md px-2 py-1 text-xs cursor-pointer"
            @click="drawerOpen = false"
          >
            收起
          </button>
        </div>

        <div class="flex-1 overflow-y-auto p-4 space-y-4 text-sm">
          <!-- Mobile station search inside drawer -->
          <div class="md:hidden">
            <input
              v-model="stationQuery"
              type="text"
              placeholder="搜站名快速定位..."
              class="w-full rounded-lg px-3 py-1.5 text-xs border border-[var(--fluent-border-strong)] bg-[var(--fluent-surface-solid)] text-[var(--fluent-text-primary)]"
            />
            <div v-if="matchedStations.length > 0" class="mt-1 space-y-1">
              <button
                v-for="st in matchedStations"
                :key="st.id"
                type="button"
                class="w-full text-left px-2.5 py-1.5 rounded border border-[var(--fluent-border)] text-xs flex justify-between cursor-pointer bg-transparent text-[var(--fluent-text-primary)]"
                @click="locateStation(st.id, st.name, st.status, st.note)"
              >
                <span>{{ st.name }}</span>
                <span class="text-[var(--fluent-text-secondary)]">{{ st.status }}</span>
              </button>
            </div>
          </div>

          <!-- Completion Progress Summary -->
          <div class="p-3 rounded-xl border border-[var(--fluent-border)] space-y-2">
            <div class="flex items-center justify-between text-xs">
              <span class="text-[var(--fluent-text-secondary)]">全线综合工程进度</span>
              <span class="font-bold text-[var(--fluent-accent)]">
                {{ store.currentLineDetail.line.statusSummary.completionPercent }}%
              </span>
            </div>
            <div class="w-full h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
              <div
                class="h-full rounded-full bg-[var(--fluent-accent)] transition-all duration-300"
                :style="{ width: `${store.currentLineDetail.line.statusSummary.completionPercent}%` }"
              />
            </div>
            <div class="flex justify-between text-[11px] text-[var(--fluent-text-secondary)]">
              <span>
                车站运营 {{ store.currentLineDetail.line.statusSummary.operatingStations }}/{{ store.currentLineDetail.line.statusSummary.totalStations }}
              </span>
              <span>
                区间运营 {{ store.currentLineDetail.line.statusSummary.operatingSegments }}/{{ store.currentLineDetail.line.statusSummary.totalSegments }}
              </span>
            </div>
          </div>

          <!-- Selected Entity Card -->
          <div
            v-if="store.selectedEntity"
            class="p-3.5 rounded-xl border-2 border-[var(--fluent-accent)] space-y-2"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="font-semibold text-sm">{{ store.selectedEntity.label }}</span>
              <span
                class="px-2 py-0.5 rounded-full text-[11px] font-medium text-white"
                :style="{ backgroundColor: getStatusColor(store.selectedEntity.status, store.theme) }"
              >
                {{ store.selectedEntity.status }}
              </span>
            </div>
            <p v-if="store.selectedEntity.note" class="text-xs text-[var(--fluent-text-secondary)] m-0">
              {{ store.selectedEntity.note }}
            </p>
            <div class="pt-1">
              <router-link
                :to="submitTargetRoute"
                class="text-xs font-medium text-[var(--fluent-accent)] no-underline hover:underline"
              >
                提交该处施工进度更新 →
              </router-link>
            </div>
          </div>

          <!-- Real Milestones Timeline -->
          <div class="space-y-2.5">
            <h4 class="text-xs font-semibold uppercase tracking-wider text-[var(--fluent-text-secondary)] m-0">
              施工进度记录
            </h4>
            <div
              v-if="store.currentLineDetail.milestones.length === 0"
              class="text-xs text-[var(--fluent-text-secondary)]"
            >
              暂无工程动态记录
            </div>
            <div v-else class="space-y-2">
              <button
                v-for="m in store.currentLineDetail.milestones"
                :key="m.id"
                type="button"
                class="w-full text-left p-3 rounded-lg border border-[var(--fluent-border)] hover:bg-[var(--fluent-surface-hover)] cursor-pointer bg-transparent text-[var(--fluent-text-primary)]"
                @click="focusMilestone(m.targetId)"
              >
                <div class="text-[11px] text-[var(--fluent-text-secondary)] mb-1">{{ m.eventDate }}</div>
                <div class="text-xs font-medium leading-relaxed">{{ m.title }}</div>
              </button>
            </div>
          </div>
        </div>
      </aside>
    </div>

    <LegendPanel
      :visible="showLegend"
      :theme="store.theme"
      :active-filter="store.activeStatusFilter"
      @close="showLegend = false"
      @toggle-filter="toggleFilter"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { getStatusColor } from '@subway/shared';
import { useAppStore, type SelectedEntity } from '../stores/app';
import TrackCanvas from '../components/canvas/TrackCanvas.vue';
import LegendPanel from '../components/panels/LegendPanel.vue';

const route = useRoute();
const router = useRouter();
const store = useAppStore();

const canvasRef = ref<InstanceType<typeof TrackCanvas> | null>(null);
const selectedCity = ref('');
const selectedLine = ref('');
const currentZoom = ref(1);
const showLegend = ref(false);
const showBackground = ref(false);
const drawerOpen = ref(window.innerWidth >= 1024);
const stationQuery = ref('');

const themeIcon = computed(() => {
  if (store.theme === 'dark') return '🌙';
  if (store.theme === 'high-contrast') return '◐';
  return '☀️';
});

const availableLines = computed(() => {
  const city = store.cities.find((c) => c.code === selectedCity.value);
  return city?.lines ?? [];
});

const hasActiveBackground = computed(() => {
  return Boolean(showBackground.value && store.currentLineDetail?.line.backgroundUrl);
});

const backgroundScrimClass = computed(() => {
  if (store.theme === 'high-contrast') return 'bg-black/92';
  if (store.theme === 'dark') return 'bg-[#141414]/80 backdrop-blur-[6px]';
  return 'bg-white/74 backdrop-blur-[6px]';
});

const matchedStations = computed(() => {
  const q = stationQuery.value.trim().toLowerCase();
  if (!q || !store.currentLineDetail) return [];
  return store.currentLineDetail.data.stations
    .filter((s) => !s.hide && s.name.toLowerCase().includes(q))
    .slice(0, 8);
});

const submitTargetRoute = computed(() => {
  const sel = store.selectedEntity;
  if (!sel || !selectedCity.value || !selectedLine.value) return '/submit';
  return `/submit?city=${selectedCity.value}&line=${selectedLine.value}&targetType=${sel.entityKind}&targetId=${sel.entityId}`;
});

function formatDate(iso: string): string {
  return iso.slice(0, 10);
}

function handleEntitySelect(entity: SelectedEntity) {
  store.selectedEntity = entity;
  drawerOpen.value = true;
}

function locateStation(id: string, name: string, status: string, note?: string) {
  stationQuery.value = '';
  canvasRef.value?.zoomToStation(id);
  store.selectedEntity = {
    entityKind: 'station',
    entityId: id,
    label: name,
    status,
    note,
  };
}

function focusMilestone(targetId?: string | null) {
  if (targetId) {
    canvasRef.value?.zoomToStation(targetId);
  }
}

function toggleFilter(status: string) {
  store.activeStatusFilter = store.activeStatusFilter === status ? null : status;
}

async function onCityChange() {
  const lines = availableLines.value;
  if (lines.length > 0) {
    selectedLine.value = lines[0].code;
    await router.push(`/map/${selectedCity.value}/${selectedLine.value}`);
  } else {
    selectedLine.value = '';
    store.currentLineDetail = null;
  }
}

async function onLineChange() {
  if (selectedCity.value && selectedLine.value) {
    await router.push(`/map/${selectedCity.value}/${selectedLine.value}`);
  }
}

async function syncFromRoute() {
  const paramCity = (route.params.city as string) || '';
  const paramLine = (route.params.line as string) || '';

  if (paramCity && paramLine) {
    selectedCity.value = paramCity;
    selectedLine.value = paramLine;
    await store.fetchLineDetail(paramCity, paramLine);
    return;
  }

  const savedCity = localStorage.getItem('subway-last-city') || 'tianjin';
  const savedLine = localStorage.getItem('subway-last-line') || 'line1';
  const validCity = store.cities.find((c) => c.code === savedCity) ?? store.cities[0];
  if (validCity && validCity.lines.length > 0) {
    const validLine =
      validCity.lines.find((l) => l.code === savedLine) ?? validCity.lines[0];
    await router.replace(`/map/${validCity.code}/${validLine.code}`);
  }
}

onMounted(async () => {
  await store.fetchCities();
  await syncFromRoute();
});

watch(
  () => [route.params.city, route.params.line],
  async ([nextCity, nextLine]) => {
    if (nextCity && nextLine) {
      selectedCity.value = nextCity as string;
      selectedLine.value = nextLine as string;
      await store.fetchLineDetail(selectedCity.value, selectedLine.value);
    }
  },
);
</script>
