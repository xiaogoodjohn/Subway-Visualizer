<template>
  <div ref="containerRef" class="relative w-full h-full overflow-hidden select-none touch-none">
    <svg
      ref="svgRef"
      class="w-full h-full cursor-grab active:cursor-grabbing block"
      role="img"
      aria-label="地铁线路配线与施工进度图"
      @click="onSvgClick"
    >
      <g ref="viewportGroupRef">
        <!-- 1. Tracks (Segments, Facilities, Depot Leads, Custom Tracks) -->
        <g class="layer-tracks">
          <g
            v-for="item in renderedTracks"
            :key="item.tr.id"
            :style="{ opacity: getElementOpacity(item.tr.status, item.tr.entityKind, item.tr.entityId) }"
            class="cursor-pointer transition-opacity duration-150"
            @mouseenter="onTrackEnter($event, item.tr)"
            @mousemove="onPointerMove($event)"
            @mouseleave="onPointerLeave"
            @click.stop="selectItem(item.tr.entityKind, item.tr.entityId, item.tr.label || item.tr.entityId, item.tr.status, item.tr.note)"
          >
            <!-- Subtle base rail for dashed/construction main lines -->
            <path
              v-if="item.tr.isMainLine"
              :d="item.pathD"
              fill="none"
              :stroke="item.baseStroke"
              :stroke-width="item.tr.width + 2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <!-- Selected highlight halo -->
            <path
              v-if="isSelected(item.tr.entityKind, item.tr.entityId)"
              :d="item.pathD"
              fill="none"
              stroke="var(--fluent-accent)"
              :stroke-width="item.tr.width + 7"
              stroke-opacity="0.38"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="selection-pulse"
            />
            <!-- Actual colored track -->
            <path
              :d="item.pathD"
              fill="none"
              :stroke="item.color"
              :stroke-width="isHovered(item.tr.entityKind, item.tr.entityId) ? item.tr.width + 2 : item.tr.width"
              :stroke-dasharray="item.dashArray"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <!-- Wide transparent hit-target for touch & mouse precision -->
            <path
              :d="item.pathD"
              fill="none"
              stroke="transparent"
              :stroke-width="item.tr.isMainLine ? 14 : 10"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </g>
        </g>

        <!-- 2. Grade-separated Bridge Gaps (flyover break marks) -->
        <g class="layer-bridges" pointer-events="none">
          <g
            v-for="br in ir.bridges"
            :key="br.id"
            :transform="`translate(${br.x}, ${br.y}) rotate(${br.angleDeg})`"
          >
            <rect
              :x="-br.width / 2"
              y="-5"
              :width="br.width"
              height="10"
              fill="var(--fluent-bg-canvas)"
            />
            <line
              :x1="-br.width / 2"
              y1="-5"
              :x2="br.width / 2"
              y2="-5"
              stroke="var(--fluent-text-primary)"
              stroke-width="1.5"
            />
            <line
              :x1="-br.width / 2"
              y1="5"
              :x2="br.width / 2"
              y2="5"
              stroke="var(--fluent-text-primary)"
              stroke-width="1.5"
            />
          </g>
        </g>

        <!-- 3. Turnout Marks (double-slip indicators) -->
        <g class="layer-turnouts" pointer-events="none">
          <circle
            v-for="to in ir.turnouts"
            :key="to.id"
            :cx="to.x"
            :cy="to.y"
            r="3.5"
            fill="var(--fluent-bg-canvas)"
            :stroke="getStatusColor(to.status, theme)"
            stroke-width="1.5"
          />
        </g>

        <!-- 4. Buffer Stops (车挡符号) -->
        <g class="layer-buffer-stops" pointer-events="none">
          <g v-for="bs in ir.bufferStops" :key="bs.id">
            <line
              :x1="bs.x"
              :y1="bs.y - (bs.halfHeight ?? 5)"
              :x2="bs.x"
              :y2="bs.y + (bs.halfHeight ?? 5)"
              :stroke="getStatusColor(bs.status, theme)"
              stroke-width="2.5"
              stroke-linecap="square"
            />
          </g>
        </g>

        <!-- 5. Portals (Loop Wrap & Inter-line Connections) -->
        <g class="layer-portals">
          <g
            v-for="pt in ir.portals"
            :key="pt.id"
            :transform="`translate(${pt.x}, ${pt.y})`"
            :style="{ opacity: getElementOpacity(pt.status, pt.entityKind, pt.entityId) }"
            class="cursor-pointer transition-opacity duration-150 focus:outline-none"
            tabindex="0"
            role="button"
            :aria-label="`${pt.label}（${pt.status}）`"
            @mouseenter="onPortalEnter($event, pt)"
            @mousemove="onPointerMove($event)"
            @mouseleave="onPointerLeave"
            @click.stop="selectItem(pt.entityKind, pt.entityId, pt.label, pt.status)"
            @keydown.enter.space.prevent.stop="selectItem(pt.entityKind, pt.entityId, pt.label, pt.status)"
          >
            <circle
              v-if="isSelected(pt.entityKind, pt.entityId)"
              r="11"
              fill="none"
              stroke="var(--fluent-accent)"
              stroke-width="2.5"
              class="selection-pulse"
            />
            <polygon
              :points="pt.dir === 1 ? '-6,-6 6,0 -6,6' : '6,-6 -6,0 6,6'"
              :fill="getStatusColor(pt.status, theme)"
            />
            <text
              v-if="!pt.hideLabel"
              :x="pt.dir === 1 ? 10 : -10"
              y="4"
              :text-anchor="pt.dir === 1 ? 'start' : 'end'"
              font-size="11"
              font-weight="600"
              :fill="getStatusColor(pt.status, theme)"
            >
              {{ pt.label }}
            </text>
          </g>
        </g>

        <!-- 6. Depots & Parking Yards -->
        <g class="layer-depots">
          <g
            v-for="dep in ir.depots"
            :key="dep.id"
            :style="{ opacity: getElementOpacity(dep.status, 'depot', dep.id) }"
            class="cursor-pointer transition-opacity duration-150 focus:outline-none"
            tabindex="0"
            role="button"
            :aria-label="`${dep.name}（${dep.status}）`"
            @mouseenter="onDepotEnter($event, dep)"
            @mousemove="onPointerMove($event)"
            @mouseleave="onPointerLeave"
            @click.stop="selectItem('depot', dep.id, dep.name, dep.status, dep.note)"
            @keydown.enter.space.prevent.stop="selectItem('depot', dep.id, dep.name, dep.status, dep.note)"
          >
            <rect
              v-if="isSelected('depot', dep.id)"
              :x="dep.x - 4"
              :y="dep.y - 4"
              :width="dep.width + 8"
              :height="dep.height + 8"
              rx="7"
              fill="none"
              stroke="var(--fluent-accent)"
              stroke-width="2.5"
            />
            <rect
              :x="dep.x"
              :y="dep.y"
              :width="dep.width"
              :height="dep.height"
              rx="5"
              fill="var(--fluent-depot-bg)"
              :stroke="getStatusColor(dep.status, theme)"
              :stroke-width="theme === 'high-contrast' ? 2.5 : 2"
            />
            <text
              :x="dep.x + dep.width / 2"
              :y="dep.y + dep.height / 2 + 4"
              text-anchor="middle"
              font-size="10.5"
              font-weight="600"
              fill="var(--fluent-text-primary)"
              pointer-events="none"
            >
              {{ dep.name }}
            </text>
          </g>
        </g>

        <!-- 7. Stations & Ventilation Shafts -->
        <g class="layer-stations">
          <g
            v-for="st in ir.stations"
            :key="st.id"
            :transform="`translate(${st.x}, ${st.y})`"
            :style="{ opacity: getElementOpacity(st.status, 'station', st.id) }"
            class="cursor-pointer transition-opacity duration-150 focus:outline-none"
            tabindex="0"
            role="button"
            :aria-label="`${st.name}（${st.status}）`"
            @mouseenter="onStationEnter($event, st)"
            @mousemove="onPointerMove($event)"
            @mouseleave="onPointerLeave"
            @click.stop="selectItem('station', st.id, st.name, st.status, st.note)"
            @keydown.enter.space.prevent.stop="selectItem('station', st.id, st.name, st.status, st.note)"
          >
            <!-- Terminal rail caps so rails flush cleanly to platform ends -->
            <template v-if="st.railCapWest">
              <line
                v-if="st.isSingleTrack"
                :x1="-st.halfWidth"
                y1="0"
                x2="0"
                y2="0"
                :stroke="getStatusColor(st.status, theme)"
                stroke-width="6"
                stroke-linecap="square"
                pointer-events="none"
              />
              <template v-else>
                <line
                  :x1="-st.halfWidth"
                  y1="-10"
                  x2="0"
                  y2="-10"
                  :stroke="getStatusColor(st.status, theme)"
                  stroke-width="4"
                  stroke-linecap="square"
                  pointer-events="none"
                />
                <line
                  :x1="-st.halfWidth"
                  y1="10"
                  x2="0"
                  y2="10"
                  :stroke="getStatusColor(st.status, theme)"
                  stroke-width="4"
                  stroke-linecap="square"
                  pointer-events="none"
                />
              </template>
            </template>
            <template v-if="st.railCapEast">
              <line
                v-if="st.isSingleTrack"
                x1="0"
                y1="0"
                :x2="st.halfWidth"
                y2="0"
                :stroke="getStatusColor(st.status, theme)"
                stroke-width="6"
                stroke-linecap="square"
                pointer-events="none"
              />
              <template v-else>
                <line
                  x1="0"
                  y1="-10"
                  :x2="st.halfWidth"
                  y2="-10"
                  :stroke="getStatusColor(st.status, theme)"
                  stroke-width="4"
                  stroke-linecap="square"
                  pointer-events="none"
                />
                <line
                  x1="0"
                  y1="10"
                  :x2="st.halfWidth"
                  y2="10"
                  :stroke="getStatusColor(st.status, theme)"
                  stroke-width="4"
                  stroke-linecap="square"
                  pointer-events="none"
                />
              </template>
            </template>

            <!-- Outer bypass track cues for 4-track double-island stations without separate passing-loop -->
            <template v-if="st.platformType === 'double-island-4' && !st.hasPassingLoop">
              <path
                :d="`M ${st.railCapWest ? -st.halfWidth : -st.halfWidth - 12},${st.railCapWest ? -26 : -10} L ${-st.halfWidth},-26 L ${st.halfWidth},-26 ${st.railCapEast ? '' : `L ${st.halfWidth + 12},-10`}`"
                fill="none"
                :stroke="getStatusColor(st.status, theme)"
                stroke-width="2.2"
                stroke-opacity="0.85"
                stroke-linejoin="round"
                pointer-events="none"
              />
              <path
                :d="`M ${st.railCapWest ? -st.halfWidth : -st.halfWidth - 12},${st.railCapWest ? 26 : 10} L ${-st.halfWidth},26 L ${st.halfWidth},26 ${st.railCapEast ? '' : `L ${st.halfWidth + 12},10`}`"
                fill="none"
                :stroke="getStatusColor(st.status, theme)"
                stroke-width="2.2"
                stroke-opacity="0.85"
                stroke-linejoin="round"
                pointer-events="none"
              />
            </template>

            <!-- Selection ring -->
            <rect
              v-if="isSelected('station', st.id)"
              :x="-st.halfWidth - 4"
              :y="st.topY - 4"
              :width="st.halfWidth * 2 + 8"
              :height="st.bottomY - st.topY + 8"
              rx="5"
              fill="none"
              stroke="var(--fluent-accent)"
              stroke-width="2.5"
              class="selection-pulse"
            />

            <!-- Ventilation shaft (square with cross mark) -->
            <g v-if="st.type === 'ventilation_shaft'">
              <rect
                x="-10"
                y="-10"
                width="20"
                height="20"
                rx="3"
                :fill="getStatusColor(st.status, theme)"
                stroke="var(--fluent-station-stroke)"
                :stroke-width="isHovered('station', st.id) ? 2.6 : 1.8"
              />
              <path
                d="M -5,-5 L 5,5 M 5,-5 L -5,5"
                stroke="var(--fluent-station-stroke)"
                stroke-width="1.4"
                stroke-opacity="0.72"
                pointer-events="none"
              />
            </g>
            <!-- Platform block representations (island / side / stacked / double-island / single) -->
            <g v-else>
              <rect
                v-if="!st.hasInStationTrack"
                :x="-st.halfWidth"
                :y="st.topY"
                :width="st.halfWidth * 2"
                :height="st.bottomY - st.topY"
                fill="transparent"
              />
              <rect
                v-for="(pf, pIdx) in st.platforms"
                :key="pIdx"
                :x="pf.x"
                :y="pf.y"
                :width="pf.width"
                :height="pf.height"
                :rx="pf.rx ?? 2"
                :fill="getStatusColor(st.status, theme)"
                :fill-opacity="pf.layer === 'inactive' ? 0.12 : pf.layer === 'stacked-lower' ? 0.24 : 1"
                :stroke="pf.layer === 'inactive' ? getStatusColor('废弃', theme) : pf.layer === 'stacked-lower' ? getStatusColor(st.status, theme) : 'var(--fluent-station-stroke)'"
                :stroke-width="pf.strokeWidth ?? (pf.layer === 'stacked-lower' ? (isHovered('station', st.id) ? 2.1 : 1.5) : ((theme === 'high-contrast' ? 2.4 : 1.6) + (isHovered('station', st.id) ? 0.8 : 0)))"
                :stroke-dasharray="pf.layer === 'stacked-lower' || pf.layer === 'inactive' ? '3.5 2' : undefined"
              />
              <template v-if="st.platformType === 'stacked'">
                <text
                  v-if="st.stackedTopFloor"
                  x="0"
                  y="-15"
                  text-anchor="middle"
                  font-size="8.5"
                  :font-weight="st.stackedUpperRail !== 'bottom' ? 700 : 600"
                  :fill="st.stackedUpperRail !== 'bottom' ? 'var(--fluent-text-primary)' : 'var(--fluent-text-secondary)'"
                  paint-order="stroke"
                  stroke="var(--fluent-bg-canvas)"
                  stroke-width="2.5"
                  stroke-linejoin="round"
                  pointer-events="none"
                >
                  {{ st.stackedTopFloor }}
                </text>
                <text
                  v-if="st.stackedBottomFloor"
                  x="0"
                  y="21.5"
                  text-anchor="middle"
                  font-size="8.5"
                  :font-weight="st.stackedUpperRail === 'bottom' ? 700 : 600"
                  :fill="st.stackedUpperRail === 'bottom' ? 'var(--fluent-text-primary)' : 'var(--fluent-text-secondary)'"
                  paint-order="stroke"
                  stroke="var(--fluent-bg-canvas)"
                  stroke-width="2.5"
                  stroke-linejoin="round"
                  pointer-events="none"
                >
                  {{ st.stackedBottomFloor }}
                </text>
              </template>
            </g>
          </g>
        </g>

        <!-- 8. Labels (Primary station names + transfer line subtitle; secondary siding labels follow LOD) -->
        <g class="layer-labels" pointer-events="none">
          <template v-for="lbl in ir.labels" :key="lbl.id">
            <template v-if="lbl.priority === 'primary' || showSecondaryLabels">
              <text
                :x="lbl.x"
                :y="lbl.y"
                :text-anchor="lbl.anchor"
                :font-size="lbl.priority === 'primary' ? 12.5 : 10"
                :font-weight="lbl.priority === 'primary' ? 600 : 500"
                :font-style="lbl.italic ? 'italic' : 'normal'"
                :fill="lbl.colorHint === 'muted' ? 'var(--fluent-text-secondary)' : 'var(--fluent-text-primary)'"
                paint-order="stroke"
                stroke="var(--fluent-bg-canvas)"
                stroke-width="3.5"
                stroke-linejoin="round"
              >
                {{ lbl.text }}
              </text>
              <text
                v-if="lbl.priority === 'primary' && lbl.transferLines && lbl.transferLines.length > 0"
                :x="lbl.x"
                :y="lbl.y + 13.5"
                :text-anchor="lbl.anchor"
                font-size="10"
                font-weight="500"
                paint-order="stroke"
                stroke="var(--fluent-bg-canvas)"
                stroke-width="3.5"
                stroke-linejoin="round"
              >
                <tspan fill="var(--fluent-text-secondary)">换乘</tspan><template v-for="(lineToken, tIdx) in lbl.transferLines" :key="`${lbl.id}_tr_${tIdx}`"><tspan v-if="tIdx > 0" fill="var(--fluent-text-secondary)">、</tspan><tspan :fill="resolveTransferLineColor(lineToken, theme, cityCode, lineColorMap)" font-weight="600">{{ parseTransferLineToken(lineToken).lineName }}</tspan><tspan v-if="parseTransferLineToken(lineToken).suffix" fill="var(--fluent-text-secondary)">{{ parseTransferLineToken(lineToken).suffix }}</tspan></template>
              </text>
            </template>
          </template>
        </g>
      </g>
    </svg>

    <!-- Desktop Hover Tooltip -->
    <div
      v-show="tooltipState.visible"
      ref="tooltipRef"
      class="hidden md:block fixed left-0 top-0 z-50 pointer-events-none fluent-card rounded-lg px-3 py-2 text-xs max-w-xs"
      :style="{ boxShadow: 'var(--fluent-shadow-elevated)' }"
    >
      <div class="font-semibold text-sm mb-1 flex items-center gap-2">
        <span
          class="inline-block w-2.5 h-2.5 rounded-full shrink-0"
          :style="{ backgroundColor: getStatusColor(tooltipState.status, theme) }"
        />
        <span>{{ tooltipState.title }}</span>
      </div>
      <div class="text-[var(--fluent-text-secondary)] space-y-0.5">
        <div>状态：<span class="text-[var(--fluent-text-primary)] font-medium">{{ tooltipState.status }}</span></div>
        <div v-if="tooltipState.subtitle">{{ tooltipState.subtitle }}</div>
        <div v-if="tooltipState.note" class="pt-0.5 text-[11px] opacity-90">{{ tooltipState.note }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { select } from 'd3-selection';
import 'd3-transition';
import { zoom as d3Zoom, zoomIdentity, type ZoomBehavior, type ZoomTransform } from 'd3-zoom';
import {
  compileLineLayout,
  getStatusColor,
  getTrackDashArray,
  parseTransferLineToken,
  resolveTransferLineColor,
  type CompiledLineIR,
  type IRDepotBox,
  type IRPortalArrow,
  type IRStationNode,
  type IRTrack,
  type LineData,
  type ThemeMode,
} from '@subway/shared';
import type { SelectedEntity } from '../../stores/app';
import { trackSvgPath } from '../../utils/trackSvg';

export interface CanvasViewport {
  x: number;
  y: number;
  k: number;
  width: number;
  height: number;
}

const props = defineProps<{
  lineData: LineData;
  theme: ThemeMode;
  selectedEntity: SelectedEntity | null;
  statusFilter: string | null;
  bottomInset?: number;
  cityCode?: string;
  lineColorMap?: Record<string, string>;
}>();

const emit = defineEmits<{
  (e: 'select', entity: SelectedEntity): void;
  (e: 'zoom-change', k: number): void;
  (e: 'viewport-change', viewport: CanvasViewport): void;
  (e: 'background-click'): void;
}>();

const containerRef = ref<HTMLDivElement | null>(null);
const svgRef = ref<SVGSVGElement | null>(null);
const viewportGroupRef = ref<SVGGElement | null>(null);
const tooltipRef = ref<HTMLDivElement | null>(null);

const showSecondaryLabels = ref(true);
let currentTransform: ZoomTransform = zoomIdentity;

const ir = computed<CompiledLineIR>(() => compileLineLayout(props.lineData));

const renderedTracks = computed(() => {
  const theme = props.theme;
  const baseStroke = theme === 'high-contrast' ? '#333333' : 'rgba(148, 163, 184, 0.25)';
  return ir.value.tracks.map((tr) => ({
    tr,
    pathD: trackSvgPath(tr),
    color: getStatusColor(tr.status, theme),
    dashArray: getTrackDashArray(tr.status, tr.style),
    baseStroke,
  }));
});

const hoveredKey = ref<string | null>(null);
const tooltipState = ref({
  visible: false,
  title: '',
  status: '',
  subtitle: '',
  note: '',
});

let zoomBehavior: ZoomBehavior<SVGSVGElement, unknown> | null = null;
let resizeObserver: ResizeObserver | null = null;
let lastViewportSize: { width: number; height: number } | null = null;
let gestureStartTransform: ZoomTransform | null = null;
let suppressNextCanvasClick = false;
let latestTargetTransform: ZoomTransform = zoomIdentity;
let autoShiftedDeltaY = 0;
let fitRafId: number | null = null;
let fittedWithZeroContainer = false;

function emitViewport(t: ZoomTransform = currentTransform) {
  const width = containerRef.value?.clientWidth || 800;
  const height = containerRef.value?.clientHeight || 500;
  emit('viewport-change', { x: t.x, y: t.y, k: t.k, width, height });
}

function isSelected(kind: string, id: string): boolean {
  return props.selectedEntity?.entityKind === kind && props.selectedEntity?.entityId === id;
}

function isHovered(kind: string, id: string): boolean {
  return hoveredKey.value === `${kind}:${id}`;
}

function getElementOpacity(status: string, entityKind: string, entityId: string): number {
  if (!props.statusFilter) return 1;
  if (props.selectedEntity?.entityKind === entityKind && props.selectedEntity?.entityId === entityId) {
    return 1;
  }
  return status === props.statusFilter ? 1 : 0.18;
}

function selectItem(
  entityKind: SelectedEntity['entityKind'],
  entityId: string,
  label: string,
  status: string,
  note?: string,
) {
  emit('select', { entityKind, entityId, label, status, note });
}

function onSvgClick(e: MouseEvent) {
  if (e.defaultPrevented || suppressNextCanvasClick) {
    suppressNextCanvasClick = false;
    return;
  }
  emit('background-click');
}

function computeTooltipPos(clientX: number, clientY: number): { x: number; y: number } {
  const x = Math.min(window.innerWidth - 260, Math.max(12, clientX + 14));
  const nearBottom = clientY + 110 > window.innerHeight;
  const y = nearBottom ? Math.max(12, clientY - 96) : Math.max(12, clientY - 24);
  return { x, y };
}

function positionTooltipEl(clientX: number, clientY: number) {
  if (!tooltipRef.value) return;
  const pos = computeTooltipPos(clientX, clientY);
  tooltipRef.value.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
}

function onPointerMove(e: MouseEvent) {
  positionTooltipEl(e.clientX, e.clientY);
}

function onStationEnter(e: MouseEvent, st: IRStationNode) {
  hoveredKey.value = `station:${st.id}`;
  const parts: string[] = [];
  if (st.platformType === 'stacked' && st.stackedTopFloor && st.stackedBottomFloor) {
    parts.push(`叠落站台（图上股 ${st.stackedTopFloor} / 图下股 ${st.stackedBottomFloor}）`);
  }
  if (st.transferLines.length) {
    parts.push(`换乘：${st.transferLines.join('、')}`);
  }
  tooltipState.value = {
    visible: true,
    title: st.type === 'ventilation_shaft' ? `${st.name}（风井）` : st.name,
    status: st.status,
    subtitle: parts.join(' · '),
    note: st.note ?? '',
  };
  positionTooltipEl(e.clientX, e.clientY);
}

function onTrackEnter(e: MouseEvent, tr: IRTrack) {
  hoveredKey.value = `${tr.entityKind}:${tr.entityId}`;
  tooltipState.value = {
    visible: true,
    title: tr.label || '轨道区段',
    status: tr.status,
    subtitle: tr.progress !== undefined ? `施工进度：${tr.progress}%` : '',
    note: tr.note ?? '',
  };
  positionTooltipEl(e.clientX, e.clientY);
}

function onDepotEnter(e: MouseEvent, dep: IRDepotBox) {
  hoveredKey.value = `depot:${dep.id}`;
  tooltipState.value = {
    visible: true,
    title: dep.name,
    status: dep.status,
    subtitle: `接轨站：${dep.connectionLabel}`,
    note: dep.note ?? '',
  };
  positionTooltipEl(e.clientX, e.clientY);
}

function onPortalEnter(e: MouseEvent, pt: IRPortalArrow) {
  hoveredKey.value = `${pt.entityKind}:${pt.entityId}`;
  tooltipState.value = {
    visible: true,
    title: pt.label,
    status: pt.status,
    subtitle: pt.portalType === 'loop-wrap' ? '环线首末接续' : '跨线联络 / 贯通通道',
    note: '',
  };
  positionTooltipEl(e.clientX, e.clientY);
}

function onPointerLeave() {
  hoveredKey.value = null;
  tooltipState.value.visible = false;
}

function getVisibleHeight(insetOverride?: number): number {
  const height = containerRef.value?.clientHeight || 500;
  const rawInset = insetOverride ?? props.bottomInset ?? 0;
  const inset = Math.max(0, Math.min(rawInset, Math.max(0, height - 140)));
  return height - inset;
}

function applyTransform(target: ZoomTransform, animate = true, duration = 300) {
  if (!svgRef.value || !zoomBehavior) return;
  latestTargetTransform = target;
  const sel = select(svgRef.value);
  if (animate) {
    sel.transition().duration(duration).call(zoomBehavior.transform, target);
  } else {
    sel.call(zoomBehavior.transform, target);
  }
}

function fitToView(animate = true) {
  if (!svgRef.value || !containerRef.value || !zoomBehavior) return;
  autoShiftedDeltaY = 0;
  fittedWithZeroContainer = containerRef.value.clientWidth === 0 || containerRef.value.clientHeight === 0;
  const width = containerRef.value.clientWidth || 800;
  const visibleHeight = getVisibleHeight();
  const b = ir.value.bounds;

  const scaleX = width / b.width;
  const scaleY = visibleHeight / b.height;
  // Keep initial zoom readable even on very long lines (like Beijing Line 1 / Tianjin Line 1)
  const fitScale = Math.min(scaleX, scaleY) * 0.92;
  const scale = Math.max(0.78, Math.min(1.35, fitScale));

  const tx = scale > scaleX * 0.92
    ? 48 - b.minX * scale
    : (width - b.width * scale) / 2 - b.minX * scale;
  const ty = (visibleHeight - b.height * scale) / 2 - b.minY * scale;

  applyTransform(zoomIdentity.translate(tx, ty).scale(scale), animate);
}

function zoomBy(factor: number) {
  if (!svgRef.value || !containerRef.value || !zoomBehavior) return;
  autoShiftedDeltaY = 0;
  const width = containerRef.value.clientWidth || 800;
  const visibleHeight = getVisibleHeight();
  const cx = width / 2;
  const cy = visibleHeight / 2;
  const t = latestTargetTransform;
  const nextK = Math.max(0.2, Math.min(4, t.k * factor));
  const ratio = nextK / t.k;
  const nextX = cx - (cx - t.x) * ratio;
  const nextY = cy - (cy - t.y) * ratio;
  applyTransform(zoomIdentity.translate(nextX, nextY).scale(nextK), true, 220);
}

function zoomToPoint(wx: number, wy: number, animate = true, insetOverride?: number) {
  if (!containerRef.value) return;
  autoShiftedDeltaY = 0;
  const width = containerRef.value.clientWidth || 800;
  const visibleHeight = getVisibleHeight(insetOverride);
  const targetK = Math.max(1.15, latestTargetTransform.k);
  const tx = width / 2 - wx * targetK;
  const ty = visibleHeight / 2 - wy * targetK;
  applyTransform(zoomIdentity.translate(tx, ty).scale(targetK), animate);
}

function zoomToStation(stationId: string, insetOverride?: number) {
  const pos = ir.value.stationPositions[stationId];
  if (!pos) return;
  zoomToPoint(pos.x, pos.y, true, insetOverride);
}

function zoomToEntity(kind: string, id: string, insetOverride?: number): boolean {
  if (kind === 'station') {
    const pos = ir.value.stationPositions[id];
    if (!pos) return false;
    zoomToPoint(pos.x, pos.y, true, insetOverride);
    return true;
  }
  if (kind === 'depot') {
    const dep = ir.value.depots.find((d) => d.id === id);
    if (!dep) return false;
    zoomToPoint(dep.x + dep.width / 2, dep.y + dep.height / 2, true, insetOverride);
    return true;
  }
  const matching = ir.value.tracks.filter((t) => t.entityId === id);
  const allPts = matching.flatMap((t) => t.points);
  if (allPts.length > 0) {
    const minX = Math.min(...allPts.map((p) => p.x));
    const maxX = Math.max(...allPts.map((p) => p.x));
    const minY = Math.min(...allPts.map((p) => p.y));
    const maxY = Math.max(...allPts.map((p) => p.y));
    zoomToPoint((minX + maxX) / 2, (minY + maxY) / 2, true, insetOverride);
    return true;
  }
  const portal = ir.value.portals.find((p) => p.entityId === id);
  if (portal) {
    zoomToPoint(portal.x, portal.y, true, insetOverride);
    return true;
  }
  const stPos = ir.value.stationPositions[id];
  if (stPos) {
    zoomToPoint(stPos.x, stPos.y, true, insetOverride);
    return true;
  }
  return false;
}

function panToWorld(wx: number, wy: number) {
  if (!containerRef.value) return;
  autoShiftedDeltaY = 0;
  const width = containerRef.value.clientWidth || 800;
  const visibleHeight = getVisibleHeight();
  const k = latestTargetTransform.k;
  applyTransform(zoomIdentity.translate(width / 2 - wx * k, visibleHeight / 2 - wy * k).scale(k), false);
}

function getEntityWorldBounds(
  kind: string,
  id: string,
): { cx: number; cy: number; minY: number; maxY: number } | null {
  if (kind === 'station') {
    const pos = ir.value.stationPositions[id];
    if (!pos) return null;
    return { cx: pos.x, cy: pos.y, minY: pos.y - 24, maxY: pos.y + 42 };
  }
  if (kind === 'depot') {
    const dep = ir.value.depots.find((d) => d.id === id);
    if (!dep) return null;
    return {
      cx: dep.x + dep.width / 2,
      cy: dep.y + dep.height / 2,
      minY: dep.y - 8,
      maxY: dep.y + dep.height + 12,
    };
  }
  const matching = ir.value.tracks.filter((t) => t.entityId === id);
  const allPts = matching.flatMap((t) => t.points);
  if (allPts.length > 0) {
    const minX = Math.min(...allPts.map((p) => p.x));
    const maxX = Math.max(...allPts.map((p) => p.x));
    const minY = Math.min(...allPts.map((p) => p.y));
    const maxY = Math.max(...allPts.map((p) => p.y));
    return {
      cx: (minX + maxX) / 2,
      cy: (minY + maxY) / 2,
      minY: minY - 12,
      maxY: maxY + 24,
    };
  }
  const portal = ir.value.portals.find((p) => p.entityId === id);
  if (portal) {
    return { cx: portal.x, cy: portal.y, minY: portal.y - 16, maxY: portal.y + 16 };
  }
  const stPos = ir.value.stationPositions[id];
  if (stPos) {
    return { cx: stPos.x, cy: stPos.y, minY: stPos.y - 24, maxY: stPos.y + 42 };
  }
  return null;
}

function avoidBottomInset(
  inset: number,
  target?: { entityKind: string; entityId: string } | null,
) {
  if (!containerRef.value || inset <= 0) return;
  const visibleHeight = getVisibleHeight(inset);
  const t = latestTargetTransform;

  const eb = target ? getEntityWorldBounds(target.entityKind, target.entityId) : null;
  const b = ir.value.bounds;
  const fallbackCy = (b.minY + b.maxY) / 2;
  const cy = eb ? eb.cy : fallbackCy;
  const minY = eb ? eb.minY : fallbackCy - Math.min(40, b.height / 2);
  const maxY = eb ? eb.maxY : fallbackCy + Math.min(56, b.height / 2);

  const screenTop = minY * t.k + t.y;
  const screenBottom = maxY * t.k + t.y;
  const safeBottom = visibleHeight - 28;
  const safeTop = 20;

  if (screenBottom > safeBottom || screenTop < safeTop) {
    const desiredY = visibleHeight / 2 - cy * t.k;
    const deltaY = desiredY - t.y;
    if (Math.abs(deltaY) >= 4) {
      autoShiftedDeltaY += deltaY;
      applyTransform(zoomIdentity.translate(t.x, desiredY).scale(t.k), true, 260);
    }
  }
}

function restoreBottomInsetShift() {
  if (Math.abs(autoShiftedDeltaY) < 2) {
    autoShiftedDeltaY = 0;
    return;
  }
  const t = latestTargetTransform;
  const restoredY = t.y - autoShiftedDeltaY;
  autoShiftedDeltaY = 0;
  applyTransform(zoomIdentity.translate(t.x, restoredY).scale(t.k), true, 260);
}

onMounted(() => {
  if (!svgRef.value) return;
  zoomBehavior = d3Zoom<SVGSVGElement, unknown>()
    .scaleExtent([0.2, 4])
    .clickDistance(4)
    .on('start', (event) => {
      if (event.sourceEvent) {
        gestureStartTransform = event.transform;
        suppressNextCanvasClick = false;
      }
    })
    .on('zoom', (event) => {
      currentTransform = event.transform;
      latestTargetTransform = event.transform;
      viewportGroupRef.value?.setAttribute(
        'transform',
        `translate(${event.transform.x}, ${event.transform.y}) scale(${event.transform.k})`,
      );
      const shouldShowLabels = event.transform.k >= 0.55;
      if (shouldShowLabels !== showSecondaryLabels.value) {
        showSecondaryLabels.value = shouldShowLabels;
      }
      if (event.sourceEvent) {
        autoShiftedDeltaY = 0;
        if (
          gestureStartTransform &&
          (Math.hypot(
            event.transform.x - gestureStartTransform.x,
            event.transform.y - gestureStartTransform.y,
          ) > 4 ||
            Math.abs(event.transform.k - gestureStartTransform.k) > 0.001)
        ) {
          suppressNextCanvasClick = true;
        }
      }
      emit('zoom-change', event.transform.k);
      emitViewport(event.transform);
    });

  select(svgRef.value).call(zoomBehavior);
  fitToView(false);

  if (containerRef.value && typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => {
      const el = containerRef.value;
      if (el) {
        const width = el.clientWidth;
        const height = getVisibleHeight();
        if (fittedWithZeroContainer && width > 0 && el.clientHeight > 0) {
          lastViewportSize = { width, height };
          fitToView(false);
          emitViewport();
          return;
        }
        // Keep the world point at the visible viewport center fixed across resizes,
        // so shrinking the window never pushes the fitted line out of view.
        if (lastViewportSize && (width !== lastViewportSize.width || height !== lastViewportSize.height)) {
          const t = latestTargetTransform;
          applyTransform(
            zoomIdentity
              .translate(t.x + (width - lastViewportSize.width) / 2, t.y + (height - lastViewportSize.height) / 2)
              .scale(t.k),
            false,
          );
        }
        lastViewportSize = { width, height };
      }
      emitViewport();
    });
    resizeObserver.observe(containerRef.value);
  }
});

watch(
  () => props.lineData,
  () => {
    if (fitRafId !== null) cancelAnimationFrame(fitRafId);
    fitRafId = requestAnimationFrame(() => {
      fitRafId = null;
      fitToView(false);
    });
  },
);

onBeforeUnmount(() => {
  if (fitRafId !== null) {
    cancelAnimationFrame(fitRafId);
    fitRafId = null;
  }
  if (svgRef.value) {
    select(svgRef.value).interrupt().on('.zoom', null);
  }
  resizeObserver?.disconnect();
});

defineExpose({
  fitToView,
  zoomBy,
  zoomToStation,
  zoomToEntity,
  panToWorld,
  avoidBottomInset,
  restoreBottomInsetShift,
  getIR: () => ir.value,
});
</script>
