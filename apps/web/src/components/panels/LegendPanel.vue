<template>
  <div
    v-if="visible"
    class="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/40 p-0 md:p-4"
    @click.self="$emit('close')"
  >
    <div
      class="fluent-card w-full md:max-w-lg rounded-t-2xl md:rounded-xl max-h-[82vh] flex flex-col overflow-hidden"
      style="background-color: var(--fluent-surface-solid); backdrop-filter: none; -webkit-backdrop-filter: none;"
    >
      <div class="flex items-center justify-between px-5 py-3.5 border-b border-[var(--fluent-border)]">
        <h3 class="text-base font-semibold m-0">配线与施工状态图例</h3>
        <button
          type="button"
          class="fluent-btn rounded-md px-2.5 py-1 text-sm cursor-pointer"
          @click="$emit('close')"
        >
          关闭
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
              <span
                class="w-6 h-1.5 rounded-full shrink-0"
                :style="{
                  backgroundColor: getStatusColor(st, theme),
                  borderStyle: getTrackDashArray(st) ? 'dashed' : 'solid',
                }"
              />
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
              <span class="w-3.5 h-3.5 rounded-full bg-[var(--fluent-accent)] inline-block shrink-0" />
              <span>标准车站（内圈白点为换乘）</span>
            </div>
            <div class="flex items-center gap-2 p-2 rounded border border-[var(--fluent-border)]">
              <span class="w-3.5 h-3.5 rounded-sm bg-[var(--fluent-accent)] inline-block shrink-0" />
              <span>区间风井 / 盾构井</span>
            </div>
            <div class="flex items-center gap-2 p-2 rounded border border-[var(--fluent-border)]">
              <span class="font-mono font-bold text-[var(--fluent-text-primary)]">/ \ X</span>
              <span>单渡线 / 交叉渡线</span>
            </div>
            <div class="flex items-center gap-2 p-2 rounded border border-[var(--fluent-border)]">
              <span class="font-mono font-bold text-[var(--fluent-text-primary)]">═┤</span>
              <span>尽头停车线 / 车挡</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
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
