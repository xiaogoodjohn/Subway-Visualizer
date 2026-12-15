<template>
  <div class="min-h-screen flex flex-col m365-page">
    <SiteHeader />

    <!-- Full-Screen, Full-Bleed Editorial Hero -->
    <section
      class="m365-hero-section min-h-[calc(100dvh-54px)] relative overflow-hidden flex flex-col justify-between"
    >
      <!-- Full-bleed sculptural Fluent wave artwork along bottom edge -->
      <img
        v-if="store.theme !== 'high-contrast'"
        :src="store.theme === 'dark' ? '/hero-fluent-dark.jpg' : '/hero-fluent-light.jpg'"
        alt=""
        aria-hidden="true"
        class="absolute inset-0 w-full h-full object-cover object-bottom pointer-events-none select-none"
      />
      <div
        v-if="store.theme !== 'high-contrast'"
        class="absolute inset-0 m365-hero-fade pointer-events-none"
        aria-hidden="true"
      />

      <!-- Centered Sculptural Hero Copy -->
      <div
        class="m365-hero-copy relative z-10 max-w-4xl mx-auto px-6 pt-12 sm:pt-20 lg:pt-24 pb-8 text-center flex-1 flex flex-col items-center justify-center"
      >
        <p
          class="text-[11px] sm:text-xs font-semibold tracking-[0.16em] uppercase text-[var(--m365-ink-muted)] m-0 mb-3 sm:mb-4"
        >
          CHINA METRO TRACK &amp; PROGRESS
        </p>

        <h1
          class="m365-hero-title text-4xl sm:text-5xl lg:text-[62px] font-medium tracking-[-0.025em] leading-[1.13] text-[var(--m365-heading)] m-0"
        >
          轨道配线与施工进度
          <br />
          清晰呈现，一览无余
        </h1>

        <p
          class="text-[15px] sm:text-[17px] leading-[1.65] text-[var(--m365-ink-secondary)] max-w-2xl mx-auto mt-4 sm:mt-5 mb-0"
        >
          工程级 45° 配线图引擎，精确呈现正线、渡线、折返线与车辆段接驳关系；实时追踪
          <span class="tabular-nums font-medium text-[var(--m365-heading)]">{{ overview ? overview.cityCount : 3 }}</span>
          座城市、
          <span class="tabular-nums font-medium text-[var(--m365-heading)]">{{ overview ? overview.lineCount : 21 }}</span>
          条线路与
          <span class="tabular-nums font-medium text-[var(--m365-heading)]">{{ overview?.totalStations ?? 489 }}</span>
          座车站的建设动态。
        </p>

        <div class="mt-7 sm:mt-8 flex flex-wrap items-center justify-center gap-3">
          <router-link
            to="/map/tianjin/line1"
            class="m365-btn-primary rounded-lg px-6 py-3 text-sm no-underline"
          >
            进入线路视图
          </router-link>
          <router-link
            to="/account"
            class="m365-btn-outline rounded-lg px-6 py-3 text-sm no-underline"
          >
            {{ store.adminUser ? `账号中心 (@${store.adminUser.username})` : '登录' }}
          </router-link>
        </div>

        <router-link
          v-if="lastVisitedLine"
          :to="`/map/${lastVisitedLine.cityCode}/${lastVisitedLine.code}`"
          class="mt-4 text-xs sm:text-[13px] text-[var(--m365-ink-secondary)] hover:text-[var(--m365-heading)] no-underline inline-flex items-center gap-1 transition-colors"
        >
          <span>继续上次浏览：{{ lastVisitedLine.cityName }} {{ lastVisitedLine.name }}</span>
          <ChevronRight class="w-3.5 h-3.5" />
        </router-link>
      </div>

      <!-- Floating Pill Dock at Bottom of Full-Screen Hero -->
      <div
        v-if="SHOW_HERO_DOCK"
        class="m365-hero-dock relative z-10 w-full max-w-4xl mx-auto px-4 sm:px-6 pb-7 sm:pb-12"
      >
        <div
          class="rounded-2xl sm:rounded-full p-1.5 sm:p-2 grid grid-cols-2 sm:grid-cols-4 gap-1 bg-[var(--m365-pill-bg)] shadow-[var(--m365-pill-shadow)] border border-[var(--m365-card-border)] backdrop-blur-xl"
          role="group"
          aria-label="快速跳转"
        >
          <button
            v-for="dock in heroDockItems"
            :key="dock.id"
            type="button"
            class="rounded-xl sm:rounded-full px-4 py-2.5 sm:py-3 text-xs sm:text-sm font-medium cursor-pointer border-0 inline-flex items-center justify-center gap-1.5 transition-colors"
            :class="
              heroDockActive === dock.id
                ? 'bg-[var(--m365-ink)] text-[var(--m365-ink-inverse)]'
                : 'bg-transparent text-[var(--m365-heading)] hover:bg-[var(--m365-pill-inactive)]'
            "
            @click="handleHeroDockClick(dock)"
          >
            <span>{{ dock.label }}</span>
            <ChevronRight v-if="heroDockActive !== dock.id" class="w-3.5 h-3.5 opacity-70" />
          </button>
        </div>
      </div>
    </section>

    <!-- Floating Sticky In-Page Navigation Bar -->
    <div class="sticky top-[62px] z-30 max-w-6xl w-full mx-auto px-4 sm:px-6 mt-4">
      <div class="m365-float-nav rounded-2xl px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4">
        <div class="flex items-center gap-5 sm:gap-7 overflow-x-auto text-xs sm:text-[13px] font-medium">
          <a
            href="#cities"
            class="relative py-1.5 no-underline whitespace-nowrap transition-colors"
            :class="
              activeSection === 'cities'
                ? 'text-[var(--m365-heading)]'
                : 'text-[var(--m365-ink-secondary)] hover:text-[var(--m365-heading)]'
            "
            @click.prevent="scrollToSection('cities')"
          >
            城市线路
            <span
              v-if="activeSection === 'cities'"
              class="absolute left-0 right-0 bottom-0 h-[2px] rounded-full bg-[var(--m365-ink)]"
            />
          </a>
          <a
            href="#milestones"
            class="relative py-1.5 no-underline whitespace-nowrap transition-colors"
            :class="
              activeSection === 'milestones'
                ? 'text-[var(--m365-heading)]'
                : 'text-[var(--m365-ink-secondary)] hover:text-[var(--m365-heading)]'
            "
            @click.prevent="scrollToSection('milestones')"
          >
            近期动态
            <span
              v-if="activeSection === 'milestones'"
              class="absolute left-0 right-0 bottom-0 h-[2px] rounded-full bg-[var(--m365-ink)]"
            />
          </a>
          <router-link
            to="/about"
            class="py-1.5 text-[var(--m365-ink-secondary)] hover:text-[var(--m365-heading)] no-underline whitespace-nowrap transition-colors"
          >
            项目介绍
          </router-link>
          <router-link
            to="/submit"
            class="hidden sm:inline-block py-1.5 text-[var(--m365-ink-secondary)] hover:text-[var(--m365-heading)] no-underline whitespace-nowrap transition-colors"
          >
            提交进度
          </router-link>
          <router-link
            to="/account"
            class="hidden sm:inline-block py-1.5 text-[var(--m365-ink-secondary)] hover:text-[var(--m365-heading)] no-underline whitespace-nowrap transition-colors"
          >
            账号与权限
          </router-link>
        </div>

        <router-link
          to="/map/tianjin/line1"
          class="m365-btn-primary rounded-lg px-4 py-2 text-xs sm:text-[13px] no-underline shrink-0 whitespace-nowrap"
        >
          进入配线画布
        </router-link>
      </div>
    </div>

    <!-- Section 1: CITY NETWORK (Full-Bleed Pastel Wash + Cascading Dropdown + Line Cards) -->
    <section id="cities" class="m365-pastel-wash py-16 sm:py-24">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p class="text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--m365-ink-muted)] m-0">
              CITY NETWORK
            </p>
            <h2
              class="text-3xl sm:text-[42px] font-medium tracking-[-0.02em] leading-[1.16] text-[var(--m365-heading)] mt-3 mb-0"
            >
              探索各城市线路与建设进度
            </h2>
          </div>

          <div class="flex flex-wrap items-center gap-3 shrink-0">
            <!-- Two-Level City -> Secondary Line Cascading Dropdown -->
            <CityLineCascadingMenu
              variant="button"
              :cities="store.cities"
              label="选择城市与线路"
              align="right"
            />

            <router-link
              to="/map/tianjin/line1"
              class="inline-flex items-center gap-2 text-sm font-medium text-[var(--m365-heading)] no-underline group"
            >
              <span
                class="w-7 h-7 rounded-lg bg-[var(--m365-ink)] text-[var(--m365-ink-inverse)] flex items-center justify-center transition-transform group-hover:translate-x-0.5"
              >
                <ChevronRight class="w-4 h-4" />
              </span>
              <span>进入交互配线图</span>
            </router-link>
          </div>
        </div>

        <!-- Clean Pill Bar + Status Filter + SearchBox -->
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div
            class="flex items-center gap-2 overflow-x-auto pb-1"
            role="tablist"
            aria-label="按城市筛选线路"
          >
            <button
              type="button"
              role="tab"
              :aria-selected="selectedCity === 'all'"
              class="rounded-full px-4 py-2 text-xs sm:text-[13px] font-medium cursor-pointer border-0 inline-flex items-center gap-1.5 shrink-0 transition-colors"
              :class="
                selectedCity === 'all'
                  ? 'bg-[var(--m365-ink)] text-[var(--m365-ink-inverse)]'
                  : 'bg-[var(--m365-pill-inactive)] text-[var(--m365-ink-secondary)] hover:text-[var(--m365-heading)]'
              "
              @click="selectCityTab('all')"
            >
              <span>全部城市</span>
              <span class="tabular-nums opacity-75">{{ overview?.lineCount ?? 0 }}</span>
            </button>

            <button
              v-for="city in overview?.cities ?? []"
              :key="city.code"
              type="button"
              role="tab"
              :aria-selected="selectedCity === city.code"
              class="rounded-full px-4 py-2 text-xs sm:text-[13px] font-medium cursor-pointer border-0 inline-flex items-center gap-2 shrink-0 transition-colors"
              :class="
                selectedCity === city.code
                  ? 'bg-[var(--m365-ink)] text-[var(--m365-ink-inverse)]'
                  : 'bg-[var(--m365-pill-inactive)] text-[var(--m365-ink-secondary)] hover:text-[var(--m365-heading)]'
              "
              @click="selectCityTab(city.code)"
            >
              <img
                v-if="city.logoUrl"
                :src="city.logoUrl"
                :alt="city.name"
                class="h-4 w-4 rounded-full bg-white object-contain border border-black/10 shrink-0"
              />
              <span>{{ city.name }}</span>
              <span class="tabular-nums opacity-75">{{ city.lines.length }}</span>
            </button>
          </div>

          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <div
              class="rounded-full p-1 bg-[var(--m365-pill-inactive)] inline-flex items-center gap-0.5"
              role="group"
              aria-label="线路开通状态筛选"
            >
              <button
                v-for="sf in statusFilterOptions"
                :key="sf.value"
                type="button"
                :aria-pressed="statusFilter === sf.value"
                class="rounded-full px-3 py-1 text-xs font-medium cursor-pointer border-0 transition-colors"
                :class="
                  statusFilter === sf.value
                    ? 'bg-[var(--m365-surface)] text-[var(--m365-heading)] shadow-2xs'
                    : 'bg-transparent text-[var(--m365-ink-secondary)] hover:text-[var(--m365-heading)]'
                "
                @click="statusFilter = sf.value"
              >
                {{ sf.label }}
              </button>
            </div>

            <div
              class="rounded-full bg-[var(--m365-surface)] border border-[var(--m365-card-border)] flex items-center gap-2 px-3.5 h-9 w-full sm:w-52 focus-within:border-[var(--m365-card-border-hover)] transition-colors"
            >
              <Search class="w-3.5 h-3.5 text-[var(--m365-ink-muted)] shrink-0" />
              <input
                id="landing-line-search"
                name="lineSearch"
                v-model.trim="searchQuery"
                type="search"
                placeholder="搜索线路或城市…"
                aria-label="搜索线路或城市"
                class="w-full bg-transparent border-0 outline-none text-xs text-[var(--m365-heading)] placeholder:text-[var(--m365-ink-muted)] focus-visible:shadow-none"
              />
              <button
                v-if="searchQuery"
                type="button"
                aria-label="清空搜索"
                class="p-0.5 rounded-full text-[var(--m365-ink-muted)] hover:text-[var(--m365-heading)] bg-transparent border-0 cursor-pointer"
                @click="searchQuery = ''"
              >
                <X class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <!-- Offline Fallback Notice -->
        <div
          v-if="loadError"
          class="m365-card rounded-2xl px-5 py-4 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm"
          role="status"
        >
          <span class="text-[var(--m365-ink-secondary)]">
            暂时无法连接到进度数据服务（{{ loadError }}），您仍可直接进入线路视图浏览配线。
          </span>
          <button
            type="button"
            class="m365-btn-outline rounded-lg px-3.5 py-1.5 text-xs cursor-pointer inline-flex items-center gap-1.5"
            @click="loadOverview"
          >
            <RefreshCw class="w-3.5 h-3.5" />
            <span>重试加载</span>
          </button>
        </div>

        <!-- Loading Skeleton Cards -->
        <div v-if="loading && !overview" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <div v-for="idx in 6" :key="idx" class="m365-card rounded-3xl p-6 space-y-4">
            <div class="w-10 h-10 rounded-xl fluent-skeleton" />
            <div class="h-5 w-2/3 rounded fluent-skeleton" />
            <div class="h-1.5 w-full rounded-full fluent-skeleton" />
            <div class="h-7 w-24 rounded-lg fluent-skeleton" />
          </div>
        </div>

        <!-- Line Cards Grid -->
        <div v-else-if="displayedLines.length" class="space-y-8">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <router-link
              v-for="item in displayedLines"
              :key="`${item.cityCode}-${item.code}`"
              :to="`/map/${item.cityCode}/${item.code}`"
              class="m365-card rounded-3xl p-6 flex flex-col justify-between gap-5 no-underline group"
            >
              <div class="space-y-4">
                <div class="flex items-center justify-between gap-3">
                  <div
                    class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border border-[var(--m365-card-border)]"
                    :style="{ backgroundColor: lineBadgeBg(item.lineColor) }"
                  >
                    <span
                      class="w-3.5 h-3.5 rounded-full"
                      :style="{ backgroundColor: item.lineColor }"
                    />
                  </div>
                  <span
                    class="text-[11px] font-medium px-2.5 py-1 rounded-full bg-[var(--m365-pill-inactive)] text-[var(--m365-ink-secondary)]"
                  >
                    {{ lineStatusLabel(item.statusSummary) }}
                  </span>
                </div>

                <div>
                  <div class="text-xs text-[var(--m365-ink-muted)]">
                    {{ item.cityName }}<span v-if="item.topology === 'loop'"> · 环线</span>
                  </div>
                  <h3 class="text-lg font-semibold tracking-tight text-[var(--m365-heading)] mt-1 mb-0 truncate">
                    {{ item.name }}
                  </h3>
                </div>

                <div class="space-y-2">
                  <div class="flex items-baseline justify-between gap-2 text-xs tabular-nums">
                    <span class="text-[var(--m365-ink-secondary)]">
                      运营 {{ item.statusSummary.operatingStations }} / {{ item.statusSummary.totalStations }} 站
                    </span>
                    <span class="font-semibold text-[var(--m365-heading)]">
                      估算 {{ item.statusSummary.completionPercent }}%
                    </span>
                  </div>
                  <div class="w-full h-1 rounded-full bg-[var(--fluent-track-bg)] overflow-hidden">
                    <div
                      class="h-full rounded-full transition-[width] duration-300"
                      :style="{
                        width: `${item.statusSummary.completionPercent}%`,
                        backgroundColor: item.lineColor,
                      }"
                    />
                  </div>
                </div>
              </div>

              <div class="pt-1 flex items-center gap-2.5">
                <span
                  class="w-7 h-7 rounded-lg bg-[var(--m365-ink)] text-[var(--m365-ink-inverse)] flex items-center justify-center shrink-0 transition-transform group-hover:translate-x-0.5"
                >
                  <ChevronRight class="w-4 h-4" />
                </span>
                <span class="text-[13px] font-medium text-[var(--m365-heading)]">查看配线图</span>
              </div>
            </router-link>
          </div>

          <div
            v-if="canToggleExpandAll"
            class="flex justify-center pt-2"
          >
            <button
              type="button"
              class="m365-btn-outline rounded-lg px-6 py-2.5 text-sm cursor-pointer inline-flex items-center gap-2"
              @click="showAllLines = !showAllLines"
            >
              <span v-if="!showAllLines">展开全部 {{ totalLinesCountInScope }} 条线路</span>
              <span v-else>收起部分线路</span>
            </button>
          </div>
        </div>

        <!-- Empty Filter Result -->
        <div v-else-if="overview" class="m365-card rounded-3xl p-10 text-center space-y-3">
          <div class="text-base font-semibold text-[var(--m365-heading)]">
            未找到符合条件的地铁线路
          </div>
          <p class="text-sm text-[var(--m365-ink-secondary)] m-0">
            请尝试切换城市标签、状态筛选或清空搜索关键词。
          </p>
          <button
            type="button"
            class="m365-btn-outline rounded-lg px-5 py-2 text-xs cursor-pointer mt-2"
            @click="resetFilters"
          >
            重置筛选条件
          </button>
        </div>
      </div>
    </section>

    <!-- Section 2: LATEST MILESTONES (City-Filtered 3-Column Editorial Grid) -->
    <section id="milestones" class="max-w-6xl w-full mx-auto px-4 sm:px-6 py-16 sm:py-24 space-y-8">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p class="text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--m365-ink-muted)] m-0">
            LATEST MILESTONES
          </p>
          <h2
            class="text-3xl sm:text-[42px] font-medium tracking-[-0.02em] leading-[1.16] text-[var(--m365-heading)] mt-3 mb-0"
          >
            近期工程动态
          </h2>
        </div>

        <router-link
          to="/submit"
          class="inline-flex items-center gap-2.5 text-sm font-medium text-[var(--m365-heading)] no-underline group shrink-0"
        >
          <span
            class="w-7 h-7 rounded-lg bg-[var(--m365-ink)] text-[var(--m365-ink-inverse)] flex items-center justify-center transition-transform group-hover:translate-x-0.5"
          >
            <ChevronRight class="w-4 h-4" />
          </span>
          <span>提交工程进度</span>
        </router-link>
      </div>

      <!-- City Filter Pill Bar for Milestones -->
      <div
        v-if="overview?.cities?.length"
        class="flex items-center gap-2 overflow-x-auto pb-1"
        role="tablist"
        aria-label="按城市查看工程动态"
      >
        <button
          type="button"
          role="tab"
          :aria-selected="milestoneCity === 'all'"
          class="rounded-full px-4 py-2 text-xs sm:text-[13px] font-medium cursor-pointer border-0 inline-flex items-center gap-1.5 shrink-0 transition-colors"
          :class="
            milestoneCity === 'all'
              ? 'bg-[var(--m365-ink)] text-[var(--m365-ink-inverse)]'
              : 'bg-[var(--m365-pill-inactive)] text-[var(--m365-ink-secondary)] hover:text-[var(--m365-heading)]'
          "
          @click="milestoneCity = 'all'"
        >
          <span>全部城市</span>
          <span class="tabular-nums opacity-75">
            {{ overview.milestoneCount ?? overview.recentMilestones.length }}
          </span>
        </button>

        <button
          v-for="city in overview.cities"
          :key="`ms_tab_${city.code}`"
          type="button"
          role="tab"
          :aria-selected="milestoneCity === city.code"
          class="rounded-full px-4 py-2 text-xs sm:text-[13px] font-medium cursor-pointer border-0 inline-flex items-center gap-2 shrink-0 transition-colors"
          :class="
            milestoneCity === city.code
              ? 'bg-[var(--m365-ink)] text-[var(--m365-ink-inverse)]'
              : 'bg-[var(--m365-pill-inactive)] text-[var(--m365-ink-secondary)] hover:text-[var(--m365-heading)]'
          "
          @click="milestoneCity = city.code"
        >
          <img
            v-if="city.logoUrl"
            :src="city.logoUrl"
            :alt="city.name"
            class="h-4 w-4 rounded-full bg-white object-contain border border-black/10 shrink-0"
          />
          <span>{{ city.name }}</span>
          <span class="tabular-nums opacity-75">
            {{ overview.milestoneCountByCity?.[city.code] ?? (overview.milestonesByCity?.[city.code]?.length ?? 0) }}
          </span>
        </button>
      </div>

      <div
        v-if="displayedMilestones.length"
        class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
      >
        <router-link
          v-for="m in displayedMilestones"
          :key="m.id"
          :to="`/map/${m.cityCode}/${m.lineCode}`"
          class="m365-card rounded-3xl p-6 flex flex-col justify-between gap-5 no-underline group"
        >
          <div class="space-y-3">
            <div class="flex items-center justify-between gap-2 text-xs text-[var(--m365-ink-muted)]">
              <span class="inline-flex items-center gap-2 font-medium text-[var(--m365-ink-secondary)]">
                <span
                  class="w-2.5 h-2.5 rounded-full shrink-0"
                  :style="{ backgroundColor: lineColorFor(m.cityCode, m.lineCode) }"
                />
                <span>{{ m.cityName }} · {{ m.lineName }}</span>
              </span>
              <span class="tabular-nums">{{ m.eventDate }}</span>
            </div>

            <h3 class="text-[15px] sm:text-base font-medium leading-relaxed text-[var(--m365-heading)] m-0">
              {{ m.title }}
            </h3>
          </div>

          <div class="inline-flex items-center gap-1 text-xs font-medium text-[var(--m365-ink-secondary)] group-hover:text-[var(--m365-heading)] transition-colors">
            <span>查看线路配线</span>
            <ChevronRight class="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </div>
        </router-link>
      </div>

      <div
        v-else-if="overview"
        class="m365-card rounded-3xl p-8 text-center text-sm text-[var(--m365-ink-secondary)]"
      >
        该城市暂无公开工程动态记录。
      </div>
    </section>

    <SiteFooter />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import type { LineSummary, StatusSummary } from '@subway/shared';
import { ChevronRight, RefreshCw, Search, X } from 'lucide-vue-next';
import { useAppStore } from '../stores/app';
import SiteHeader from '../components/layout/SiteHeader.vue';
import SiteFooter from '../components/layout/SiteFooter.vue';
import CityLineCascadingMenu from '../components/layout/CityLineCascadingMenu.vue';

interface OverviewLine {
  id: number;
  cityCode: string;
  code: string;
  name: string;
  lineColor: string;
  topology?: LineSummary['topology'];
  updatedAt: string;
  statusSummary: StatusSummary;
}

interface OverviewCity {
  code: string;
  name: string;
  logoUrl?: string | null;
  lines: OverviewLine[];
}

interface MilestoneItem {
  id: number;
  eventDate: string;
  title: string;
  cityCode: string;
  cityName: string;
  lineCode: string;
  lineName: string;
}

interface OverviewResponse {
  cityCount: number;
  lineCount: number;
  totalStations?: number;
  milestoneCount?: number;
  approvedSubmissionCount?: number;
  cities?: OverviewCity[];
  recentLines: Array<{
    id: number;
    cityCode: string;
    cityName: string;
    code: string;
    name: string;
    lineColor: string;
    topology?: LineSummary['topology'];
    updatedAt: string;
    statusSummary: StatusSummary;
  }>;
  recentMilestones: MilestoneItem[];
  milestonesByCity?: Record<string, MilestoneItem[]>;
  milestoneCountByCity?: Record<string, number>;
}

type StatusFilter = 'all' | 'operating' | 'building';
type SectionId = 'cities' | 'milestones';

const store = useAppStore();
const overview = ref<OverviewResponse | null>(null);
const loading = ref(true);
const loadError = ref<string | null>(null);

const selectedCity = ref<string>('all');
const statusFilter = ref<StatusFilter>('all');
const searchQuery = ref('');
const showAllLines = ref(false);
const milestoneCity = ref<string>('all');

const activeSection = ref<SectionId>('cities');
const SHOW_HERO_DOCK = false;
const heroDockActive = ref('all');

const statusFilterOptions: Array<{ value: StatusFilter; label: string }> = [
  { value: 'all', label: '全部' },
  { value: 'operating', label: '已开通' },
  { value: 'building', label: '建设中' },
];

const heroDockItems = computed(() => {
  const cities = overview.value?.cities ?? [];
  const firstCity = cities[0];
  const secondCity = cities[1];
  return [
    { id: 'all', label: '全部线路', target: 'cities' as SectionId, cityCode: 'all' },
    {
      id: firstCity?.code ?? 'tianjin',
      label: `${firstCity?.name ?? '天津'}地铁`,
      target: 'cities' as SectionId,
      cityCode: firstCity?.code ?? 'tianjin',
    },
    {
      id: secondCity?.code ?? 'beijing',
      label: `${secondCity?.name ?? '北京'}地铁`,
      target: 'cities' as SectionId,
      cityCode: secondCity?.code ?? 'beijing',
    },
    { id: 'milestones', label: '近期动态', target: 'milestones' as SectionId, cityCode: null },
  ];
});

const lineColorMap = computed(() => {
  const map = new Map<string, string>();
  for (const city of overview.value?.cities ?? []) {
    for (const line of city.lines) {
      map.set(`${city.code}:${line.code}`, line.lineColor);
    }
  }
  return map;
});

function lineColorFor(cityCode: string, lineCode: string): string {
  return lineColorMap.value.get(`${cityCode}:${lineCode}`) ?? 'var(--fluent-accent)';
}

const lastVisitedLine = computed(() => {
  if (!overview.value?.cities?.length) return null;
  const savedCity = localStorage.getItem('subway-last-city');
  const savedLine = localStorage.getItem('subway-last-line');
  if (!savedCity || !savedLine) return null;
  const city = overview.value.cities.find((c) => c.code === savedCity);
  const line = city?.lines.find((l) => l.code === savedLine);
  if (!city || !line) return null;
  return {
    cityCode: city.code,
    cityName: city.name,
    code: line.code,
    name: line.name,
  };
});

interface FlatOverviewLine extends OverviewLine {
  cityName: string;
}

const allFilteredLines = computed<FlatOverviewLine[]>(() => {
  const cities = overview.value?.cities ?? [];
  const q = searchQuery.value.toLowerCase();

  const matchingByCity = cities
    .filter((c) => selectedCity.value === 'all' || c.code === selectedCity.value)
    .map((city) => {
      const cityMatched = q.length > 0 && city.name.toLowerCase().includes(q);
      return city.lines
        .filter((line) => {
          if (statusFilter.value === 'operating' && line.statusSummary.operatingStations <= 0) {
            return false;
          }
          if (statusFilter.value === 'building' && line.statusSummary.completionPercent >= 100) {
            return false;
          }
          if (!q || cityMatched) return true;
          return line.name.toLowerCase().includes(q) || line.code.toLowerCase().includes(q);
        })
        .map((line) => ({
          ...line,
          cityName: city.name,
        }));
    });

  if (selectedCity.value === 'all' && !q && statusFilter.value === 'all' && !showAllLines.value) {
    const primaryGroups = matchingByCity.filter((arr) => arr[0]?.cityCode !== 'demo');
    const groupsToUse = primaryGroups.length ? primaryGroups : matchingByCity;
    const featured: FlatOverviewLine[] = [];
    const maxLen = Math.max(0, ...groupsToUse.map((arr) => arr.length));
    for (let i = 0; i < maxLen && featured.length < 6; i++) {
      for (const arr of groupsToUse) {
        if (arr[i] && featured.length < 6) {
          featured.push(arr[i]);
        }
      }
    }
    return featured;
  }

  return matchingByCity.flat();
});

const totalLinesCountInScope = computed(() => {
  const cities = overview.value?.cities ?? [];
  return cities.reduce((sum, c) => sum + c.lines.length, 0);
});

const canToggleExpandAll = computed(() => {
  return (
    selectedCity.value === 'all' &&
    statusFilter.value === 'all' &&
    !searchQuery.value &&
    totalLinesCountInScope.value > 6
  );
});

const displayedLines = computed(() => allFilteredLines.value);

const displayedMilestones = computed<MilestoneItem[]>(() => {
  if (!overview.value) return [];
  if (milestoneCity.value === 'all') {
    return overview.value.recentMilestones ?? [];
  }
  return overview.value.milestonesByCity?.[milestoneCity.value] ?? [];
});

function lineBadgeBg(hex: string): string {
  if (store.theme === 'high-contrast') return 'transparent';
  return `${hex}1f`;
}

function lineStatusLabel(summary: StatusSummary): string {
  if (
    summary.completionPercent >= 100 ||
    (summary.totalStations > 0 && summary.operatingStations >= summary.totalStations)
  ) {
    return '全线运营';
  }
  if (summary.operatingStations > 0) {
    return '部分开通';
  }
  return '建设推进';
}

function selectCityTab(cityCode: string) {
  selectedCity.value = cityCode;
  if (cityCode !== 'all') {
    showAllLines.value = false;
  }
}

function scrollToSection(id: SectionId) {
  activeSection.value = id;
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function handleHeroDockClick(dock: {
  id: string;
  target: SectionId;
  cityCode: string | null;
}) {
  heroDockActive.value = dock.id;
  if (dock.cityCode !== null) {
    selectedCity.value = dock.cityCode;
    if (dock.cityCode === 'all') {
      showAllLines.value = false;
    }
  }
  scrollToSection(dock.target);
}

function resetFilters() {
  selectedCity.value = 'all';
  statusFilter.value = 'all';
  searchQuery.value = '';
  showAllLines.value = false;
}

async function loadOverview() {
  loading.value = true;
  loadError.value = null;
  try {
    const res = await fetch('/api/overview');
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    overview.value = (await res.json()) as OverviewResponse;
  } catch (err) {
    loadError.value = err instanceof Error ? err.message : '网络请求失败';
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  void loadOverview();
});
</script>
