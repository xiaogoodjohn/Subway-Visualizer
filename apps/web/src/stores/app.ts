import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type {
  AdminPermission,
  AdminScopeType,
  CityWithLines,
  LineData,
  LineSummary,
  Milestone,
  ThemeMode,
} from '@subway/shared';

const ADMIN_WORKSPACE_PERMISSIONS: readonly AdminPermission[] = [
  'cities:read',
  'cities:write',
  'cities:delete',
  'lines:write',
  'lines:delete',
  'tracks:edit',
  'submissions:read',
  'admins:manage',
  'roles:manage',
  'audit:read',
];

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

export interface AdminSessionUser {
  id: number;
  sessionId: number;
  username: string;
  displayName: string;
  role: string;
  roleName: string;
  permissions: AdminPermission[];
  scopeType: AdminScopeType;
  allowedCities: string[] | null;
  allowedLines: string[] | null;
  mustChangePassword: boolean;
  passwordChangedAt: string | null;
}

export const useAppStore = defineStore('app', () => {
  const theme = ref<ThemeMode>('light');
  const cities = ref<CityWithLines[]>([]);
  const currentLineDetail = ref<LineDetailPayload | null>(null);
  const loadingLine = ref(false);
  const lineError = ref<string | null>(null);
  const selectedEntity = ref<SelectedEntity | null>(null);
  const activeStatusFilter = ref<string | null>(null);

  const adminUser = ref<AdminSessionUser | null>(null);
  const adminChecked = ref(false);
  const canAccessAdmin = computed(() => {
    const user = adminUser.value;
    if (!user) return false;
    return user.permissions.some((perm) => ADMIN_WORKSPACE_PERMISSIONS.includes(perm));
  });

  function safeSetStorage(key: string, value: string) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Ignore storage quota/privacy errors
    }
  }

  function safeGetStorage(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function applyTheme(next: ThemeMode) {
    theme.value = next;
    safeSetStorage('subway-theme', next);
    const root = document.documentElement;
    if (next === 'light') {
      root.removeAttribute('data-theme');
    } else {
      root.setAttribute('data-theme', next);
    }
  }

  function restoreTheme() {
    const saved = safeGetStorage('subway-theme');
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

  async function fetchCities(force = false) {
    if (!force && cities.value.length > 0) return;
    const res = await fetch('/api/cities');
    if (!res.ok) throw new Error('获取城市与线路列表失败');
    cities.value = (await res.json()) as CityWithLines[];
  }

  let currentAdminPromise: Promise<AdminSessionUser | null> | null = null;

  function setAdminUser(user: AdminSessionUser | null) {
    adminUser.value = user;
    adminChecked.value = true;
  }

  async function fetchCurrentAdmin(force = false) {
    if (!force && adminChecked.value) return adminUser.value;
    if (!force && currentAdminPromise) return currentAdminPromise;
    currentAdminPromise = (async () => {
      try {
        const res = await fetch('/api/admin/me');
        if (res.ok) {
          const body = await res.json();
          adminUser.value = body.authenticated ? (body.admin as AdminSessionUser) : null;
        } else {
          adminUser.value = null;
        }
      } catch {
        adminUser.value = null;
      } finally {
        adminChecked.value = true;
        currentAdminPromise = null;
      }
      return adminUser.value;
    })();
    return currentAdminPromise;
  }

  async function logoutAdmin() {
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
    } finally {
      adminUser.value = null;
      adminChecked.value = true;
    }
  }

  let lineAbortController: AbortController | null = null;
  let lineRequestSeq = 0;

  async function fetchLineDetail(cityCode: string, lineCode: string) {
    lineAbortController?.abort();
    const controller = new AbortController();
    lineAbortController = controller;
    const seq = ++lineRequestSeq;

    loadingLine.value = true;
    lineError.value = null;
    selectedEntity.value = null;
    activeStatusFilter.value = null;
    try {
      const res = await fetch(
        `/api/lines/${encodeURIComponent(cityCode)}/${encodeURIComponent(lineCode)}`,
        { signal: controller.signal },
      );
      if (!res.ok) {
        throw new Error(`加载线路数据失败 (${res.status})`);
      }
      const payload = (await res.json()) as LineDetailPayload;
      if (seq !== lineRequestSeq) return;
      currentLineDetail.value = payload;
      safeSetStorage('subway-last-city', cityCode);
      safeSetStorage('subway-last-line', lineCode);
    } catch (err) {
      if (controller.signal.aborted || seq !== lineRequestSeq) return;
      lineError.value = err instanceof Error ? err.message : '加载失败';
      currentLineDetail.value = null;
    } finally {
      if (seq === lineRequestSeq) {
        loadingLine.value = false;
      }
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
    adminUser,
    adminChecked,
    canAccessAdmin,
    applyTheme,
    restoreTheme,
    cycleTheme,
    fetchCities,
    setAdminUser,
    fetchCurrentAdmin,
    logoutAdmin,
    fetchLineDetail,
  };
});
