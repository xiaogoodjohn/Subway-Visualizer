<template>
  <div class="min-h-screen flex flex-col fluent-mica-canvas text-[var(--fluent-text-primary)]">
    <SiteHeader />

    <main class="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-8 py-8 sm:py-10 space-y-6">
      <!-- Page Header + Integrated Telemetry Strip -->
      <header class="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div class="space-y-1.5">
          <p class="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--fluent-text-secondary)] m-0">
            LINE DIRECTORY
          </p>
          <h1 class="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--fluent-text-primary)] m-0">
            全部线路目录
          </h1>
          <p class="text-xs sm:text-sm text-[var(--fluent-text-secondary)] m-0">
            按城市、建设阶段与拓扑结构浏览全网已收录线路及进度估算。
          </p>
        </div>

        <div
          v-if="cities.length > 0 && activeCity"
          class="fluent-layer-1 rounded-xl px-4 py-2.5 inline-flex flex-wrap items-center gap-y-2 divide-x divide-[var(--fluent-stroke-subtle)] text-xs self-start lg:self-auto"
        >
          <div class="pr-4 flex items-center gap-2">
            <img
              v-if="sanitizeAssetUrl(activeCity.logoUrl)"
              :src="sanitizeAssetUrl(activeCity.logoUrl)!"
              :alt="activeCity.name"
              class="w-4 h-4 rounded-full bg-white object-contain border border-black/10 shrink-0"
            />
            <span class="font-semibold text-sm text-[var(--fluent-text-primary)]">
              {{ activeCity.name }}
            </span>
          </div>
          <div class="px-4 flex items-baseline gap-1.5">
            <span class="text-[var(--fluent-text-secondary)]">线路</span>
            <span class="font-semibold tabular-nums text-sm text-[var(--fluent-text-primary)]">
              {{ scopedStats.lineCount }}
            </span>
          </div>
          <div class="px-4 flex items-baseline gap-1.5">
            <span class="text-[var(--fluent-text-secondary)]">已开通 / 总站</span>
            <span class="font-semibold tabular-nums text-sm text-[var(--fluent-text-primary)]">
              {{ scopedStats.operatingStations }} / {{ scopedStats.totalStations }}
            </span>
          </div>
          <div class="pl-4 flex items-baseline gap-1.5">
            <span class="text-[var(--fluent-text-secondary)]">全线运营</span>
            <span class="font-semibold tabular-nums text-sm text-[var(--fluent-text-primary)]">
              {{ scopedStats.fullOperatingLines }}
            </span>
          </div>
        </div>
      </header>

      <!-- Sticky Fluent Control Panel -->
      <section
        class="fluent-layer-1 rounded-2xl p-3 sm:p-4 space-y-3 sticky top-[62px] z-20 backdrop-blur-xl"
        :style="store.theme === 'high-contrast' ? 'backdrop-filter: none; -webkit-backdrop-filter: none; background-color: #000000;' : ''"
        aria-label="线路筛选与视图控制"
      >
        <!-- Row 1: City Fluent Pivot -->
        <div
          class="flex items-center gap-1 overflow-x-auto border-b border-[var(--fluent-stroke-subtle)] pb-1"
          role="tablist"
          aria-label="按城市筛选"
        >
          <button
            v-for="city in cities"
            :key="city.code"
            type="button"
            role="tab"
            :aria-selected="activeCityCode === city.code"
            class="fluent-pivot-tab rounded-t-lg px-3.5 py-2 text-xs sm:text-[13px] cursor-pointer border-0 bg-transparent inline-flex items-center gap-2 shrink-0"
            @click="selectedCity = city.code"
          >
            <img
              v-if="sanitizeAssetUrl(city.logoUrl)"
              :src="sanitizeAssetUrl(city.logoUrl)!"
              :alt="city.name"
              class="w-4 h-4 rounded-full bg-white object-contain border border-black/10 shrink-0"
            />
            <span>{{ city.name }}</span>
            <span class="text-[11px] tabular-nums opacity-75">{{ city.lines.length }}</span>
          </button>
        </div>

        <!-- Row 2: Search, Status, Topology, Sort, View Mode -->
        <div class="flex flex-col xl:flex-row xl:items-center justify-between gap-2.5">
          <div class="flex flex-wrap items-center gap-2">
            <!-- Fluent SearchBox -->
            <div class="fluent-search-box rounded-lg flex items-center gap-2 px-3 h-9 w-full sm:w-60">
              <Search class="w-3.5 h-3.5 text-[var(--fluent-text-secondary)] shrink-0" />
              <input
                v-model.trim="searchQuery"
                type="search"
                placeholder="搜索线路名、代码或城市..."
                aria-label="搜索线路名、代码或城市"
                class="w-full bg-transparent border-0 outline-none text-xs text-[var(--fluent-text-primary)] placeholder:text-[var(--fluent-text-secondary)] focus-visible:shadow-none"
              />
              <button
                v-if="searchQuery"
                type="button"
                aria-label="清空搜索"
                class="p-0.5 rounded text-[var(--fluent-text-secondary)] hover:text-[var(--fluent-text-primary)] bg-transparent border-0 cursor-pointer"
                @click="searchQuery = ''"
              >
                <X class="w-3.5 h-3.5" />
              </button>
            </div>

            <!-- Status Filter Segmented -->
            <div
              class="fluent-segmented rounded-lg p-0.5 inline-flex items-center gap-0.5 flex-wrap"
              role="group"
              aria-label="按运营阶段筛选"
            >
              <button
                v-for="opt in statusOptions"
                :key="opt.value"
                type="button"
                :aria-pressed="statusFilter === opt.value"
                class="rounded-md px-2.5 py-1.5 text-xs cursor-pointer border transition-colors"
                :class="
                  statusFilter === opt.value
                    ? 'bg-[var(--fluent-layer-2)] text-[var(--fluent-text-primary)] border-[var(--fluent-stroke-card)] font-medium'
                    : 'bg-transparent text-[var(--fluent-text-secondary)] border-transparent hover:text-[var(--fluent-text-primary)]'
                "
                @click="statusFilter = opt.value"
              >
                {{ opt.label }}
              </button>
            </div>

            <!-- Topology Filter Segmented -->
            <div
              class="fluent-segmented rounded-lg p-0.5 inline-flex items-center gap-0.5"
              role="group"
              aria-label="按线路拓扑筛选"
            >
              <button
                v-for="opt in topologyOptions"
                :key="opt.value"
                type="button"
                :aria-pressed="topologyFilter === opt.value"
                class="rounded-md px-2.5 py-1.5 text-xs cursor-pointer border transition-colors"
                :class="
                  topologyFilter === opt.value
                    ? 'bg-[var(--fluent-layer-2)] text-[var(--fluent-text-primary)] border-[var(--fluent-stroke-card)] font-medium'
                    : 'bg-transparent text-[var(--fluent-text-secondary)] border-transparent hover:text-[var(--fluent-text-primary)]'
                "
                @click="topologyFilter = opt.value"
              >
                {{ opt.label }}
              </button>
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-between sm:justify-end gap-2">
            <!-- Sort Selector -->
            <label class="inline-flex items-center gap-1.5 text-xs text-[var(--fluent-text-secondary)]">
              <ArrowUpDown class="w-3.5 h-3.5 shrink-0" />
              <select
                v-model="sortBy"
                aria-label="线路排序方式"
                class="fluent-input rounded-lg px-2.5 h-8 text-xs cursor-pointer"
              >
                <option value="default">默认线路序</option>
                <option value="progress-desc">进度由高到低</option>
                <option value="stations-desc">站点数由多到少</option>
                <option value="updated-desc">最近更新</option>
              </select>
            </label>

            <!-- View Mode Switcher -->
            <div
              class="fluent-segmented rounded-lg p-0.5 inline-flex items-center gap-0.5"
              role="group"
              aria-label="目录展示视图"
            >
              <button
                type="button"
                :aria-pressed="viewMode === 'grid'"
                class="rounded-md px-2.5 py-1.5 text-xs cursor-pointer border inline-flex items-center gap-1 transition-colors"
                :class="
                  viewMode === 'grid'
                    ? 'bg-[var(--fluent-layer-2)] text-[var(--fluent-text-primary)] border-[var(--fluent-stroke-card)] font-medium'
                    : 'bg-transparent text-[var(--fluent-text-secondary)] border-transparent hover:text-[var(--fluent-text-primary)]'
                "
                @click="viewMode = 'grid'"
              >
                <LayoutGrid class="w-3.5 h-3.5" />
                <span>卡片</span>
              </button>
              <button
                type="button"
                :aria-pressed="viewMode === 'table'"
                class="rounded-md px-2.5 py-1.5 text-xs cursor-pointer border inline-flex items-center gap-1 transition-colors"
                :class="
                  viewMode === 'table'
                    ? 'bg-[var(--fluent-layer-2)] text-[var(--fluent-text-primary)] border-[var(--fluent-stroke-card)] font-medium'
                    : 'bg-transparent text-[var(--fluent-text-secondary)] border-transparent hover:text-[var(--fluent-text-primary)]'
                "
                @click="viewMode = 'table'"
              >
                <List class="w-3.5 h-3.5" />
                <span>目录表</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- Error State -->
      <div
        v-if="loadError"
        class="fluent-layer-1 rounded-2xl px-5 py-4 flex flex-wrap items-center justify-between gap-3 text-sm"
        role="status"
      >
        <span class="text-[var(--fluent-text-secondary)]">{{ loadError }}</span>
        <button
          type="button"
          class="fluent-btn rounded-lg px-3.5 py-1.5 text-xs cursor-pointer inline-flex items-center gap-1.5"
          @click="loadCatalog(true)"
        >
          <RefreshCw class="w-3.5 h-3.5" />
          <span>重试</span>
        </button>
      </div>

      <!-- Loading Skeleton -->
      <div v-else-if="loading && cities.length === 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div v-for="idx in 6" :key="idx" class="fluent-layer-2 rounded-2xl p-5 space-y-3">
          <div class="h-4 w-1/3 rounded fluent-skeleton" />
          <div class="h-5 w-2/3 rounded fluent-skeleton" />
          <div class="h-1.5 w-full rounded-full fluent-skeleton" />
          <div class="h-4 w-1/2 rounded fluent-skeleton" />
        </div>
      </div>

      <!-- Directory Content -->
      <template v-else-if="filteredLines.length > 0">
        <!-- Grid View -->
        <div v-if="viewMode === 'grid'" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <article
            v-for="item in filteredLines"
            :key="`${item.cityCode}-${item.code}`"
            class="fluent-layer-2 fluent-layer-2-interactive rounded-2xl relative overflow-hidden flex flex-col justify-between"
          >
            <!-- Left Metro Line Identity Rail -->
            <span
              class="absolute left-0 top-0 bottom-0 w-1"
              :style="{ backgroundColor: item.lineColor }"
              aria-hidden="true"
            />

            <div class="p-4 pl-5 space-y-3.5">
              <div class="flex items-start justify-between gap-2.5">
                <div class="min-w-0 space-y-1">
                  <div class="flex items-center gap-2">
                    <span
                      class="w-2.5 h-2.5 rounded-full shrink-0"
                      :style="{ backgroundColor: item.lineColor }"
                    />
                    <h3 class="text-[15px] font-semibold text-[var(--fluent-text-primary)] m-0 truncate">
                      <router-link
                        :to="`/map/${item.cityCode}/${item.code}`"
                        class="no-underline text-inherit after:absolute after:inset-0 focus-visible:outline-none"
                      >
                        {{ item.name }}
                      </router-link>
                    </h3>
                  </div>
                  <div class="text-xs text-[var(--fluent-text-secondary)] flex items-center gap-1.5 flex-wrap">
                    <span>{{ item.cityName }}</span>
                    <span aria-hidden="true">·</span>
                    <span>{{ topologyLabel(item.topology) }}</span>
                    <span aria-hidden="true">·</span>
                    <span class="font-mono text-[11px] opacity-85">{{ item.code }}</span>
                  </div>
                </div>

                <div class="flex items-center gap-1.5 shrink-0 relative z-10">
                  <span
                    v-if="lineLogoUrl(item.logoUrl, item.cityLogoUrl)"
                    class="inline-flex items-center px-1.5 py-0.5 rounded-md bg-white/95 border border-black/10 shrink-0"
                  >
                    <img
                      :src="lineLogoUrl(item.logoUrl, item.cityLogoUrl)!"
                      :alt="`${item.name} 运营方图标`"
                      class="h-3.5 w-auto object-contain"
                    />
                  </span>
                  <span
                    class="text-[11px] font-medium px-2 py-0.5 rounded-md border border-[var(--fluent-stroke-subtle)] bg-[var(--fluent-subtle-hover)] text-[var(--fluent-text-secondary)]"
                  >
                    {{ lineStatusLabel(item.statusSummary) }}
                  </span>
                </div>
              </div>

              <!-- Telemetry & Segmented Status Bar -->
              <div class="space-y-1.5">
                <div class="flex items-baseline justify-between gap-2 text-xs tabular-nums">
                  <span class="text-[var(--fluent-text-secondary)]">
                    站点 {{ item.statusSummary.operatingStations }}/{{ item.statusSummary.totalStations }}
                    <span class="mx-1 opacity-50">·</span>
                    区间 {{ item.statusSummary.operatingSegments }}/{{ item.statusSummary.totalSegments }}
                  </span>
                  <span class="font-semibold text-[var(--fluent-text-primary)]">
                    {{ item.statusSummary.completionPercent }}%
                  </span>
                </div>

                <div
                  class="w-full h-1.5 rounded-full bg-[var(--fluent-track-bg)] overflow-hidden flex"
                  :title="statusBreakdownTitle(item.statusSummary)"
                >
                  <template v-if="statusSegments(item.statusSummary).length > 0">
                    <span
                      v-for="seg in statusSegments(item.statusSummary)"
                      :key="seg.status"
                      class="h-full first:rounded-l-full last:rounded-r-full transition-[width] duration-300"
                      :style="{
                        width: `${seg.percent}%`,
                        backgroundColor: seg.color,
                      }"
                    />
                  </template>
                  <span
                    v-else
                    class="h-full rounded-full"
                    :style="{
                      width: `${item.statusSummary.completionPercent}%`,
                      backgroundColor: item.lineColor,
                    }"
                  />
                </div>
              </div>

              <div class="pt-1 flex items-center justify-between gap-2 text-[11px] text-[var(--fluent-text-secondary)] border-t border-[var(--fluent-stroke-subtle)]">
                <span class="tabular-nums">更新于 {{ formatDate(item.updatedAt) }}</span>
                <div class="flex items-center gap-2 relative z-10">
                  <router-link
                    :to="{ path: '/submit', query: { city: item.cityCode, line: item.code } }"
                    class="px-2 py-0.5 rounded text-[var(--fluent-text-secondary)] hover:text-[var(--fluent-text-primary)] hover:bg-[var(--fluent-subtle-hover)] no-underline transition-colors"
                  >
                    更新进度
                  </router-link>
                  <span class="inline-flex items-center gap-0.5 font-medium text-[var(--fluent-accent)]">
                    <span>配线图</span>
                    <ChevronRight class="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </div>
          </article>
        </div>

        <!-- Compact Index Table View -->
        <div v-else class="fluent-layer-1 rounded-2xl overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full border-collapse text-left text-xs">
              <thead>
                <tr class="border-b border-[var(--fluent-stroke-subtle)] text-[var(--fluent-text-secondary)]">
                  <th class="py-2.5 px-4 font-medium">线路</th>
                  <th class="py-2.5 px-3 font-medium">状态</th>
                  <th class="py-2.5 px-3 font-medium">拓扑</th>
                  <th class="py-2.5 px-3 font-medium text-right">站点 (开通/总计)</th>
                  <th class="py-2.5 px-3 font-medium text-right">区间 (开通/总计)</th>
                  <th class="py-2.5 px-3 font-medium min-w-[160px]">阶段构成与估算</th>
                  <th class="py-2.5 px-3 font-medium text-right">更新日期</th>
                  <th class="py-2.5 px-4 font-medium text-right">操作</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[var(--fluent-stroke-subtle)]">
                <tr
                  v-for="item in filteredLines"
                  :key="`tbl_${item.cityCode}-${item.code}`"
                  class="hover:bg-[var(--fluent-subtle-hover)] transition-colors"
                >
                  <td class="py-2.5 px-4">
                    <router-link
                      :to="`/map/${item.cityCode}/${item.code}`"
                      class="inline-flex items-center gap-2 no-underline text-[var(--fluent-text-primary)] font-semibold hover:text-[var(--fluent-accent)]"
                    >
                      <span
                        class="w-1 h-4 rounded-full shrink-0"
                        :style="{ backgroundColor: item.lineColor }"
                      />
                      <span>{{ item.name }}</span>
                      <span class="font-mono text-[11px] font-normal text-[var(--fluent-text-secondary)]">
                        {{ item.code }}
                      </span>
                    </router-link>
                  </td>
                  <td class="py-2.5 px-3 whitespace-nowrap text-[var(--fluent-text-secondary)]">
                    {{ lineStatusLabel(item.statusSummary) }}
                  </td>
                  <td class="py-2.5 px-3 whitespace-nowrap text-[var(--fluent-text-secondary)]">
                    {{ topologyLabel(item.topology) }}
                  </td>
                  <td class="py-2.5 px-3 text-right tabular-nums whitespace-nowrap">
                    {{ item.statusSummary.operatingStations }} / {{ item.statusSummary.totalStations }}
                  </td>
                  <td class="py-2.5 px-3 text-right tabular-nums whitespace-nowrap">
                    {{ item.statusSummary.operatingSegments }} / {{ item.statusSummary.totalSegments }}
                  </td>
                  <td class="py-2.5 px-3">
                    <div class="flex items-center gap-2">
                      <div
                        class="flex-1 h-1.5 rounded-full bg-[var(--fluent-track-bg)] overflow-hidden flex min-w-[84px]"
                        :title="statusBreakdownTitle(item.statusSummary)"
                      >
                        <template v-if="statusSegments(item.statusSummary).length > 0">
                          <span
                            v-for="seg in statusSegments(item.statusSummary)"
                            :key="seg.status"
                            class="h-full first:rounded-l-full last:rounded-r-full"
                            :style="{ width: `${seg.percent}%`, backgroundColor: seg.color }"
                          />
                        </template>
                        <span
                          v-else
                          class="h-full rounded-full"
                          :style="{ width: `${item.statusSummary.completionPercent}%`, backgroundColor: item.lineColor }"
                        />
                      </div>
                      <span class="tabular-nums font-semibold w-10 text-right">
                        {{ item.statusSummary.completionPercent }}%
                      </span>
                    </div>
                  </td>
                  <td class="py-2.5 px-3 text-right tabular-nums whitespace-nowrap text-[var(--fluent-text-secondary)]">
                    {{ formatDate(item.updatedAt) }}
                  </td>
                  <td class="py-2.5 px-4 text-right whitespace-nowrap">
                    <div class="inline-flex items-center gap-2">
                      <router-link
                        :to="{ path: '/submit', query: { city: item.cityCode, line: item.code } }"
                        class="text-[var(--fluent-text-secondary)] hover:text-[var(--fluent-text-primary)] no-underline"
                      >
                        投稿
                      </router-link>
                      <router-link
                        :to="`/map/${item.cityCode}/${item.code}`"
                        class="font-medium text-[var(--fluent-accent)] hover:underline no-underline"
                      >
                        配线图
                      </router-link>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Compact Status Legend Footnote -->
        <footer class="flex flex-wrap items-center justify-between gap-3 pt-2 text-[11px] text-[var(--fluent-text-secondary)]">
          <div class="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span class="font-medium text-[var(--fluent-text-primary)]">阶段色标：</span>
            <span
              v-for="st in legendStatuses"
              :key="st"
              class="inline-flex items-center gap-1.5"
            >
              <span
                class="w-2.5 h-2.5 rounded-full shrink-0"
                :style="{ backgroundColor: getStatusColor(st, store.theme) }"
              />
              <span>{{ st }}</span>
            </span>
          </div>
          <span>进度为按站段状态加权估算，非官方工程百分比</span>
        </footer>
      </template>

      <!-- Empty Filter State -->
      <div
        v-else-if="!loading"
        class="fluent-layer-1 rounded-2xl p-10 text-center space-y-3"
      >
        <div class="text-base font-semibold text-[var(--fluent-text-primary)]">
          没有符合条件的线路
        </div>
        <p class="text-xs text-[var(--fluent-text-secondary)] m-0">
          可以尝试更换城市、清空搜索关键词或重置筛选条件。
        </p>
        <button
          type="button"
          class="fluent-btn rounded-lg px-4 py-2 text-xs font-medium cursor-pointer mt-1"
          @click="resetFilters"
        >
          重置筛选条件
        </button>
      </div>
    </main>

    <SiteFooter />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  ALL_CANONICAL_STATUSES,
  getStatusColor,
  normalizeStatus,
  type CityWithLines,
  type LineSummary,
  type StatusSummary,
} from '@subway/shared';
import {
  ArrowUpDown,
  ChevronRight,
  LayoutGrid,
  List,
  RefreshCw,
  Search,
  X,
} from 'lucide-vue-next';
import SiteHeader from '../components/layout/SiteHeader.vue';
import SiteFooter from '../components/layout/SiteFooter.vue';
import { useAppStore } from '../stores/app';
import { lineLogoUrl } from '../utils/lineLogo';
import { sanitizeAssetUrl } from '../utils/safeUrl';

type LineTopology = LineSummary['topology'];
type StatusFilter = 'all' | 'operating' | 'building' | 'unopened';
type TopologyFilter = 'all' | LineTopology;
type SortBy = 'default' | 'progress-desc' | 'stations-desc' | 'updated-desc';
type ViewMode = 'grid' | 'table';

interface DirectoryLineItem extends LineSummary {
  cityName: string;
  cityLogoUrl?: string | null;
}

const route = useRoute();
const router = useRouter();
const store = useAppStore();

const loading = ref(false);
const loadError = ref('');

const selectedCity = ref<string>(typeof route.query.city === 'string' && route.query.city ? route.query.city : '');
const searchQuery = ref<string>(typeof route.query.q === 'string' ? route.query.q : '');
const statusFilter = ref<StatusFilter>(
  route.query.status === 'operating' || route.query.status === 'building' || route.query.status === 'unopened'
    ? route.query.status
    : 'all',
);
const topologyFilter = ref<TopologyFilter>(
  route.query.topology === 'linear' || route.query.topology === 'branch' || route.query.topology === 'loop'
    ? route.query.topology
    : 'all',
);
const sortBy = ref<SortBy>(
  route.query.sort === 'progress-desc' || route.query.sort === 'stations-desc' || route.query.sort === 'updated-desc'
    ? route.query.sort
    : 'default',
);
const viewMode = ref<ViewMode>(route.query.view === 'table' ? 'table' : 'grid');

const statusOptions: Array<{ value: StatusFilter; label: string }> = [
  { value: 'all', label: '全部状态' },
  { value: 'operating', label: '全线运营' },
  { value: 'building', label: '含建设/部分开通' },
  { value: 'unopened', label: '尚未开通' },
];

const topologyOptions: Array<{ value: TopologyFilter; label: string }> = [
  { value: 'all', label: '全部拓扑' },
  { value: 'linear', label: '直线' },
  { value: 'branch', label: '支线' },
  { value: 'loop', label: '环线' },
];

const legendStatuses = ['运营中', '试运行', '装修', '设备安装', '铺轨', '建设中', '规划中'];

const cities = computed<CityWithLines[]>(() => store.cities);

const activeCity = computed<CityWithLines | undefined>(() =>
  cities.value.find((c) => c.code === selectedCity.value) ?? cities.value[0],
);

const activeCityCode = computed(() => activeCity.value?.code ?? '');

const activeCityItems = computed<DirectoryLineItem[]>(() => {
  const c = activeCity.value;
  if (!c) return [];
  return c.lines.map((l) => ({
    ...l,
    cityName: c.name,
    cityLogoUrl: c.logoUrl,
  }));
});

function matchesStatusFilter(summary: StatusSummary, filter: StatusFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'operating') {
    return summary.totalStations > 0 && summary.operatingStations >= summary.totalStations;
  }
  if (filter === 'building') {
    return summary.operatingStations > 0 && summary.operatingStations < summary.totalStations;
  }
  return summary.operatingStations === 0;
}

const filteredLines = computed<DirectoryLineItem[]>(() => {
  const q = searchQuery.value.toLowerCase();
  const base = activeCityItems.value.filter((item) => {
    if (!matchesStatusFilter(item.statusSummary, statusFilter.value)) return false;
    if (topologyFilter.value !== 'all' && item.topology !== topologyFilter.value) return false;
    if (q) {
      const hay = `${item.cityName} ${item.cityCode} ${item.name} ${item.code}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (sortBy.value === 'default') return base;

  return [...base].sort((a, b) => {
    if (sortBy.value === 'progress-desc') {
      return (
        b.statusSummary.completionPercent - a.statusSummary.completionPercent ||
        b.statusSummary.operatingStations - a.statusSummary.operatingStations
      );
    }
    if (sortBy.value === 'stations-desc') {
      return b.statusSummary.totalStations - a.statusSummary.totalStations;
    }
    return b.updatedAt.localeCompare(a.updatedAt);
  });
});

const scopedStats = computed(() => ({
  lineCount: filteredLines.value.length,
  totalStations: filteredLines.value.reduce((sum, l) => sum + l.statusSummary.totalStations, 0),
  operatingStations: filteredLines.value.reduce((sum, l) => sum + l.statusSummary.operatingStations, 0),
  fullOperatingLines: filteredLines.value.filter(
    (l) => l.statusSummary.totalStations > 0 && l.statusSummary.operatingStations >= l.statusSummary.totalStations,
  ).length,
}));

function topologyLabel(topology: LineTopology): string {
  if (topology === 'loop') return '环线';
  if (topology === 'branch') return '支线';
  return '直线';
}

function lineStatusLabel(summary: StatusSummary): string {
  if (summary.totalStations > 0 && summary.operatingStations >= summary.totalStations) {
    return '全线运营';
  }
  if (summary.operatingStations > 0) {
    return '部分开通';
  }
  if (summary.completionPercent > 0) {
    return '建设中';
  }
  return '规划 / 前期';
}

function statusSegments(summary: StatusSummary) {
  const breakdown = summary.statusBreakdown ?? {};
  const merged = new Map<string, number>();
  for (const [rawStatus, cnt] of Object.entries(breakdown)) {
    if (!Number.isFinite(cnt) || cnt <= 0) continue;
    const canonical = normalizeStatus(rawStatus);
    merged.set(canonical, (merged.get(canonical) ?? 0) + cnt);
  }
  const total = Array.from(merged.values()).reduce((s, n) => s + n, 0);
  if (total <= 0) return [];

  const orderIndex = new Map(ALL_CANONICAL_STATUSES.map((s, idx) => [s, idx]));
  return Array.from(merged.entries())
    .sort((a, b) => (orderIndex.get(a[0]) ?? 999) - (orderIndex.get(b[0]) ?? 999))
    .map(([status, count]) => ({
      status,
      count,
      percent: (count / total) * 100,
      color: getStatusColor(status, store.theme),
    }));
}

function statusBreakdownTitle(summary: StatusSummary): string {
  const segs = statusSegments(summary);
  if (segs.length === 0) return `进度估算 ${summary.completionPercent}%`;
  return segs.map((s) => `${s.status}: ${s.count}`).join(' · ');
}

function formatDate(raw: string): string {
  if (!raw) return '—';
  return raw.slice(0, 10);
}

function resetFilters() {
  searchQuery.value = '';
  statusFilter.value = 'all';
  topologyFilter.value = 'all';
  sortBy.value = 'default';
}

watch(
  cities,
  (list) => {
    if (list.length > 0 && (!selectedCity.value || !list.some((c) => c.code === selectedCity.value))) {
      selectedCity.value = list[0].code;
    }
  },
  { immediate: true },
);

watch(
  [selectedCity, searchQuery, statusFilter, topologyFilter, sortBy, viewMode],
  () => {
    const query: Record<string, string> = {};
    if (activeCityCode.value) query.city = activeCityCode.value;
    if (searchQuery.value) query.q = searchQuery.value;
    if (statusFilter.value !== 'all') query.status = statusFilter.value;
    if (topologyFilter.value !== 'all') query.topology = topologyFilter.value;
    if (sortBy.value !== 'default') query.sort = sortBy.value;
    if (viewMode.value !== 'grid') query.view = viewMode.value;
    void router.replace({ query });
  },
);

async function loadCatalog(force = false) {
  loading.value = true;
  loadError.value = '';
  try {
    await store.fetchCities(force);
  } catch (err) {
    loadError.value = err instanceof Error ? err.message : '加载线路目录失败';
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  void loadCatalog(false);
});
</script>
