<template>
  <div class="h-dvh w-screen flex flex-col overflow-hidden bg-[var(--fluent-bg-canvas)]">
    <!-- Line Theme Color Accent Ribbon -->
    <div
      class="h-[3px] w-full shrink-0 transition-colors duration-300"
      :style="{ backgroundColor: store.currentLineDetail?.line.lineColor || 'var(--fluent-accent)' }"
    />

    <!-- Top Header -->
    <header class="fluent-acrylic-bar z-30 px-3 sm:px-5 py-2 flex items-center justify-between gap-2 shrink-0">
      <div class="flex items-center gap-2 sm:gap-2.5 min-w-0">
        <router-link
          to="/"
          class="fluent-btn rounded-lg px-2.5 py-1.5 text-xs sm:text-sm no-underline shrink-0 inline-flex items-center gap-1"
          title="返回首页"
        >
          <ArrowLeft class="w-3.5 h-3.5" />
          <span class="hidden sm:inline">首页</span>
        </router-link>

        <CityLineSelector
          :cities="store.cities"
          :city-code="selectedCity"
          :line-code="selectedLine"
          @select="onSelectCityLine"
        />
      </div>

      <!-- Station Quick Search (Desktop / Tablet) -->
      <div ref="searchBoxRef" class="hidden md:flex items-center gap-2 max-w-xs flex-1 mx-2">
        <div class="relative w-full">
          <Search class="w-3.5 h-3.5 text-[var(--fluent-text-secondary)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="map-station-search-desktop"
            name="stationSearchDesktop"
            ref="searchInputRef"
            v-model="stationQuery"
            type="text"
            placeholder="搜站名快速定位 (Ctrl+K)..."
            class="w-full rounded-lg pl-8 pr-3 py-1.5 text-xs border border-[var(--fluent-border-strong)] bg-[var(--fluent-surface-solid)] text-[var(--fluent-text-primary)]"
            @focus="searchDropdownOpen = true"
            @keydown.enter.prevent="selectTopSearchMatch"
          />
          <div
            v-if="searchDropdownOpen && matchedStations.length > 0"
            class="absolute left-0 right-0 top-full mt-1 fluent-card rounded-lg max-h-56 overflow-y-auto z-40 shadow-lg"
            style="background-color: var(--fluent-surface-solid); backdrop-filter: none; -webkit-backdrop-filter: none;"
          >
            <button
              v-for="st in matchedStations"
              :key="st.id"
              type="button"
              class="w-full text-left px-3 py-2 text-xs hover:bg-[var(--fluent-surface-hover)] flex items-center justify-between cursor-pointer border-0 bg-transparent text-[var(--fluent-text-primary)]"
              @click="locateStation(st.id, st.name, st.status, st.note)"
            >
              <span class="font-medium">{{ st.name }}</span>
              <span
                class="px-1.5 py-0.5 rounded text-[10px] font-medium"
                :style="{
                  backgroundColor: getStatusColor(st.status, store.theme),
                  color: getStatusTextColor(st.status, store.theme),
                }"
              >
                {{ st.status }}
              </span>
            </button>
          </div>
        </div>
      </div>

      <!-- Right Action Buttons -->
      <div class="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          class="fluent-btn rounded-lg px-2.5 py-1.5 text-xs sm:text-sm cursor-pointer inline-flex items-center gap-1.5"
          @click="showLegend = true"
          title="图例与筛选"
        >
          <Layers class="w-3.5 h-3.5" />
          <span class="hidden sm:inline">图例</span>
        </button>

        <!-- Export Menu -->
        <div v-if="store.currentLineDetail" ref="exportMenuRef" class="relative hidden sm:block">
          <button
            type="button"
            class="fluent-btn rounded-lg px-2.5 py-1.5 text-xs sm:text-sm cursor-pointer inline-flex items-center gap-1.5"
            title="导出高清配线图"
            @click="exportMenuOpen = !exportMenuOpen"
          >
            <Download class="w-3.5 h-3.5" />
            <span class="hidden lg:inline">导出</span>
          </button>
          <div
            v-if="exportMenuOpen"
            class="fluent-card absolute right-0 top-full mt-1.5 w-36 rounded-xl p-1 shadow-xl z-50 space-y-0.5"
            style="background-color: var(--fluent-surface-solid); backdrop-filter: none; -webkit-backdrop-filter: none;"
          >
            <button
              type="button"
              class="w-full text-left px-3 py-1.5 rounded-lg text-xs hover:bg-[var(--fluent-surface-hover)] cursor-pointer border-0 bg-transparent text-[var(--fluent-text-primary)]"
              @click="handleExport('png')"
            >
              导出高清 PNG
            </button>
            <button
              type="button"
              class="w-full text-left px-3 py-1.5 rounded-lg text-xs hover:bg-[var(--fluent-surface-hover)] cursor-pointer border-0 bg-transparent text-[var(--fluent-text-primary)]"
              @click="handleExport('svg')"
            >
              导出矢量 SVG
            </button>
          </div>
        </div>

        <button
          v-if="store.currentLineDetail"
          type="button"
          class="fluent-btn rounded-lg px-2.5 py-1.5 text-xs sm:text-sm cursor-pointer hidden md:inline-flex items-center gap-1.5"
          :title="copiedLink ? '已复制链接' : '复制当前视角链接'"
          @click="copyShareLink"
        >
          <Check v-if="copiedLink" class="w-3.5 h-3.5 text-emerald-500" />
          <Share2 v-else class="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          class="fluent-btn rounded-lg px-2.5 py-1.5 text-xs sm:text-sm cursor-pointer hidden sm:inline-flex items-center gap-1.5"
          @click="showBackground = !showBackground"
          title="切换线路底图"
        >
          <ImageIcon class="w-3.5 h-3.5" />
          <span class="hidden lg:inline">{{ showBackground ? '底图开' : '底图关' }}</span>
        </button>

        <button
          type="button"
          class="fluent-btn rounded-lg p-1.5 sm:px-2.5 sm:py-1.5 text-xs sm:text-sm cursor-pointer inline-flex items-center gap-1"
          @click="store.cycleTheme()"
          title="切换主题：浅色 / 深色 / 高对比度"
        >
          <Moon v-if="store.theme === 'dark'" class="w-3.5 h-3.5" />
          <Contrast v-else-if="store.theme === 'high-contrast'" class="w-3.5 h-3.5" />
          <Sun v-else class="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          class="fluent-btn rounded-lg px-2.5 py-1.5 text-xs sm:text-sm cursor-pointer inline-flex items-center gap-1.5"
          :class="drawerOpen ? 'fluent-btn-primary' : ''"
          @click="drawerOpen = !drawerOpen"
        >
          <PanelRight class="w-3.5 h-3.5" />
          <span>详情</span>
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
            :style="{ backgroundImage: safeBackgroundCss }"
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
          <button type="button" class="fluent-btn rounded-lg px-4 py-1.5 cursor-pointer" @click="reloadCurrentLine">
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
          :bottom-inset="mobileBottomInset"
          :city-code="store.currentLineDetail.city.code"
          :line-color-map="cityLineColorMap"
          @select="handleEntitySelect"
          @background-click="handleCanvasBackgroundClick"
          @zoom-change="(k) => (currentZoom = k)"
          @viewport-change="(vp) => (currentViewport = vp)"
        />

        <div
          v-else
          class="relative z-10 h-full flex flex-col items-center justify-center gap-2 text-sm text-[var(--fluent-text-secondary)]"
        >
          <TrainFront class="w-10 h-10 opacity-60" />
          <span>请在上方选择城市和线路查看配线与施工进度</span>
        </div>

        <!-- City / Operator Logo Badge -->
        <div
          v-if="store.currentLineDetail"
          class="hidden sm:flex absolute top-3 right-3 z-20 rounded-xl px-3 py-1.5 items-center gap-2 pointer-events-none bg-white/95 text-[#1b1b1b] border border-black/15 shadow-sm"
        >
          <img
            v-if="activeBadgeLogoUrl"
            :src="activeBadgeLogoUrl"
            :alt="store.currentLineDetail.city.name"
            class="h-7 w-auto object-contain"
          />
          <span
            class="w-2.5 h-2.5 rounded-full shrink-0"
            :style="{ backgroundColor: store.currentLineDetail.line.lineColor }"
          />
          <span class="text-xs font-semibold">{{ store.currentLineDetail.line.name }}</span>
        </div>

        <!-- Active Filter Pill -->
        <div
          v-if="store.activeStatusFilter"
          class="absolute top-3 left-3 z-20 fluent-card rounded-full px-3 py-1 text-xs flex items-center gap-2"
        >
          <span
            class="w-2 h-2 rounded-full"
            :style="{ backgroundColor: getStatusColor(store.activeStatusFilter, store.theme) }"
          />
          <span>筛选：<strong>{{ store.activeStatusFilter }}</strong></span>
          <button
            type="button"
            class="cursor-pointer bg-transparent border-0 text-[var(--fluent-accent)] font-semibold"
            @click="store.activeStatusFilter = null"
          >
            清除
          </button>
        </div>

        <!-- Minimap (Bottom Left) -->
        <TrackMinimap
          v-if="store.currentLineDetail && currentIR && !hasMobileBottomOverlay"
          :ir="currentIR"
          :theme="store.theme"
          :viewport="currentViewport"
          :bottom-inset="mobileBottomInset"
          @pan-to="(wx, wy) => canvasRef?.panToWorld(wx, wy)"
        />

        <!-- Zoom Controls (Bottom Right) -->
        <div
          v-if="store.currentLineDetail && !hasMobileBottomOverlay"
          class="absolute bottom-4 right-4 fluent-card rounded-xl p-1 flex items-center gap-1 z-20"
        >
          <button
            type="button"
            class="fluent-btn rounded-lg w-8 h-8 flex items-center justify-center cursor-pointer border-0"
            @click="canvasRef?.zoomBy(0.8)"
            aria-label="缩小"
            title="缩小 (-)"
          >
            <ZoomOut class="w-4 h-4" />
          </button>
          <span class="text-xs tabular-nums w-11 text-center text-[var(--fluent-text-secondary)]">
            {{ Math.round(currentZoom * 100) }}%
          </span>
          <button
            type="button"
            class="fluent-btn rounded-lg w-8 h-8 flex items-center justify-center cursor-pointer border-0"
            @click="canvasRef?.zoomBy(1.25)"
            aria-label="放大"
            title="放大 (+)"
          >
            <ZoomIn class="w-4 h-4" />
          </button>
          <button
            type="button"
            class="fluent-btn rounded-lg px-2.5 h-8 text-xs cursor-pointer border-0 inline-flex items-center gap-1"
            @click="canvasRef?.fitToView()"
            title="全线视图 (0)"
          >
            <Maximize2 class="w-3.5 h-3.5" />
            <span>全线</span>
          </button>
        </div>
      </main>

      <!-- Mobile Compact Element Info Card (Bottom Sheet in Portrait / Right Panel in Short Landscape) -->
      <section
        v-if="showMobileEntityCard && store.selectedEntity"
        ref="mobileCardRef"
        aria-label="选中元素信息"
        class="md:hidden fluent-card fixed z-30 shadow-xl flex flex-col overflow-hidden"
        :class="
          isShortLandscape
            ? 'top-[51px] bottom-0 right-0 w-72 sm:w-80 rounded-none border-l border-[var(--fluent-border)]'
            : 'bottom-0 left-0 right-0 rounded-t-2xl border-t border-[var(--fluent-border)] max-h-[38dvh]'
        "
      >
        <div v-if="!isShortLandscape" class="w-9 h-1 rounded-full bg-[var(--fluent-border-strong)] mx-auto mt-2 mb-1 shrink-0" />
        <div class="overflow-y-auto px-4 pt-1 pb-[max(0.875rem,env(safe-area-inset-bottom))] space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <span class="font-semibold text-sm truncate">{{ store.selectedEntity.label }}</span>
              <span
                class="px-2 py-0.5 rounded-full text-[11px] font-medium shrink-0"
                :style="{
                  backgroundColor: getStatusColor(store.selectedEntity.status, store.theme),
                  color: getStatusTextColor(store.selectedEntity.status, store.theme),
                }"
              >
                {{ store.selectedEntity.status }}
              </span>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                class="fluent-btn rounded-lg px-2 py-1 text-[11px] cursor-pointer inline-flex items-center gap-1"
                @click="drawerOpen = true"
              >
                <PanelRight class="w-3 h-3" />
                <span>全线详情</span>
              </button>
              <button
                type="button"
                class="fluent-btn rounded-md p-1 cursor-pointer inline-flex items-center justify-center"
                aria-label="关闭元素信息"
                @click="closeMobileEntityCard"
              >
                <X class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <p v-if="selectedTrackDirection" class="m-0 text-xs text-[var(--fluent-text-secondary)]">
            {{ selectedTrackDirection.label }} · 往{{ selectedTrackDirection.station }}
          </p>
          <p v-if="store.selectedEntity.note" class="m-0 text-xs text-[var(--fluent-text-secondary)] leading-relaxed">
            {{ store.selectedEntity.note }}
          </p>

          <div v-if="selectedTransferTargets.length > 0" class="space-y-1.5 pt-1 border-t border-[var(--fluent-border)]">
            <div class="text-[11px] text-[var(--fluent-text-secondary)] flex items-center gap-1">
              <ArrowRightLeft class="w-3 h-3" />
              <span>站内换乘线路（点击跳转定位）</span>
            </div>
            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="t in selectedTransferTargets"
                :key="t.label"
                type="button"
                :disabled="!t.lineCode"
                class="px-2 py-1 rounded-lg text-[11px] font-medium border flex items-center gap-1.5 transition-colors"
                :class="
                  t.lineCode
                    ? 'border-[var(--fluent-border-strong)] hover:bg-[var(--fluent-surface-hover)] cursor-pointer bg-transparent text-[var(--fluent-text-primary)]'
                    : 'border-[var(--fluent-border)] opacity-60 cursor-default bg-transparent text-[var(--fluent-text-secondary)]'
                "
                @click="jumpToTransferLine(t.lineCode)"
              >
                <span
                  class="w-2.5 h-2.5 rounded-full shrink-0"
                  :style="{ backgroundColor: t.lineColor || 'var(--fluent-text-secondary)' }"
                />
                <span>{{ t.label }}</span>
              </button>
            </div>
          </div>

          <div class="pt-0.5">
            <router-link
              :to="submitTargetRoute"
              class="text-xs font-medium text-[var(--fluent-accent)] no-underline hover:underline inline-flex items-center gap-1"
            >
              <span>提交该处施工进度更新</span>
              <ArrowRight class="w-3 h-3" />
            </router-link>
          </div>
        </div>
      </section>

      <!-- Desktop Side Drawer / Mobile Sheet (Portrait Bottom / Short-Landscape Right) -->
      <aside
        v-if="drawerOpen && store.currentLineDetail"
        ref="drawerRef"
        class="fluent-card fixed md:static z-30 border-[var(--fluent-border)] flex flex-col overflow-hidden"
        :class="
          isShortLandscape
            ? 'top-[51px] bottom-0 right-0 w-72 sm:w-80 rounded-none border-l'
            : 'bottom-0 left-0 right-0 md:w-88 lg:w-96 max-h-[52dvh] md:max-h-none md:h-full rounded-t-2xl md:rounded-none border-t md:border-t-0 md:border-l'
        "
      >
        <div class="px-4 py-3 border-b border-[var(--fluent-border)] flex items-center justify-between gap-2">
          <div class="flex items-center gap-2.5 min-w-0">
            <span
              class="w-3 h-7 rounded-full shrink-0"
              :style="{ backgroundColor: store.currentLineDetail.line.lineColor }"
            />
            <div class="min-w-0">
              <h3 class="text-sm font-semibold m-0 truncate">
                {{ store.currentLineDetail.city.name }}地铁{{ store.currentLineDetail.line.name }}
              </h3>
              <div class="text-[11px] text-[var(--fluent-text-secondary)] mt-0.5">
                更新于 {{ formatDate(store.currentLineDetail.line.updatedAt) }}
              </div>
            </div>
          </div>
          <button
            type="button"
            class="fluent-btn rounded-md p-1.5 cursor-pointer inline-flex items-center justify-center"
            aria-label="收起详情"
            @click="drawerOpen = false"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <div class="flex-1 overflow-y-auto p-4 pb-[max(1rem,env(safe-area-inset-bottom))] space-y-4 text-sm">
          <!-- Mobile station search inside drawer -->
          <div class="md:hidden">
            <input
              id="map-station-search-mobile"
              name="stationSearchMobile"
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

          <!-- Selected Entity Card -->
          <div
            v-if="store.selectedEntity"
            class="p-3.5 rounded-xl border-2 border-[var(--fluent-accent)] space-y-2.5"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="font-semibold text-sm">{{ store.selectedEntity.label }}</span>
              <span
                class="px-2 py-0.5 rounded-full text-[11px] font-medium shrink-0"
                :style="{
                  backgroundColor: getStatusColor(store.selectedEntity.status, store.theme),
                  color: getStatusTextColor(store.selectedEntity.status, store.theme),
                }"
              >
                {{ store.selectedEntity.status }}
              </span>
            </div>

            <p v-if="selectedTrackDirection" class="m-0 text-xs text-[var(--fluent-text-secondary)]">
              {{ selectedTrackDirection.label }} · 往{{ selectedTrackDirection.station }}
            </p>
            <p v-if="store.selectedEntity.note" class="text-xs text-[var(--fluent-text-secondary)] m-0 leading-relaxed">
              {{ store.selectedEntity.note }}
            </p>

            <!-- Transfer Station One-Click Jump -->
            <div v-if="selectedTransferTargets.length > 0" class="space-y-1.5 pt-1 border-t border-[var(--fluent-border)]">
              <div class="text-[11px] text-[var(--fluent-text-secondary)] flex items-center gap-1">
                <ArrowRightLeft class="w-3 h-3" />
                <span>站内换乘线路（点击跳转定位）</span>
              </div>
              <div class="flex flex-wrap gap-1.5">
                <button
                  v-for="t in selectedTransferTargets"
                  :key="t.label"
                  type="button"
                  :disabled="!t.lineCode"
                  class="px-2 py-1 rounded-lg text-[11px] font-medium border flex items-center gap-1.5 transition-colors"
                  :class="
                    t.lineCode
                      ? 'border-[var(--fluent-border-strong)] hover:bg-[var(--fluent-surface-hover)] cursor-pointer bg-transparent text-[var(--fluent-text-primary)]'
                      : 'border-[var(--fluent-border)] opacity-60 cursor-default bg-transparent text-[var(--fluent-text-secondary)]'
                  "
                  @click="jumpToTransferLine(t.lineCode)"
                >
                  <span
                    class="w-2.5 h-2.5 rounded-full shrink-0"
                    :style="{ backgroundColor: t.lineColor || 'var(--fluent-text-secondary)' }"
                  />
                  <span>{{ t.label }}</span>
                </button>
              </div>
            </div>

            <div class="pt-1">
              <router-link
                :to="submitTargetRoute"
                class="text-xs font-medium text-[var(--fluent-accent)] no-underline hover:underline inline-flex items-center gap-1"
              >
                <span>提交该处施工进度更新</span>
                <ArrowRight class="w-3 h-3" />
              </router-link>
            </div>
          </div>

          <dl v-if="lineDirections" class="m-0 grid grid-cols-2 gap-2 text-xs">
            <div v-for="item in lineDirections" :key="item.label">
              <dt class="inline text-[var(--fluent-text-secondary)]">{{ item.label }}：</dt>
              <dd class="inline m-0 font-medium">往{{ item.station }}</dd>
              <dd v-if="item.rail" class="m-0 mt-0.5 text-[11px] text-[var(--fluent-text-secondary)]">{{ item.rail }}</dd>
            </div>
          </dl>

          <!-- Completion Progress & Multi-Status Breakdown -->
          <div class="p-3.5 rounded-xl border border-[var(--fluent-border)] space-y-2.5">
            <div class="flex items-center justify-between text-xs">
              <span class="text-[var(--fluent-text-secondary)]">按状态估算的进度</span>
              <span class="font-bold tabular-nums text-[var(--fluent-text-primary)]">
                {{ store.currentLineDetail.line.statusSummary.completionPercent }}%
              </span>
            </div>

            <!-- Multi-Segment Stacked Breakdown Bar -->
            <div class="w-full h-2.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden flex">
              <div
                v-for="seg in breakdownSegments"
                :key="seg.status"
                class="h-full transition-all duration-300"
                :style="{
                  width: `${seg.percent}%`,
                  backgroundColor: getStatusColor(seg.status, store.theme),
                }"
                :title="`${seg.status}: ${seg.count} 站 (${seg.percent.toFixed(0)}%)`"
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

            <!-- Clickable Status Chips -->
            <div v-if="breakdownSegments.length > 0" class="flex flex-wrap gap-1 pt-1">
              <button
                v-for="seg in breakdownSegments"
                :key="`chip_${seg.status}`"
                type="button"
                class="px-2 py-0.5 rounded-full text-[11px] border flex items-center gap-1 cursor-pointer transition-colors"
                :class="
                  store.activeStatusFilter === seg.status
                    ? 'border-[var(--fluent-accent)] bg-[var(--fluent-surface-hover)] font-semibold'
                    : 'border-[var(--fluent-border)] bg-transparent hover:bg-[var(--fluent-surface-hover)]'
                "
                @click="toggleFilter(seg.status)"
              >
                <span
                  class="w-2 h-2 rounded-full"
                  :style="{ backgroundColor: getStatusColor(seg.status, store.theme) }"
                />
                <span>{{ seg.status }} {{ seg.count }}</span>
              </button>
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
              <article
                v-for="m in store.currentLineDetail.milestones"
                :key="m.id"
                class="p-2.5 rounded-lg border border-[var(--fluent-border)] space-y-1.5"
              >
                <time
                  :datetime="m.eventDate"
                  class="block text-[11px] tabular-nums text-[var(--fluent-text-secondary)]"
                >{{ m.eventDate }}</time>
                <button
                  v-if="m.targetId"
                  type="button"
                  class="block w-full text-xs font-medium text-left leading-relaxed hover:underline cursor-pointer bg-transparent border-0 p-0 text-[var(--fluent-text-primary)]"
                  @click="focusMilestone(m)"
                >{{ m.title }}</button>
                <p v-else class="m-0 text-xs font-medium leading-relaxed">{{ m.title }}</p>
                <p
                  v-if="m.description"
                  class="m-0 text-[11px] text-[var(--fluent-text-secondary)] leading-relaxed"
                >{{ m.description }}</p>
                <div v-if="milestoneSourceLabel(m.sourceUrl)" class="flex justify-end pt-1">
                  <a
                    :href="m.sourceUrl ?? undefined"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center gap-1 text-[11px] text-[var(--fluent-accent)] hover:underline underline-offset-2 no-underline"
                  >
                    <span>{{ milestoneSourceLabel(m.sourceUrl) }}</span>
                    <ExternalLink class="w-3 h-3 shrink-0" />
                  </a>
                </div>
              </article>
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
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  ArrowLeft,
  ArrowRight,
  ArrowRightLeft,
  Check,
  Contrast,
  Download,
  ExternalLink,
  Image as ImageIcon,
  Layers,
  Maximize2,
  Moon,
  PanelRight,
  Search,
  Share2,
  Sun,
  TrainFront,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-vue-next';
import { getStatusColor, getStatusTextColor, parseTransferLineToken, type Milestone } from '@subway/shared';
import { useAppStore, type SelectedEntity } from '../stores/app';
import TrackCanvas, { type CanvasViewport } from '../components/canvas/TrackCanvas.vue';
import TrackMinimap from '../components/canvas/TrackMinimap.vue';
import LegendPanel from '../components/panels/LegendPanel.vue';
import CityLineSelector from '../components/panels/CityLineSelector.vue';
import { downloadTrackPng, downloadTrackSvg } from '../utils/exportTrack';
import { milestoneSourceLabel } from '../utils/milestoneSource';
import { sanitizeAssetUrl } from '../utils/safeUrl';

const route = useRoute();
const router = useRouter();
const store = useAppStore();

const canvasRef = ref<InstanceType<typeof TrackCanvas> | null>(null);
const searchInputRef = ref<HTMLInputElement | null>(null);
const searchBoxRef = ref<HTMLElement | null>(null);
const exportMenuRef = ref<HTMLElement | null>(null);
const mobileCardRef = ref<HTMLElement | null>(null);
const drawerRef = ref<HTMLElement | null>(null);

const selectedCity = ref('');
const selectedLine = ref('');
const currentZoom = ref(1);
const currentViewport = ref<CanvasViewport | null>(null);
const showLegend = ref(false);
const showBackground = ref(false);
const exportMenuOpen = ref(false);
const copiedLink = ref(false);
const searchDropdownOpen = ref(false);
const isMobile = ref(window.innerWidth < 768);
const isShortLandscape = ref(
  window.innerHeight <= 520 && window.innerWidth > window.innerHeight,
);
const drawerOpen = ref(window.innerWidth >= 1024);
const mobileBottomInset = ref(0);
const stationQuery = ref('');

let mobileMediaQuery: MediaQueryList | null = null;
let bottomOverlayObserver: ResizeObserver | null = null;
let suppressNextOverlayAvoidance = false;
let queryLocateRafId: number | null = null;

function updateOrientationState() {
  isShortLandscape.value =
    window.innerHeight <= 520 && window.innerWidth > window.innerHeight;
}

const hasMobileBottomOverlay = computed(
  () =>
    isMobile.value &&
    !isShortLandscape.value &&
    Boolean(store.currentLineDetail) &&
    (drawerOpen.value || Boolean(store.selectedEntity)),
);

const showMobileEntityCard = computed(
  () => isMobile.value && !drawerOpen.value && Boolean(store.selectedEntity && store.currentLineDetail),
);

const lineDirections = computed(() => {
  const data = store.currentLineDetail?.data;
  if (!data?.directions) return;
  const { up, down, upRail } = data.directions;
  const upStation = data.stations.find((station) => station.id === up);
  const downStation = data.stations.find((station) => station.id === down);
  if (upStation && downStation) {
    return [
      { key: 'up', label: '上行', station: upStation.name, rail: upRail && (upRail === 'top' ? '图面上股' : '图面下股') },
      { key: 'down', label: '下行', station: downStation.name, rail: upRail && (upRail === 'top' ? '图面下股' : '图面上股') },
    ];
  }
});

const selectedTrackDirection = computed(() => {
  const selected = store.selectedEntity;
  const data = store.currentLineDetail?.data;
  if (!data?.directions?.upRail || selected?.entityKind !== 'segment') return;
  const direction = data.segments.find((segment) => segment.id === selected.entityId)?.direction;
  return lineDirections.value?.find((item) => item.key === direction);
});

const currentIR = computed(() => {
  if (!store.currentLineDetail) return null;
  return canvasRef.value?.getIR() ?? null;
});

const cityLineColorMap = computed<Record<string, string>>(() => {
  const map: Record<string, string> = {};
  const city = store.cities.find(
    (c) => c.code === (store.currentLineDetail?.city.code || selectedCity.value),
  );
  if (!city) return map;
  for (const line of city.lines) {
    map[line.name] = line.lineColor;
    const { lineName } = parseTransferLineToken(line.name);
    if (lineName && !map[lineName]) {
      map[lineName] = line.lineColor;
    }
  }
  return map;
});

const activeBadgeLogoUrl = computed(
  () =>
    sanitizeAssetUrl(store.currentLineDetail?.line.logoUrl) ||
    sanitizeAssetUrl(store.currentLineDetail?.city.logoUrl),
);

const safeBackgroundUrl = computed(() =>
  sanitizeAssetUrl(store.currentLineDetail?.line.backgroundUrl),
);

const hasActiveBackground = computed(() => {
  return Boolean(showBackground.value && safeBackgroundUrl.value);
});

const safeBackgroundCss = computed(() =>
  safeBackgroundUrl.value ? `url("${safeBackgroundUrl.value}")` : 'none',
);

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

const breakdownSegments = computed(() => {
  const summary = store.currentLineDetail?.line.statusSummary;
  if (!summary) return [];
  const entries = Object.entries(summary.statusBreakdown);
  const total = entries.reduce((sum, [, cnt]) => sum + cnt, 0);
  if (total === 0) return [];
  return entries
    .map(([status, count]) => ({
      status,
      count,
      percent: (count / total) * 100,
    }))
    .sort((a, b) => b.count - a.count);
});

function stripLineParens(name: string): string {
  return name.replace(/[（(][^）)]*[）)]/g, '');
}

const selectedTransferTargets = computed(() => {
  const sel = store.selectedEntity;
  const detail = store.currentLineDetail;
  if (!sel || sel.entityKind !== 'station' || !detail) return [];
  const station = detail.data.stations.find((s) => s.id === sel.entityId);
  if (!station || !station.transferLines.length) return [];

  const cityLines = store.cities.find((c) => c.code === detail.city.code)?.lines ?? [];
  return station.transferLines.map((label) => {
    const clean = label.replace(/\s+/g, '');
    const cleanBase = stripLineParens(clean);
    const escapedBase = cleanBase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const boundaryRe = cleanBase
      ? new RegExp(`(^|[^\\dA-Za-z])${escapedBase}([^\\dA-Za-z]|$)`)
      : null;

    const matched =
      cityLines.find((l) => {
        const lName = l.name.replace(/\s+/g, '');
        return lName === clean || stripLineParens(lName) === cleanBase;
      }) ??
      (boundaryRe
        ? cityLines.find((l) => {
            const lName = l.name.replace(/\s+/g, '');
            return boundaryRe.test(lName);
          })
        : undefined);

    return {
      label,
      lineCode: matched?.code ?? null,
      lineColor: matched?.lineColor ?? null,
    };
  });
});

const submitTargetRoute = computed(() => {
  const sel = store.selectedEntity;
  if (!sel || !selectedCity.value || !selectedLine.value) return '/submit';
  const params = new URLSearchParams({
    city: selectedCity.value,
    line: selectedLine.value,
  });
  if (sel.entityKind !== 'custom-track') {
    params.set('targetType', sel.entityKind);
    params.set('targetId', sel.entityId);
  }
  return `/submit?${params.toString()}`;
});

function formatDate(iso: string): string {
  return iso.slice(0, 10);
}

function handleEntitySelect(entity: SelectedEntity) {
  store.selectedEntity = entity;
  if (!isMobile.value) {
    drawerOpen.value = true;
  }
}

function handleCanvasBackgroundClick() {
  store.selectedEntity = null;
  if (isMobile.value) {
    drawerOpen.value = false;
  }
}

function closeMobileEntityCard() {
  store.selectedEntity = null;
}

function syncMobileBottomInset(shouldAvoid = true) {
  if (!isMobile.value || isShortLandscape.value) {
    bottomOverlayObserver?.disconnect();
    mobileBottomInset.value = 0;
    return;
  }

  const activeEl = drawerOpen.value
    ? drawerRef.value
    : showMobileEntityCard.value
      ? mobileCardRef.value
      : null;

  bottomOverlayObserver?.disconnect();
  if (activeEl) {
    bottomOverlayObserver?.observe(activeEl);
  }

  const nextHeight = activeEl ? Math.round(activeEl.getBoundingClientRect().height) : 0;
  const prevHeight = mobileBottomInset.value;
  mobileBottomInset.value = nextHeight;

  if (nextHeight === 0 && prevHeight > 0) {
    canvasRef.value?.restoreBottomInsetShift();
  } else if (shouldAvoid && nextHeight > 0) {
    canvasRef.value?.avoidBottomInset(nextHeight, store.selectedEntity);
  }
}

async function locateStation(id: string, name: string, status: string, note?: string) {
  stationQuery.value = '';
  searchDropdownOpen.value = false;
  const entity: SelectedEntity = {
    entityKind: 'station',
    entityId: id,
    label: name,
    status,
    note,
  };
  if (isMobile.value) {
    suppressNextOverlayAvoidance = true;
    store.selectedEntity = entity;
    drawerOpen.value = false;
    await nextTick();
    syncMobileBottomInset(false);
    suppressNextOverlayAvoidance = false;
    canvasRef.value?.zoomToStation(id, mobileBottomInset.value);
    return;
  }

  store.selectedEntity = entity;
  drawerOpen.value = true;
  canvasRef.value?.zoomToStation(id);
}

function selectTopSearchMatch() {
  const top = matchedStations.value[0];
  if (top) {
    void locateStation(top.id, top.name, top.status, top.note);
  }
}

function focusMilestone(m: Milestone) {
  if (!m.targetId || !store.currentLineDetail) return;
  const data = store.currentLineDetail.data;
  const kind = m.targetType === 'line' ? 'station' : m.targetType;
  suppressNextOverlayAvoidance = true;

  if (kind === 'station') {
    const st = data.stations.find((s) => s.id === m.targetId);
    if (st) {
      store.selectedEntity = {
        entityKind: 'station',
        entityId: st.id,
        label: st.name,
        status: st.status,
        note: st.note,
      };
    }
  } else if (kind === 'segment') {
    const seg = data.segments.find((s) => s.id === m.targetId);
    if (seg) {
      const srcName = data.stations.find((s) => s.id === seg.source)?.name ?? seg.source;
      const tgtName = data.stations.find((s) => s.id === seg.target)?.name ?? seg.target;
      store.selectedEntity = {
        entityKind: 'segment',
        entityId: seg.id,
        label: `${srcName} → ${tgtName}`,
        status: seg.status,
        note: seg.note,
      };
    }
  } else if (kind === 'facility') {
    const fac = data.facilities.find((f) => f.id === m.targetId);
    if (fac) {
      const st = data.stations.find((s) => s.id === fac.stationId);
      const facStatus = fac.status ?? st?.status ?? '未知';
      store.selectedEntity = {
        entityKind: 'facility',
        entityId: fac.id,
        label: fac.note || `${st?.name ?? fac.stationId} ${fac.kind}`,
        status: facStatus,
        note: fac.note,
      };
    }
  } else if (kind === 'depot') {
    const dep = data.depots.find((d) => d.id === m.targetId);
    if (dep) {
      store.selectedEntity = {
        entityKind: 'depot',
        entityId: dep.id,
        label: dep.name,
        status: dep.status,
        note: dep.note,
      };
    }
  }

  nextTick(() => {
    syncMobileBottomInset(false);
    suppressNextOverlayAvoidance = false;
    canvasRef.value?.zoomToEntity(kind, m.targetId!, mobileBottomInset.value);
  });
}

function toggleFilter(status: string) {
  store.activeStatusFilter = store.activeStatusFilter === status ? null : status;
}

async function onSelectCityLine(cityCode: string, lineCode: string) {
  selectedCity.value = cityCode;
  selectedLine.value = lineCode;
  await router.push(`/map/${cityCode}/${lineCode}`);
}

async function reloadCurrentLine() {
  if (selectedCity.value && selectedLine.value) {
    await store.fetchLineDetail(selectedCity.value, selectedLine.value);
  }
}

async function jumpToTransferLine(targetLineCode: string | null) {
  if (!targetLineCode || !store.currentLineDetail) return;
  const stationName = store.selectedEntity?.label || '';
  await router.push({
    path: `/map/${store.currentLineDetail.city.code}/${targetLineCode}`,
    query: stationName ? { stationName } : undefined,
  });
}

async function handleExport(format: 'png' | 'svg') {
  exportMenuOpen.value = false;
  const ir = canvasRef.value?.getIR();
  const detail = store.currentLineDetail;
  if (!ir || !detail) return;

  const opts = {
    cityName: detail.city.name,
    cityCode: detail.city.code,
    lineName: detail.line.name,
    lineColor: detail.line.lineColor,
    lineColorMap: cityLineColorMap.value,
    theme: store.theme,
    updatedAt: detail.line.updatedAt,
  };
  if (format === 'svg') {
    downloadTrackSvg(ir, opts);
  } else {
    try {
      await downloadTrackPng(ir, opts);
    } catch (err) {
      store.lineError = err instanceof Error ? err.message : '导出 PNG 失败';
    }
  }
}

async function copyShareLink() {
  const url = new URL(window.location.href);
  url.searchParams.delete('stationName');
  if (store.selectedEntity?.entityKind === 'station') {
    url.searchParams.set('station', store.selectedEntity.entityId);
  } else {
    url.searchParams.delete('station');
  }
  if (store.activeStatusFilter) {
    url.searchParams.set('status', store.activeStatusFilter);
  } else {
    url.searchParams.delete('status');
  }
  try {
    await navigator.clipboard.writeText(url.toString());
    copiedLink.value = true;
    setTimeout(() => (copiedLink.value = false), 1800);
  } catch {
    // Fallback ignored
  }
}

function applyRouteQueries() {
  const detail = store.currentLineDetail;
  if (!detail) return;
  const qStatus = route.query.status as string | undefined;
  if (qStatus) {
    store.activeStatusFilter = qStatus;
  }

  const qStationId = route.query.station as string | undefined;
  const qStationName = route.query.stationName as string | undefined;
  const matched = qStationId
    ? detail.data.stations.find((s) => s.id === qStationId)
    : qStationName
      ? detail.data.stations.find((s) => s.name === qStationName)
      : undefined;

  if (matched) {
    if (queryLocateRafId !== null) cancelAnimationFrame(queryLocateRafId);
    queryLocateRafId = requestAnimationFrame(() => {
      queryLocateRafId = null;
      locateStation(matched.id, matched.name, matched.status, matched.note);
    });
  }
}

async function syncFromRoute() {
  const paramCity = (route.params.city as string) || '';
  const paramLine = (route.params.line as string) || '';

  if (paramCity && paramLine) {
    selectedCity.value = paramCity;
    selectedLine.value = paramLine;
    await store.fetchLineDetail(paramCity, paramLine);
    applyRouteQueries();
    return;
  }

  let savedCity = 'tianjin';
  let savedLine = 'line1';
  try {
    savedCity = localStorage.getItem('subway-last-city') || 'tianjin';
    savedLine = localStorage.getItem('subway-last-line') || 'line1';
  } catch {
    // Ignore storage access errors
  }
  const validCity = store.cities.find((c) => c.code === savedCity) ?? store.cities[0];
  if (validCity && validCity.lines.length > 0) {
    const validLine =
      validCity.lines.find((l) => l.code === savedLine) ?? validCity.lines[0];
    await router.replace(`/map/${validCity.code}/${validLine.code}`);
  }
}

function handleGlobalKeyDown(e: KeyboardEvent) {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    searchDropdownOpen.value = true;
    searchInputRef.value?.focus();
    return;
  }
  const tag = (e.target as HTMLElement | null)?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
    if (e.key === 'Escape') {
      searchDropdownOpen.value = false;
      (e.target as HTMLElement).blur();
    }
    return;
  }
  if (e.key === '=' || e.key === '+') {
    canvasRef.value?.zoomBy(1.25);
  } else if (e.key === '-') {
    canvasRef.value?.zoomBy(0.8);
  } else if (e.key === '0') {
    canvasRef.value?.fitToView();
  } else if (e.key === 'Escape') {
    exportMenuOpen.value = false;
    searchDropdownOpen.value = false;
    showLegend.value = false;
    store.selectedEntity = null;
  }
}

function handleDocMouseDown(e: MouseEvent) {
  if (exportMenuOpen.value && exportMenuRef.value && !exportMenuRef.value.contains(e.target as Node)) {
    exportMenuOpen.value = false;
  }
  if (searchDropdownOpen.value && searchBoxRef.value && !searchBoxRef.value.contains(e.target as Node)) {
    searchDropdownOpen.value = false;
  }
}

function handleMobileMediaChange(e: MediaQueryListEvent) {
  const nextMobile = e.matches;
  const prevMobile = isMobile.value;
  isMobile.value = nextMobile;

  if (prevMobile && !nextMobile) {
    mobileBottomInset.value = 0;
    canvasRef.value?.restoreBottomInsetShift();
    if (store.selectedEntity) {
      drawerOpen.value = true;
    }
  }
}

watch(
  [isMobile, isShortLandscape, drawerOpen, () => store.selectedEntity, () => store.currentLineDetail],
  () => {
    if (suppressNextOverlayAvoidance) return;
    syncMobileBottomInset(true);
  },
  { flush: 'post' },
);

onMounted(async () => {
  updateOrientationState();
  window.addEventListener('resize', updateOrientationState);
  mobileMediaQuery = window.matchMedia('(max-width: 767px)');
  isMobile.value = mobileMediaQuery.matches;
  mobileMediaQuery.addEventListener('change', handleMobileMediaChange);

  if (typeof ResizeObserver !== 'undefined') {
    bottomOverlayObserver = new ResizeObserver(() => {
      if (!suppressNextOverlayAvoidance) {
        syncMobileBottomInset(false);
      }
    });
  }

  window.addEventListener('keydown', handleGlobalKeyDown);
  document.addEventListener('mousedown', handleDocMouseDown);
  try {
    await store.fetchCities();
  } catch (err) {
    store.lineError = err instanceof Error ? err.message : '加载城市目录失败';
  }
  await syncFromRoute();
});

onBeforeUnmount(() => {
  if (queryLocateRafId !== null) {
    cancelAnimationFrame(queryLocateRafId);
    queryLocateRafId = null;
  }
  window.removeEventListener('resize', updateOrientationState);
  mobileMediaQuery?.removeEventListener('change', handleMobileMediaChange);
  bottomOverlayObserver?.disconnect();
  window.removeEventListener('keydown', handleGlobalKeyDown);
  document.removeEventListener('mousedown', handleDocMouseDown);
});

watch(
  () => [route.params.city, route.params.line, route.query.station, route.query.stationName, route.query.status],
  async ([nextCity, nextLine], [prevCity, prevLine]) => {
    if (nextCity && nextLine) {
      if (nextCity !== prevCity || nextLine !== prevLine) {
        selectedCity.value = nextCity as string;
        selectedLine.value = nextLine as string;
        await store.fetchLineDetail(selectedCity.value, selectedLine.value);
      }
      applyRouteQueries();
    }
  },
);
</script>
