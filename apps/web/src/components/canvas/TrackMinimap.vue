<template>
  <div class="hidden sm:block absolute bottom-4 left-4 z-20">
    <div v-if="collapsed" class="fluent-card rounded-xl p-1">
      <button
        type="button"
        class="fluent-btn rounded-lg px-2.5 py-1.5 text-xs flex items-center gap-1.5 cursor-pointer border-0"
        title="展开全线缩略图"
        @click="collapsed = false"
      >
        <MapIcon class="w-3.5 h-3.5" />
        <span>小地图</span>
      </button>
    </div>

    <div
      v-else
      class="fluent-card rounded-xl p-2 space-y-1.5 shadow-lg w-60"
    >
      <div class="flex items-center justify-between text-[11px] text-[var(--fluent-text-secondary)] px-0.5">
        <span class="font-medium flex items-center gap-1">
          <MapIcon class="w-3 h-3" />
          全线概览
        </span>
        <button
          type="button"
          class="bg-transparent border-0 text-[var(--fluent-text-secondary)] hover:text-[var(--fluent-text-primary)] cursor-pointer p-0.5"
          title="收起小地图"
          @click="collapsed = true"
        >
          <Minimize2 class="w-3 h-3" />
        </button>
      </div>

      <svg
        ref="miniSvgRef"
        :viewBox="`${ir.bounds.minX} ${ir.bounds.minY} ${ir.bounds.width} ${ir.bounds.height}`"
        class="w-full h-20 rounded-lg bg-[var(--fluent-bg-canvas)] border border-[var(--fluent-border)] cursor-crosshair block"
        preserveAspectRatio="xMidYMid meet"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerUp"
      >
        <path
          v-for="tr in ir.tracks"
          :key="`m_${tr.id}`"
          :d="trackSvgPath(tr)"
          fill="none"
          :stroke="getStatusColor(tr.status, theme)"
          :stroke-width="tr.isMainLine ? 2.2 : 1.2"
          vector-effect="non-scaling-stroke"
          stroke-linecap="round"
        />
        <circle
          v-for="st in ir.stations"
          :key="`mst_${st.id}`"
          :cx="st.x"
          :cy="st.y"
          :r="stationDotRadius"
          :fill="getStatusColor(st.status, theme)"
        />
        <rect
          v-if="viewportBox"
          :x="viewportBox.x"
          :y="viewportBox.y"
          :width="viewportBox.w"
          :height="viewportBox.h"
          fill="var(--fluent-accent)"
          fill-opacity="0.14"
          stroke="var(--fluent-accent)"
          stroke-width="1.5"
          vector-effect="non-scaling-stroke"
          rx="4"
        />
      </svg>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { Map as MapIcon, Minimize2 } from 'lucide-vue-next';
import { getStatusColor, type CompiledLineIR, type ThemeMode } from '@subway/shared';
import type { CanvasViewport } from './TrackCanvas.vue';
import { trackSvgPath } from '../../utils/trackSvg';

const props = defineProps<{
  ir: CompiledLineIR;
  theme: ThemeMode;
  viewport: CanvasViewport | null;
  bottomInset?: number;
}>();

const emit = defineEmits<{
  (e: 'pan-to', wx: number, wy: number): void;
}>();

const collapsed = ref(false);
const dragging = ref(false);
const miniSvgRef = ref<SVGSVGElement | null>(null);

const stationDotRadius = computed(() =>
  Math.max(4, Math.max(props.ir.bounds.width, props.ir.bounds.height) * 0.004),
);

const viewportBox = computed(() => {
  if (!props.viewport) return null;
  const { x, y, k, width, height } = props.viewport;
  if (!k) return null;
  const rawInset = props.bottomInset ?? 0;
  const inset = Math.max(0, Math.min(rawInset, Math.max(0, height - 140)));
  const visibleHeight = height - inset;
  const wx = -x / k;
  const wy = -y / k;
  const ww = width / k;
  const wh = visibleHeight / k;
  return {
    x: wx,
    y: wy,
    w: Math.max(20, ww),
    h: Math.max(20, wh),
  };
});

function emitWorldPoint(e: PointerEvent) {
  const svg = miniSvgRef.value;
  if (!svg) return;
  const ctm = svg.getScreenCTM();
  if (!ctm) return;
  const pt = svg.createSVGPoint();
  pt.x = e.clientX;
  pt.y = e.clientY;
  const world = pt.matrixTransform(ctm.inverse());
  emit('pan-to', world.x, world.y);
}

function onPointerDown(e: PointerEvent) {
  dragging.value = true;
  (e.currentTarget as Element).setPointerCapture(e.pointerId);
  emitWorldPoint(e);
}

function onPointerMove(e: PointerEvent) {
  if (!dragging.value) return;
  emitWorldPoint(e);
}

function onPointerUp(e: PointerEvent) {
  if (!dragging.value) return;
  dragging.value = false;
  try {
    (e.currentTarget as Element).releasePointerCapture(e.pointerId);
  } catch {
    // ignore
  }
}
</script>
