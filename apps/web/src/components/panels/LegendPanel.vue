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
              <svg width="22" height="18" viewBox="0 0 22 18" class="shrink-0" aria-hidden="true">
                <circle cx="11" cy="9" r="6" fill="var(--fluent-accent)" />
                <circle cx="11" cy="9" r="2.2" fill="var(--fluent-station-stroke)" />
              </svg>
              <span>标准车站（内圈白点为换乘）</span>
            </div>
            <div class="flex items-center gap-2 p-2 rounded border border-[var(--fluent-border)]">
              <svg width="22" height="18" viewBox="0 0 22 18" class="shrink-0" aria-hidden="true">
                <rect x="5" y="3" width="12" height="12" rx="2" fill="var(--fluent-accent)" />
              </svg>
              <span>区间风井 / 盾构井</span>
            </div>
            <div class="flex items-center gap-2 p-2 rounded border border-[var(--fluent-border)]">
              <svg width="22" height="18" viewBox="0 0 22 18" class="shrink-0" aria-hidden="true">
                <line x1="2" y1="4" x2="20" y2="4" stroke="currentColor" stroke-width="1.8" />
                <line x1="2" y1="14" x2="20" y2="14" stroke="currentColor" stroke-width="1.8" />
                <line x1="6" y1="4" x2="16" y2="14" stroke="currentColor" stroke-width="1.6" />
                <line x1="6" y1="14" x2="16" y2="4" stroke="currentColor" stroke-width="1.6" />
              </svg>
              <span>单渡线 / 交叉渡线</span>
            </div>
            <div class="flex items-center gap-2 p-2 rounded border border-[var(--fluent-border)]">
              <svg width="22" height="18" viewBox="0 0 22 18" class="shrink-0" aria-hidden="true">
                <line x1="3" y1="9" x2="16" y2="9" stroke="currentColor" stroke-width="2" />
                <line x1="16" y1="4" x2="16" y2="14" stroke="currentColor" stroke-width="2.5" />
              </svg>
              <span>尽头停车线 / 车挡</span>
            </div>
          </div>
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
