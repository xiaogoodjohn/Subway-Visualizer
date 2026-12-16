<template>
  <div ref="rootRef" class="relative inline-block">
    <!-- Trigger -->
    <button
      type="button"
      :aria-expanded="open"
      aria-haspopup="menu"
      :class="triggerClass"
      @click="toggleMenu"
    >
      <span
        v-if="variant === 'button' && currentLine"
        class="w-2.5 h-2.5 rounded-full shrink-0"
        :style="{ backgroundColor: currentLine.lineColor }"
      />
      <span class="truncate">
        {{ triggerText }}
      </span>
      <ChevronDown
        class="w-3.5 h-3.5 shrink-0 opacity-75 transition-transform duration-150"
        :class="open ? 'rotate-180' : ''"
      />
    </button>

    <!-- Desktop Two-Column Cascading Flyout (>= 640px) -->
    <div
      v-if="open && !isNarrow"
      role="menu"
      class="fluent-flyout absolute top-full mt-2 rounded-2xl z-50 overflow-hidden flex w-[520px] max-w-[calc(100vw-2rem)] max-h-[min(430px,calc(100dvh-84px))]"
      :class="align === 'right' ? 'right-0' : 'left-0'"
    >
      <!-- Level 1: Cities List -->
      <div class="w-44 shrink-0 border-r border-[var(--m365-hairline)] p-2 flex flex-col justify-between">
        <div class="overflow-y-auto space-y-1">
          <div class="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--m365-ink-muted)]">
            选择城市
          </div>
          <button
            v-for="c in cities"
            :key="c.code"
            type="button"
            role="menuitem"
            class="w-full px-2.5 py-2 rounded-xl text-left text-xs font-medium flex items-center justify-between gap-2 cursor-pointer border-0 transition-colors"
            :class="
              activeCityCode === c.code
                ? 'bg-[var(--m365-ink)] text-[var(--m365-ink-inverse)]'
                : 'bg-transparent text-[var(--m365-heading)] hover:bg-[var(--fluent-subtle-hover)]'
            "
            @mouseenter="activeCityCode = c.code"
            @focus="activeCityCode = c.code"
            @click="activeCityCode = c.code"
          >
            <span class="flex items-center gap-2 min-w-0">
              <img
                v-if="c.logoUrl"
                :src="c.logoUrl"
                :alt="c.name"
                class="w-4 h-4 rounded-full bg-white object-contain border border-black/10 shrink-0"
              />
              <span class="truncate">{{ c.name }}</span>
            </span>
            <span class="flex items-center gap-1 shrink-0 opacity-75 text-[11px] tabular-nums">
              <span>{{ c.lines.length }}</span>
              <ChevronRight class="w-3.5 h-3.5" />
            </span>
          </button>
        </div>

        <div
          v-if="showDirectoryLink"
          class="pt-2 mt-2 border-t border-[var(--m365-hairline)] shrink-0"
        >
          <router-link
            to="/lines"
            role="menuitem"
            class="w-full px-2.5 py-2 rounded-xl text-xs font-medium flex items-center justify-between gap-2 no-underline text-[var(--m365-heading)] hover:bg-[var(--fluent-subtle-hover)] transition-colors"
            @click="open = false"
          >
            <span class="flex items-center gap-2 min-w-0">
              <LayoutGrid class="w-3.5 h-3.5 text-[var(--fluent-accent)] shrink-0" />
              <span class="truncate">全部线路</span>
            </span>
            <ChevronRight class="w-3.5 h-3.5 opacity-75 shrink-0" />
          </router-link>
        </div>
      </div>

      <!-- Level 2: Secondary Submenu (Lines for Active City) -->
      <div class="flex-1 min-w-0 p-2.5 overflow-y-auto">
        <div class="px-2 pb-2 mb-1.5 border-b border-[var(--m365-hairline)] flex items-center justify-between text-[11px] text-[var(--m365-ink-muted)]">
          <span class="font-semibold text-[var(--m365-heading)]">{{ activeCity?.name || '线路列表' }}</span>
          <span class="tabular-nums">{{ activeLines.length }} 条线路</span>
        </div>

        <div v-if="activeLines.length" class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          <button
            v-for="l in activeLines"
            :key="l.code"
            type="button"
            role="menuitem"
            class="w-full text-left p-2.5 rounded-xl border transition-colors cursor-pointer bg-transparent text-[var(--m365-heading)] space-y-1.5"
            :class="
              l.code === selectedLineCode && activeCityCode === selectedCityCode
                ? 'border-[var(--fluent-accent)] bg-[var(--fluent-accent-subtle)]'
                : 'border-[var(--m365-card-border)] hover:bg-[var(--fluent-subtle-hover)]'
            "
            @click="pickLine(activeCity?.code || activeCityCode, l.code)"
          >
            <div class="flex items-center justify-between gap-1.5">
              <span class="flex items-center gap-1.5 min-w-0">
                <span
                  class="w-2.5 h-2.5 rounded-full shrink-0"
                  :style="{ backgroundColor: l.lineColor }"
                />
                <span class="font-semibold text-xs truncate">{{ l.name }}</span>
              </span>
              <span class="text-[11px] tabular-nums text-[var(--m365-ink-secondary)] shrink-0">
                {{ l.statusSummary.completionPercent }}%
              </span>
            </div>
            <div class="w-full h-1 rounded-full bg-[var(--fluent-track-bg)] overflow-hidden">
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
        <div v-else class="py-8 text-center text-xs text-[var(--m365-ink-muted)]">
          暂无已发布线路
        </div>
      </div>
    </div>

    <!-- Mobile Drill-Down Flyout (< 640px) -->
    <div
      v-if="open && isNarrow"
      role="menu"
      class="fluent-flyout fixed left-3 right-3 top-[60px] max-h-[calc(100dvh-76px)] overflow-y-auto rounded-2xl z-50 p-3 space-y-2"
    >
      <!-- Step 1: City List -->
      <template v-if="mobileStep === 'cities'">
        <div class="flex items-center justify-between px-1 pb-1.5 border-b border-[var(--m365-hairline)]">
          <span class="text-xs font-semibold text-[var(--m365-heading)]">选择城市</span>
          <button
            type="button"
            class="text-xs text-[var(--m365-ink-muted)] bg-transparent border-0 cursor-pointer p-1"
            @click="open = false"
          >
            关闭
          </button>
        </div>
        <div class="space-y-1">
          <button
            v-for="c in cities"
            :key="`m_${c.code}`"
            type="button"
            class="w-full px-3 py-2.5 rounded-xl flex items-center justify-between gap-2 text-left text-sm font-medium border border-[var(--m365-card-border)] bg-[var(--m365-surface)] text-[var(--m365-heading)] cursor-pointer"
            @click="openMobileCityLines(c.code)"
          >
            <span class="flex items-center gap-2.5 min-w-0">
              <img
                v-if="c.logoUrl"
                :src="c.logoUrl"
                :alt="c.name"
                class="w-5 h-5 rounded-full bg-white object-contain border border-black/10 shrink-0"
              />
              <span class="truncate">{{ c.name }}</span>
            </span>
            <span class="flex items-center gap-1 text-xs text-[var(--m365-ink-muted)] tabular-nums shrink-0">
              <span>{{ c.lines.length }} 条</span>
              <ChevronRight class="w-4 h-4" />
            </span>
          </button>
        </div>
        <div v-if="showDirectoryLink" class="pt-1.5 border-t border-[var(--m365-hairline)]">
          <router-link
            to="/lines"
            class="w-full px-3 py-2.5 rounded-xl flex items-center justify-between gap-2 text-xs font-medium no-underline border border-[var(--m365-card-border)] bg-[var(--m365-surface)] text-[var(--m365-heading)] hover:bg-[var(--fluent-subtle-hover)]"
            @click="open = false"
          >
            <span class="flex items-center gap-2">
              <LayoutGrid class="w-4 h-4 text-[var(--fluent-accent)] shrink-0" />
              <span>全部线路</span>
            </span>
            <ChevronRight class="w-4 h-4 opacity-75" />
          </router-link>
        </div>
      </template>

      <!-- Step 2: Secondary Lines for Selected City -->
      <template v-else>
        <div class="flex items-center justify-between gap-2 pb-2 border-b border-[var(--m365-hairline)]">
          <button
            type="button"
            class="inline-flex items-center gap-1 text-xs font-medium text-[var(--fluent-accent)] bg-transparent border-0 cursor-pointer p-1"
            @click="mobileStep = 'cities'"
          >
            <ChevronLeft class="w-4 h-4" />
            <span>返回城市</span>
          </button>
          <span class="text-xs font-semibold text-[var(--m365-heading)] truncate">
            {{ activeCity?.name }} · {{ activeLines.length }} 条线路
          </span>
        </div>
        <div class="grid grid-cols-1 gap-1.5">
          <button
            v-for="l in activeLines"
            :key="`ml_${l.code}`"
            type="button"
            class="w-full text-left p-2.5 rounded-xl border border-[var(--m365-card-border)] bg-[var(--m365-surface)] text-[var(--m365-heading)] flex items-center justify-between gap-2 cursor-pointer"
            @click="pickLine(activeCity?.code || activeCityCode, l.code)"
          >
            <span class="flex items-center gap-2 min-w-0">
              <span
                class="w-2.5 h-2.5 rounded-full shrink-0"
                :style="{ backgroundColor: l.lineColor }"
              />
              <span class="font-medium text-xs truncate">{{ l.name }}</span>
            </span>
            <span class="text-[11px] tabular-nums text-[var(--m365-ink-secondary)] shrink-0">
              {{ l.statusSummary.completionPercent }}%
            </span>
          </button>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { ChevronDown, ChevronLeft, ChevronRight, LayoutGrid } from 'lucide-vue-next';
import type { CityWithLines } from '@subway/shared';

const props = withDefaults(
  defineProps<{
    cities: CityWithLines[];
    variant?: 'nav' | 'button';
    selectedCityCode?: string;
    selectedLineCode?: string;
    label?: string;
    align?: 'left' | 'right';
    navigate?: boolean;
    showDirectoryLink?: boolean;
  }>(),
  {
    variant: 'nav',
    selectedCityCode: '',
    selectedLineCode: '',
    label: '城市线路',
    align: 'left',
    navigate: true,
    showDirectoryLink: false,
  },
);

const emit = defineEmits<{
  (e: 'select', cityCode: string, lineCode: string): void;
}>();

const router = useRouter();
const rootRef = ref<HTMLElement | null>(null);
const open = ref(false);
const isNarrow = ref(typeof window !== 'undefined' ? window.innerWidth < 640 : false);
const mobileStep = ref<'cities' | 'lines'>('cities');
const activeCityCode = ref(props.selectedCityCode || '');

watch(
  () => props.selectedCityCode,
  (next) => {
    if (next) activeCityCode.value = next;
  },
  { immediate: true },
);

watch(
  () => props.cities,
  (list) => {
    if (!activeCityCode.value && list.length > 0) {
      activeCityCode.value = list[0].code;
    }
  },
  { immediate: true },
);

const currentCity = computed(() =>
  props.cities.find((c) => c.code === props.selectedCityCode),
);

const currentLine = computed(() =>
  currentCity.value?.lines.find((l) => l.code === props.selectedLineCode),
);

const activeCity = computed(() =>
  props.cities.find((c) => c.code === activeCityCode.value) ?? props.cities[0],
);

const activeLines = computed(() => activeCity.value?.lines ?? []);

const triggerText = computed(() => {
  if (props.variant === 'button' && currentCity.value && currentLine.value) {
    return `${currentCity.value.name} · ${currentLine.value.name}`;
  }
  return props.label;
});

const triggerClass = computed(() => {
  if (props.variant === 'button') {
    return 'fluent-btn rounded-xl px-3.5 py-2 text-xs sm:text-[13px] font-medium inline-flex items-center gap-2 cursor-pointer max-w-[230px] sm:max-w-[280px]';
  }
  return 'bg-transparent border-0 p-0 text-[13px] text-[var(--m365-ink-secondary)] hover:text-[var(--m365-heading)] inline-flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap';
});

function toggleMenu() {
  open.value = !open.value;
  if (open.value) {
    mobileStep.value = 'cities';
    if (!activeCityCode.value && props.cities.length > 0) {
      activeCityCode.value = props.cities[0].code;
    }
  }
}

function openMobileCityLines(cityCode: string) {
  activeCityCode.value = cityCode;
  mobileStep.value = 'lines';
}

function pickLine(cityCode: string, lineCode: string) {
  open.value = false;
  emit('select', cityCode, lineCode);
  if (props.navigate) {
    void router.push(`/map/${cityCode}/${lineCode}`);
  }
}

function updateViewport() {
  isNarrow.value = window.innerWidth < 640;
}

function onDocMouseDown(e: MouseEvent) {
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
  updateViewport();
  window.addEventListener('resize', updateViewport);
  document.addEventListener('mousedown', onDocMouseDown);
  window.addEventListener('keydown', onKeyDown);
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', updateViewport);
  document.removeEventListener('mousedown', onDocMouseDown);
  window.removeEventListener('keydown', onKeyDown);
});
</script>
