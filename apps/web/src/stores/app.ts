import { defineStore } from 'pinia';
import { ref } from 'vue';
import type {
  CityWithLines,
  LineData,
  LineSummary,
  Milestone,
  ThemeMode,
} from '@subway/shared';

export interface SelectedEntity {
  entityKind: 'station' | 'segment' | 'facility' | 'depot' | 'custom-track';
  entityId: string;
  label: string;
  status: string;
  note?: string;
}

export interface LineDetailPayload {
  city: { code: string; name: string; logoUrl?: string | null };
  line: LineSummary;
  data: LineData;
  milestones: Milestone[];
}

export const useAppStore = defineStore('app', () => {
  const theme = ref<ThemeMode>('light');
  const cities = ref<CityWithLines[]>([]);
  const currentLineDetail = ref<LineDetailPayload | null>(null);
  const loadingLine = ref(false);
  const lineError = ref<string | null>(null);
  const selectedEntity = ref<SelectedEntity | null>(null);
  const activeStatusFilter = ref<string | null>(null);

  function applyTheme(next: ThemeMode) {
    theme.value = next;
    localStorage.setItem('subway-theme', next);
    const root = document.documentElement;
    if (next === 'light') {
      root.removeAttribute('data-theme');
    } else {
      root.setAttribute('data-theme', next);
    }
  }

  function restoreTheme() {
    const saved = localStorage.getItem('subway-theme');
    if (saved === 'dark' || saved === 'high-contrast' || saved === 'light') {
      applyTheme(saved);
    } else {
      applyTheme('light');
    }
  }

  function cycleTheme() {
    const order: ThemeMode[] = ['light', 'dark', 'high-contrast'];
    const idx = order.indexOf(theme.value);
    applyTheme(order[(idx + 1) % order.length]);
  }

  async function fetchCities() {
    const res = await fetch('/api/cities');
    if (!res.ok) throw new Error('获取城市与线路列表失败');
    cities.value = (await res.json()) as CityWithLines[];
  }

  async function fetchLineDetail(cityCode: string, lineCode: string) {
    loadingLine.value = true;
    lineError.value = null;
    selectedEntity.value = null;
    activeStatusFilter.value = null;
    try {
      const res = await fetch(`/api/lines/${encodeURIComponent(cityCode)}/${encodeURIComponent(lineCode)}`);
      if (!res.ok) {
        throw new Error(`加载线路数据失败 (${res.status})`);
      }
      currentLineDetail.value = (await res.json()) as LineDetailPayload;
      localStorage.setItem('subway-last-city', cityCode);
      localStorage.setItem('subway-last-line', lineCode);
    } catch (err) {
      lineError.value = err instanceof Error ? err.message : '加载失败';
      currentLineDetail.value = null;
    } finally {
      loadingLine.value = false;
    }
  }

  return {
    theme,
    cities,
    currentLineDetail,
    loadingLine,
    lineError,
    selectedEntity,
    activeStatusFilter,
    applyTheme,
    restoreTheme,
    cycleTheme,
    fetchCities,
    fetchLineDetail,
  };
});
