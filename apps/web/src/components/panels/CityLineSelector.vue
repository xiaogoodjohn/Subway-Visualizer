<template>
  <div ref="rootRef" class="relative">
    <button
      type="button"
      class="fluent-btn rounded-lg px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm flex items-center gap-2 cursor-pointer max-w-[200px] sm:max-w-[260px]"
      :aria-expanded="open"
      aria-label="切换城市与线路"
      @click="open = !open"
    >
      <span
        v-if="currentLine"
        class="w-2.5 h-2.5 rounded-full shrink-0"
        :style="{ backgroundColor: currentLine.lineColor }"
      />
      <span class="truncate font-medium">
        {{ currentCity?.name || '选择城市' }} · {{ currentLine?.name || '选择线路' }}
      </span>
      <ChevronDown class="w-3.5 h-3.5 shrink-0 text-[var(--fluent-text-secondary)]" />
    </button>

    <div
      v-if="open"
      class="fluent-card absolute left-0 top-full mt-1.5 w-[310px] sm:w-[390px] rounded-xl shadow-xl z-50 overflow-hidden"
      style="background-color: var(--fluent-surface-solid); backdrop-filter: none; -webkit-backdrop-filter: none;"
    >
      <!-- City Tabs -->
      <div class="flex items-center gap-1 px-2.5 pt-2.5 pb-2 border-b border-[var(--fluent-border)] overflow-x-auto">
        <button
          v-for="c in cities"
          :key="c.code"
          type="button"
          class="px-2.5 py-1 rounded-lg text-xs font-medium shrink-0 cursor-pointer border-0 transition-colors"
          :class="activeCityTab === c.code ? 'fluent-btn-primary' : 'bg-transparent text-[var(--fluent-text-secondary)] hover:bg-[var(--fluent-surface-hover)]'"
          @click="activeCityTab = c.code"
        >
          {{ c.name }} ({{ c.lines.length }})
        </button>
      </div>

      <!-- Line List -->
      <div class="p-2.5 max-h-80 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5">
        <button
          v-for="l in tabLines"
          :key="l.code"
          type="button"
          class="text-left p-2.5 rounded-lg border transition-colors cursor-pointer bg-transparent text-[var(--fluent-text-primary)] space-y-1.5"
          :class="
            l.code === lineCode && activeCityTab === cityCode
              ? 'border-[var(--fluent-accent)] bg-[var(--fluent-surface-hover)]'
              : 'border-[var(--fluent-border)] hover:bg-[var(--fluent-surface-hover)]'
          "
          @click="pickLine(activeCityTab, l.code)"
        >
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <span
                class="w-3 h-3 rounded-full shrink-0"
                :style="{ backgroundColor: l.lineColor }"
              />
              <span class="font-semibold text-xs truncate">{{ l.name }}</span>
            </div>
            <span class="text-[11px] tabular-nums text-[var(--fluent-text-secondary)] shrink-0">
              {{ l.statusSummary.completionPercent }}%
            </span>
          </div>
          <div class="w-full h-1 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
            <div
              class="h-full rounded-full"
              :style="{
                width: `${l.statusSummary.completionPercent}%`,
                backgroundColor: l.lineColor,
              }"
            />
          </div>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { ChevronDown } from 'lucide-vue-next';
import type { CityWithLines } from '@subway/shared';

const props = defineProps<{
  cities: CityWithLines[];
  cityCode: string;
  lineCode: string;
}>();

const emit = defineEmits<{
  (e: 'select', cityCode: string, lineCode: string): void;
}>();

const open = ref(false);
const rootRef = ref<HTMLElement | null>(null);
const activeCityTab = ref(props.cityCode || '');

watch(
  () => props.cityCode,
  (next) => {
    if (next) activeCityTab.value = next;
  },
  { immediate: true },
);

watch(
  () => props.cities,
  (list) => {
    if (!activeCityTab.value && list.length > 0) {
      activeCityTab.value = list[0].code;
    }
  },
  { immediate: true },
);

const currentCity = computed(() => props.cities.find((c) => c.code === props.cityCode));
const currentLine = computed(() =>
  currentCity.value?.lines.find((l) => l.code === props.lineCode),
);
const tabLines = computed(
  () => props.cities.find((c) => c.code === activeCityTab.value)?.lines ?? [],
);

function pickLine(cCode: string, lCode: string) {
  open.value = false;
  emit('select', cCode, lCode);
}

function onDocPointerDown(e: MouseEvent) {
  if (!open.value || !rootRef.value) return;
  if (!rootRef.value.contains(e.target as Node)) {
    open.value = false;
  }
}

function onKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape' && open.value) {
    open.value = false;
  }
}

onMounted(() => {
  document.addEventListener('mousedown', onDocPointerDown);
  window.addEventListener('keydown', onKeyDown);
});

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', onDocPointerDown);
  window.removeEventListener('keydown', onKeyDown);
});
</script>
