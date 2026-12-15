<template>
  <div
    v-if="visible"
    class="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/40 p-0 md:p-4"
    @click.self="$emit('close')"
  >
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legend-dialog-title"
      class="fluent-card w-full md:max-w-lg rounded-t-2xl md:rounded-xl max-h-[84vh] flex flex-col overflow-hidden"
      style="background-color: var(--fluent-surface-solid); backdrop-filter: none; -webkit-backdrop-filter: none;"
    >
      <div class="flex items-center justify-between px-5 py-3.5 border-b border-[var(--fluent-border)]">
        <div class="flex items-center gap-2">
          <MapIcon class="w-4 h-4 text-[var(--fluent-accent)]" />
          <h3 id="legend-dialog-title" class="text-base font-semibold m-0">配线与施工状态图例</h3>
        </div>
        <button
          type="button"
          class="fluent-btn rounded-md p-1.5 cursor-pointer inline-flex items-center justify-center"
          aria-label="关闭图例"
          @click="$emit('close')"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <div class="p-5 overflow-y-auto space-y-5 text-sm">
        <section v-for="group in LEGEND_STATUS_GROUPS" :key="group.id">
          <h4 class="text-xs font-semibold uppercase tracking-wider text-[var(--fluent-text-secondary)] mb-2.5">
            {{ group.title }}
          </h4>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              v-for="st in group.statuses"
              :key="st"
              type="button"
              class="flex items-center gap-2.5 p-2 rounded-lg border text-left cursor-pointer transition-colors"
              :class="activeFilter === st ? 'border-[var(--fluent-accent)] bg-[var(--fluent-surface-hover)]' : 'border-[var(--fluent-border)] hover:bg-[var(--fluent-surface-hover)]'"
              @click="$emit('toggle-filter', st)"
            >
              <svg width="28" height="10" viewBox="0 0 28 10" class="shrink-0" aria-hidden="true">
                <line
                  x1="2"
                  y1="5"
                  x2="26"
                  y2="5"
                  stroke-width="3"
                  stroke-linecap="round"
                  :stroke="getStatusColor(st, theme)"
                  :stroke-dasharray="getTrackDashArray(st)"
                />
              </svg>
              <div class="min-w-0">
                <div class="font-medium truncate">{{ getStatusMeta(st).label }}</div>
                <div class="text-[11px] text-[var(--fluent-text-secondary)] truncate">
                  {{ getStatusMeta(st).description }}
                </div>
              </div>
            </button>
          </div>
        </section>

        <section>
          <h4 class="text-xs font-semibold uppercase tracking-wider text-[var(--fluent-text-secondary)] mb-2.5">
            配线与工程符号
          </h4>
          <div class="grid grid-cols-2 gap-2 text-xs text-[var(--fluent-text-secondary)]">
            <div class="flex items-center gap-2 p-2 rounded border border-[var(--fluent-border)]">
              <svg width="26" height="18" viewBox="0 0 26 18" class="shrink-0" aria-hidden="true">
                <line x1="1" y1="4" x2="25" y2="4" stroke="var(--fluent-accent)" stroke-width="2" />
                <line x1="1" y1="14" x2="25" y2="14" stroke="var(--fluent-accent)" stroke-width="2" />
                <rect x="5" y="6.5" width="16" height="5" rx="1.5" fill="var(--fluent-accent)" stroke="var(--fluent-station-stroke)" stroke-width="1" />
              </svg>
              <span>岛式站台</span>
            </div>
            <div class="flex items-center gap-2 p-2 rounded border border-[var(--fluent-border)]">
              <svg width="26" height="18" viewBox="0 0 26 18" class="shrink-0" aria-hidden="true">
                <rect x="5" y="1" width="16" height="3.5" rx="1" fill="var(--fluent-accent)" />
                <line x1="1" y1="6" x2="25" y2="6" stroke="var(--fluent-accent)" stroke-width="1.8" />
                <line x1="1" y1="12" x2="25" y2="12" stroke="var(--fluent-accent)" stroke-width="1.8" />
                <rect x="5" y="13.5" width="16" height="3.5" rx="1" fill="var(--fluent-accent)" />
              </svg>
              <span>侧式站台（中间可设停车线）</span>
            </div>
            <div class="flex items-center gap-2 p-2 rounded border border-[var(--fluent-border)]">
              <svg width="26" height="22" viewBox="0 0 26 22" class="shrink-0" aria-hidden="true">
                <rect x="4" y="4" width="15" height="4.5" rx="1" fill="var(--fluent-accent)" stroke="var(--fluent-station-stroke)" stroke-width="0.8" />
                <rect x="7" y="10.5" width="15" height="4.5" rx="1" fill="var(--fluent-accent)" fill-opacity="0.24" stroke="var(--fluent-accent)" stroke-width="1" stroke-dasharray="2.5 1.5" />
                <text x="13" y="20.5" text-anchor="middle" font-size="5.5" fill="currentColor">-2F / -3F</text>
              </svg>
              <span>叠落站台（实心上层 / 虚框下层）</span>
            </div>
            <div class="flex items-center gap-2 p-2 rounded border border-[var(--fluent-border)]">
              <svg width="26" height="18" viewBox="0 0 26 18" class="shrink-0" aria-hidden="true">
                <rect x="7" y="3" width="12" height="12" rx="2" fill="var(--fluent-accent)" />
                <path d="M10 6 L16 12 M16 6 L10 12" stroke="var(--fluent-station-stroke)" stroke-width="1.2" />
              </svg>
              <span>区间风井 / 盾构井</span>
            </div>
            <div class="flex items-center gap-2 p-2 rounded border border-[var(--fluent-border)]">
              <svg width="26" height="18" viewBox="0 0 26 18" class="shrink-0" aria-hidden="true">
                <line x1="2" y1="4" x2="24" y2="4" stroke="currentColor" stroke-width="1.8" />
                <line x1="2" y1="14" x2="24" y2="14" stroke="currentColor" stroke-width="1.8" />
                <line x1="7" y1="4" x2="19" y2="14" stroke="currentColor" stroke-width="1.6" />
                <line x1="7" y1="14" x2="19" y2="4" stroke="currentColor" stroke-width="1.6" />
              </svg>
              <span>单渡线 / 交叉渡线</span>
            </div>
            <div class="flex items-center gap-2 p-2 rounded border border-[var(--fluent-border)]">
              <svg width="26" height="18" viewBox="0 0 26 18" class="shrink-0" aria-hidden="true">
                <line x1="4" y1="9" x2="19" y2="9" stroke="currentColor" stroke-width="2" />
                <line x1="19" y1="4" x2="19" y2="14" stroke="currentColor" stroke-width="2.5" />
              </svg>
              <span>尽头停车线 / 车挡</span>
            </div>
          </div>
          <p class="mt-2 text-[11px] text-[var(--fluent-text-secondary)]">
            叠落站台实心方块为上层（浅层），虚线浅底为下层（深层），各自紧贴对应行车股道；换乘站将在站名下方第二行以对应线路主题色标注「换乘X号线」。
          </p>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Map as MapIcon, X } from 'lucide-vue-next';
import {
  LEGEND_STATUS_GROUPS,
  getStatusColor,
  getStatusMeta,
  getTrackDashArray,
  type ThemeMode,
} from '@subway/shared';

defineProps<{
  visible: boolean;
  theme: ThemeMode;
  activeFilter: string | null;
}>();

defineEmits<{
  (e: 'close'): void;
  (e: 'toggle-filter', status: string): void;
}>();
</script>
