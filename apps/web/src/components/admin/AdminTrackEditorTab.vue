<template>
  <div class="space-y-4">
    <!-- Top Editor Toolbar -->
    <div class="fluent-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
      <div class="flex flex-wrap items-center gap-2">
        <select v-model="selectedCity" class="fluent-btn rounded-lg px-2.5 py-1.5 text-xs" @change="onCityChange">
          <option v-for="c in adminCities" :key="c.code" :value="c.code">{{ c.name }}</option>
        </select>
        <select v-model="selectedLine" class="fluent-btn rounded-lg px-2.5 py-1.5 text-xs" @change="loadLine">
          <option v-for="l in availableLines" :key="l.code" :value="l.code">{{ l.name }}</option>
        </select>
        <select v-if="draftData" v-model="draftData.topology" class="fluent-btn rounded-lg px-2.5 py-1.5 text-xs">
          <option value="linear">常规线</option>
          <option value="branch">支线</option>
          <option value="loop">环线</option>
        </select>

        <!-- Select vs Progress Brush Toggle -->
        <div class="flex items-center rounded-lg border border-[var(--fluent-border-strong)] overflow-hidden">
          <button
            type="button"
            class="px-2.5 py-1.5 text-xs cursor-pointer border-0"
            :class="!brushMode ? 'fluent-btn-primary' : 'bg-transparent text-[var(--fluent-text-primary)]'"
            @click="brushMode = false"
          >
            点选编辑
          </button>
          <button
            type="button"
            class="px-2.5 py-1.5 text-xs cursor-pointer border-0 inline-flex items-center gap-1"
            :class="brushMode ? 'fluent-btn-primary' : 'bg-transparent text-[var(--fluent-text-primary)]'"
            @click="brushMode = true"
          >
            <Paintbrush class="w-3.5 h-3.5" />
            <span>进度画笔</span>
          </button>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <input
          v-model="changeNote"
          type="text"
          placeholder="版本说明 (如 更新Z4盾构进度)"
          class="fluent-btn rounded-lg px-2.5 py-1.5 text-xs w-48"
        />
        <button
          type="button"
          :disabled="!draftData || saving"
          class="fluent-btn-primary rounded-lg px-4 py-1.5 text-xs cursor-pointer disabled:opacity-60"
          @click="saveLineData"
        >
          {{ saving ? '保存中...' : '保存并发布' }}
        </button>
        <button type="button" class="fluent-btn rounded-lg px-2.5 py-1.5 text-xs cursor-pointer" @click="openJsonModal">
          JSON 导入/导出
        </button>
        <button v-if="canRollback" type="button" class="fluent-btn rounded-lg px-2.5 py-1.5 text-xs cursor-pointer" @click="openRevisions">
          版本回滚
        </button>
      </div>
    </div>

    <!-- Brush Status Palette Bar -->
    <div v-if="brushMode" class="fluent-card rounded-xl p-3 flex flex-wrap items-center gap-1.5 text-xs">
      <span class="font-semibold mr-1">画笔状态（点击画布中任意车站/区间/配线直接染色）：</span>
      <button
        v-for="st in ALL_CANONICAL_STATUSES"
        :key="st"
        type="button"
        class="px-2.5 py-1 rounded-full border text-xs cursor-pointer flex items-center gap-1.5"
        :class="brushStatus === st ? 'border-[var(--fluent-accent)] ring-2 ring-[var(--fluent-accent)]/40 font-semibold' : 'border-[var(--fluent-border)]'"
        @click="brushStatus = st"
      >
        <span class="w-2.5 h-2.5 rounded-full" :style="{ backgroundColor: getStatusColor(st, store.theme) }" />
        <span>{{ st }}</span>
      </button>
    </div>

    <div v-if="statusBanner" class="p-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-xs">
      {{ statusBanner }}
    </div>
    <div v-if="errorBanner" class="p-3 rounded-xl border border-red-500/40 bg-red-500/10 text-xs text-red-500">
      {{ errorBanner }}
    </div>

    <!-- Main Split Workspace: Live Canvas + Inspector -->
    <div v-if="draftData" class="grid grid-cols-1 xl:grid-cols-12 gap-4">
      <!-- Live WYSIWYG Canvas -->
      <div class="xl:col-span-7 fluent-card rounded-2xl overflow-hidden relative h-[420px] xl:h-[620px] canvas-grid-bg">
        <TrackCanvas
          ref="canvasRef"
          :line-data="draftData"
          :theme="store.theme"
          :selected-entity="selectedEntity"
          :status-filter="null"
          :city-code="selectedCity"
          :line-color-map="cityLineColorMap"
          @select="handleCanvasSelect"
        />
        <div class="absolute bottom-3 right-3 flex items-center gap-1 fluent-card rounded-lg p-1">
          <button type="button" class="fluent-btn rounded px-2 py-1 text-xs cursor-pointer" @click="canvasRef?.zoomBy(0.8)">-</button>
          <button type="button" class="fluent-btn rounded px-2 py-1 text-xs cursor-pointer" @click="canvasRef?.zoomBy(1.25)">+</button>
          <button type="button" class="fluent-btn rounded px-2 py-1 text-xs cursor-pointer" @click="canvasRef?.fitToView()">全线</button>
        </div>
      </div>

      <!-- Right Inspector -->
      <div class="xl:col-span-5 fluent-card rounded-2xl p-4 flex flex-col max-h-[620px] overflow-hidden">
        <div class="flex flex-wrap gap-1.5 pb-3 border-b border-[var(--fluent-border)] shrink-0">
          <button
            v-for="tab in inspectorTabs"
            :key="tab.id"
            type="button"
            class="rounded-lg px-2.5 py-1 text-xs cursor-pointer"
            :class="inspectorTab === tab.id ? 'fluent-btn-primary' : 'fluent-btn'"
            @click="inspectorTab = tab.id"
          >
            {{ tab.label }}
          </button>
        </div>

        <div class="flex-1 overflow-y-auto pt-3 space-y-3 text-xs">
          <!-- Sub-Tab 1: Stations -->
          <template v-if="inspectorTab === 'stations'">
            <div class="flex items-center justify-between">
              <span class="font-semibold">车站列表 ({{ draftData.stations.length }})</span>
              <button type="button" class="fluent-btn-primary rounded-lg px-3 py-1 text-xs cursor-pointer" @click="addStation">
                + 追加车站
              </button>
            </div>
            <!-- Line Directions Configuration -->
            <div class="p-2.5 rounded-xl border border-[var(--fluent-border)] space-y-1.5">
              <div class="flex items-center justify-between">
                <span class="font-semibold text-[11px]">行车方向与图面股道配置</span>
                <button
                  v-if="!draftData.directions && draftData.stations.length >= 2"
                  type="button"
                  class="fluent-btn rounded px-2 py-0.5 text-[11px] cursor-pointer"
                  @click="initDirections"
                >
                  启用方向配置
                </button>
              </div>
              <div v-if="draftData.directions" class="grid grid-cols-3 gap-1.5">
                <select v-model="draftData.directions.up" aria-label="上行终点站" class="fluent-btn rounded px-1.5 py-1 text-[11px]">
                  <option v-for="s in draftData.stations" :key="`dir_u_${s.id}`" :value="s.id">上行→{{ s.name }}</option>
                </select>
                <select v-model="draftData.directions.down" aria-label="下行终点站" class="fluent-btn rounded px-1.5 py-1 text-[11px]">
                  <option v-for="s in draftData.stations" :key="`dir_d_${s.id}`" :value="s.id">下行→{{ s.name }}</option>
                </select>
                <select v-model="draftData.directions.upRail" aria-label="上行股道位置" class="fluent-btn rounded px-1.5 py-1 text-[11px]">
                  <option :value="undefined">上行默认上股</option>
                  <option value="top">上行在图上股</option>
                  <option value="bottom">上行在图下股</option>
                </select>
              </div>
            </div>
            <div class="space-y-2">
              <div
                v-for="(st, idx) in draftData.stations"
                :key="st.id"
                class="p-2.5 rounded-xl border space-y-1.5"
                :class="selectedEntity?.entityId === st.id ? 'border-[var(--fluent-accent)]' : 'border-[var(--fluent-border)]'"
              >
                <div class="flex items-center gap-1.5">
                  <span class="font-mono text-[11px] text-[var(--fluent-text-secondary)] w-5">{{ idx + 1 }}</span>
                  <input v-model="st.name" class="fluent-btn rounded px-2 py-1 text-xs font-semibold flex-1 min-w-0" />
                  <select v-model="st.status" class="fluent-btn rounded px-1.5 py-1 text-[11px]">
                    <option v-for="s in ALL_CANONICAL_STATUSES" :key="s" :value="s">{{ s }}</option>
                  </select>
                  <button type="button" class="fluent-btn rounded px-1.5 py-1 text-[11px] cursor-pointer" @click="moveStation(idx, -1)">↑</button>
                  <button type="button" class="fluent-btn rounded px-1.5 py-1 text-[11px] cursor-pointer" @click="moveStation(idx, 1)">↓</button>
                  <button type="button" class="text-red-500 bg-transparent border-0 cursor-pointer px-1" @click="removeStation(st.id)">✕</button>
                </div>
                <div class="grid grid-cols-3 gap-1.5">
                  <select v-model="st.type" class="fluent-btn rounded px-1.5 py-1 text-[11px]">
                    <option value="station">标准车站</option>
                    <option value="ventilation_shaft">区间风井</option>
                    <option value="virtual_end">虚拟终点</option>
                  </select>
                  <select v-model="st.platformType" class="fluent-btn rounded px-1.5 py-1 text-[11px]">
                    <option value="island">岛式</option>
                    <option value="side">侧式</option>
                    <option value="single">单线站台</option>
                    <option value="double-island-4">双岛四线</option>
                    <option value="double-island-3">双岛三线</option>
                    <option value="double-island-reserved">双岛预留（现双线）</option>
                    <option value="island-2side-3">一岛两侧</option>
                    <option value="stacked">叠落站</option>
                  </select>
                  <input
                    :value="st.yLevel"
                    type="number"
                    title="0为主线，1为支线"
                    class="fluent-btn rounded px-2 py-1 text-[11px]"
                    @input="st.yLevel = parseFiniteNum(($event.target as HTMLInputElement).value, 0)"
                  />
                </div>
                <div v-if="st.platformType === 'stacked'" class="grid grid-cols-1 gap-1.5">
                  <select v-model="st.stackedUpperRail" aria-label="叠落上层股道" class="fluent-btn rounded px-1.5 py-1 text-[11px]">
                    <option :value="undefined">叠落上层位置：默认（图上股为上层）</option>
                    <option value="top">叠落上层在图上股（下股为下层）</option>
                    <option value="bottom">叠落上层在图下股（上股为下层）</option>
                  </select>
                </div>
                <label v-else-if="st.platformType === 'island-2side-3'" class="flex items-center gap-1 text-[11px]">
                  <input v-model="st.sidePlatformsInactive" type="checkbox" />
                  两侧站台停用
                </label>
                <input v-model="st.note" placeholder="备注 / 换乘说明" class="w-full fluent-btn rounded px-2 py-1 text-[11px]" />
              </div>
            </div>
          </template>

          <!-- Sub-Tab 2: Segments -->
          <template v-else-if="inspectorTab === 'segments'">
            <div class="flex items-center justify-between">
              <span class="font-semibold">区间列表 ({{ draftData.segments.length }})</span>
              <button type="button" class="fluent-btn rounded-lg px-2.5 py-1 text-xs cursor-pointer" @click="addSegment">
                + 添加区间
              </button>
            </div>
            <div class="space-y-2">
              <div
                v-for="seg in draftData.segments"
                :key="seg.id"
                class="p-2.5 rounded-xl border space-y-1.5"
                :class="selectedEntity?.entityId === seg.id ? 'border-[var(--fluent-accent)]' : 'border-[var(--fluent-border)]'"
              >
                <div class="flex items-center justify-between gap-2">
                  <select v-model="seg.source" class="fluent-btn rounded px-1.5 py-1 text-[11px] flex-1">
                    <option v-for="s in draftData.stations" :key="s.id" :value="s.id">{{ s.name }}</option>
                  </select>
                  <span>→</span>
                  <select v-model="seg.target" class="fluent-btn rounded px-1.5 py-1 text-[11px] flex-1">
                    <option v-for="s in draftData.stations" :key="s.id" :value="s.id">{{ s.name }}</option>
                  </select>
                  <button type="button" class="text-red-500 bg-transparent border-0 cursor-pointer px-1" @click="removeSegment(seg.id)">✕</button>
                </div>
                <div class="grid grid-cols-3 gap-1.5">
                  <select v-model="seg.direction" class="fluent-btn rounded px-1.5 py-1 text-[11px]">
                    <option value="up">上行 (up)</option>
                    <option value="down">下行 (down)</option>
                    <option value="up&down">双向单线</option>
                    <option value="express-up">快车上行 (express-up)</option>
                    <option value="express-down">快车下行 (express-down)</option>
                  </select>
                  <select v-model="seg.trackType" class="fluent-btn rounded px-1.5 py-1 text-[11px]">
                    <option value="double">双线</option>
                    <option value="single">单线</option>
                  </select>
                  <select v-model="seg.status" class="fluent-btn rounded px-1.5 py-1 text-[11px]">
                    <option v-for="s in ALL_CANONICAL_STATUSES" :key="s" :value="s">{{ s }}</option>
                  </select>
                </div>
              </div>
            </div>
          </template>

          <!-- Sub-Tab 3: Facilities & Depots -->
          <EditorFacilitiesPanel v-else-if="inspectorTab === 'facilities'" :data="draftData" />

          <!-- Sub-Tab 4: Milestones -->
          <template v-else-if="inspectorTab === 'milestones'">
            <form class="p-3 rounded-xl border border-[var(--fluent-border)] space-y-2" @submit.prevent="addMilestone">
              <div class="font-semibold">新增施工里程碑</div>
              <div class="grid grid-cols-2 gap-2">
                <input v-model="newMilestone.eventDate" type="date" required class="fluent-btn rounded px-2 py-1 text-xs" />
                <select v-model="newMilestone.targetId" class="fluent-btn rounded px-2 py-1 text-xs">
                  <option value="">全线动态</option>
                  <option v-for="s in draftData.stations" :key="s.id" :value="s.id">{{ s.name }}</option>
                </select>
              </div>
              <input v-model="newMilestone.title" required placeholder="动态标题" class="w-full fluent-btn rounded px-2 py-1 text-xs" />
              <input v-model="newMilestone.sourceUrl" type="url" placeholder="来源链接（可选）" class="w-full fluent-btn rounded px-2 py-1 text-xs" />
              <button type="submit" class="fluent-btn-primary rounded-lg px-3 py-1 text-xs cursor-pointer">添加里程碑</button>
            </form>

            <div class="space-y-2">
              <div v-for="m in lineMilestones" :key="m.id" class="p-2.5 rounded-xl border border-[var(--fluent-border)] space-y-1.5">
                <div class="flex items-center justify-between gap-2">
                  <div class="text-[11px] tabular-nums text-[var(--fluent-text-secondary)]">{{ m.eventDate }}</div>
                  <button type="button" class="text-red-500 bg-transparent border-0 cursor-pointer text-xs shrink-0" @click="deleteMilestone(m.id)">删除</button>
                </div>
                <div class="text-xs font-medium leading-relaxed">{{ m.title }}</div>
                <div v-if="milestoneSourceLabel(m.sourceUrl)" class="flex justify-end pt-0.5">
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
              </div>
            </div>
          </template>
        </div>
      </div>
    </div>

    <!-- JSON Import/Export Modal -->
    <div v-if="jsonModalOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" @click.self="jsonModalOpen = false">
      <div role="dialog" aria-modal="true" aria-labelledby="json-modal-title" class="fluent-card rounded-2xl w-full max-w-2xl p-5 space-y-3">
        <div class="flex items-center justify-between">
          <h3 id="json-modal-title" class="text-sm font-bold m-0">配线 JSON 导入 / 导出</h3>
          <button type="button" class="fluent-btn rounded px-2.5 py-1 text-xs cursor-pointer" @click="jsonModalOpen = false">关闭</button>
        </div>
        <textarea v-model="jsonBuffer" rows="14" class="w-full fluent-btn rounded-lg p-3 font-mono text-xs" />
        <div class="flex justify-end gap-2">
          <button type="button" class="fluent-btn-primary rounded-lg px-4 py-1.5 text-xs cursor-pointer" @click="applyJsonImport">校验并应用到画布</button>
        </div>
      </div>
    </div>

    <!-- Revisions & Rollback Modal -->
    <div v-if="revisionsOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" @click.self="revisionsOpen = false">
      <div role="dialog" aria-modal="true" aria-labelledby="revisions-modal-title" class="fluent-card rounded-2xl w-full max-w-lg p-5 space-y-3 max-h-[80vh] flex flex-col">
        <div class="flex items-center justify-between">
          <h3 id="revisions-modal-title" class="text-sm font-bold m-0">历史版本快照与一键回滚</h3>
          <button type="button" class="fluent-btn rounded px-2.5 py-1 text-xs cursor-pointer" @click="revisionsOpen = false">关闭</button>
        </div>
        <div class="flex-1 overflow-y-auto space-y-2">
          <div v-for="rev in revisions" :key="rev.id" class="p-3 rounded-xl border border-[var(--fluent-border)] flex items-center justify-between gap-3 text-xs">
            <div>
              <div class="font-semibold">v{{ rev.version }} · {{ rev.changeNote }}</div>
              <div class="text-[11px] text-[var(--fluent-text-secondary)]">{{ rev.createdAt.slice(0, 19).replace('T', ' ') }}</div>
            </div>
            <button type="button" class="fluent-btn rounded-lg px-3 py-1 text-xs cursor-pointer" @click="rollbackTo(rev.version)">
              回滚到此版
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { ExternalLink, Paintbrush } from 'lucide-vue-next';
import {
  ALL_CANONICAL_STATUSES,
  LineDataSchema,
  getStatusColor,
  parseTransferLineToken,
  type AdminPermission,
  type CityWithLines,
  type LineData,
  type Milestone,
} from '@subway/shared';
import { useAppStore, type SelectedEntity } from '../../stores/app';
import TrackCanvas from '../canvas/TrackCanvas.vue';
import EditorFacilitiesPanel from './EditorFacilitiesPanel.vue';
import { milestoneSourceLabel } from '../../utils/milestoneSource';
import { safeReadJson } from '../../utils/http';

const props = defineProps<{
  initialCity?: string;
  initialLine?: string;
  permissions?: AdminPermission[];
}>();

const canRollback = computed(
  () => !props.permissions || props.permissions.includes('tracks:rollback'),
);

const cityLineColorMap = computed<Record<string, string>>(() => {
  const map: Record<string, string> = {};
  const city = adminCities.value.find((c) => c.code === selectedCity.value);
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

const emit = defineEmits<{
  (e: 'refresh-public'): void;
}>();

const store = useAppStore();
const canvasRef = ref<InstanceType<typeof TrackCanvas> | null>(null);
const adminCities = ref<CityWithLines[]>([]);
const selectedCity = ref('');
const selectedLine = ref('');
const draftData = ref<LineData | null>(null);
const lineMilestones = ref<Milestone[]>([]);
const selectedEntity = ref<SelectedEntity | null>(null);
const brushMode = ref(false);
const brushStatus = ref('运营中');
const changeNote = ref('更新配线与施工状态');
const saving = ref(false);
const statusBanner = ref<string | null>(null);
const errorBanner = ref<string | null>(null);

const inspectorTab = ref<'stations' | 'segments' | 'facilities' | 'milestones'>('stations');
const inspectorTabs = [
  { id: 'stations' as const, label: '车站' },
  { id: 'segments' as const, label: '区间' },
  { id: 'facilities' as const, label: '配线 & 车辆段' },
  { id: 'milestones' as const, label: '里程碑' },
];

const jsonModalOpen = ref(false);
const jsonBuffer = ref('');
const revisionsOpen = ref(false);
const revisions = ref<Array<{ id: number; version: number; changeNote: string; createdAt: string }>>([]);

const newMilestone = reactive({
  eventDate: new Date().toISOString().slice(0, 10),
  title: '',
  targetId: '',
  sourceUrl: '',
});

const availableLines = computed(() => {
  return adminCities.value.find((c) => c.code === selectedCity.value)?.lines ?? [];
});

function parseFiniteNum(raw: string, fallback: number): number {
  const n = Number(raw);
  return raw.trim() !== '' && Number.isFinite(n) ? n : fallback;
}

function initDirections() {
  if (!draftData.value || draftData.value.stations.length < 2) return;
  const first = draftData.value.stations[0].id;
  const last = draftData.value.stations[draftData.value.stations.length - 1].id;
  draftData.value.directions = { up: last, down: first, upRail: 'top' };
}

async function loadAdminCities() {
  errorBanner.value = null;
  const res = await fetch('/api/admin/cities');
  if (!res.ok) {
    errorBanner.value = '加载有权限的城市线路列表失败';
    return;
  }
  const parsed = await safeReadJson<CityWithLines[]>(res);
  adminCities.value = Array.isArray(parsed) ? parsed : [];

  const hasSelectedCity = adminCities.value.some((c) => c.code === selectedCity.value);
  if (!hasSelectedCity) {
    const initCityOk = props.initialCity && adminCities.value.some((c) => c.code === props.initialCity);
    selectedCity.value = initCityOk ? props.initialCity! : (adminCities.value[0]?.code || '');
  }

  const lines = availableLines.value;
  const hasSelectedLine = lines.some((l) => l.code === selectedLine.value);
  if (!hasSelectedLine) {
    const initLineOk = props.initialLine && lines.some((l) => l.code === props.initialLine);
    selectedLine.value = initLineOk ? props.initialLine! : (lines[0]?.code || '');
  }

  await loadLine();
}

async function onCityChange() {
  selectedLine.value = availableLines.value[0]?.code || '';
  await loadLine();
}

async function loadLine() {
  statusBanner.value = null;
  errorBanner.value = null;
  newMilestone.targetId = '';
  if (!selectedCity.value || !selectedLine.value) {
    draftData.value = null;
    lineMilestones.value = [];
    selectedEntity.value = null;
    return;
  }
  const res = await fetch(
    `/api/admin/lines/${encodeURIComponent(selectedCity.value)}/${encodeURIComponent(selectedLine.value)}`,
  );
  if (!res.ok) {
    const errBody = await safeReadJson<{ error?: string }>(res);
    draftData.value = null;
    lineMilestones.value = [];
    selectedEntity.value = null;
    errorBanner.value = errBody?.error || '加载线路失败';
    return;
  }
  const body = await safeReadJson<{ data?: unknown; milestones?: Milestone[] }>(res);
  try {
    draftData.value = LineDataSchema.parse(body?.data);
    lineMilestones.value = body?.milestones ?? [];
    selectedEntity.value = null;
  } catch (err) {
    draftData.value = null;
    lineMilestones.value = [];
    selectedEntity.value = null;
    errorBanner.value = err instanceof Error ? `线路数据校验失败: ${err.message}` : '线路数据解析失败';
  }
}

function handleCanvasSelect(entity: SelectedEntity) {
  selectedEntity.value = entity;
  if (!brushMode.value || !draftData.value) {
    if (entity.entityKind === 'station') inspectorTab.value = 'stations';
    else if (entity.entityKind === 'segment') inspectorTab.value = 'segments';
    else if (entity.entityKind === 'facility' || entity.entityKind === 'depot') {
      inspectorTab.value = 'facilities';
    }
    return;
  }

  // Brush mode: paint clicked element immediately
  const st = brushStatus.value;
  if (entity.entityKind === 'station') {
    const target = draftData.value.stations.find((s) => s.id === entity.entityId);
    if (target) target.status = st;
  } else if (entity.entityKind === 'segment') {
    const target = draftData.value.segments.find((s) => s.id === entity.entityId);
    if (target) target.status = st;
  } else if (entity.entityKind === 'facility') {
    const target = draftData.value.facilities.find((f) => f.id === entity.entityId);
    if (target) target.status = st;
  } else if (entity.entityKind === 'depot') {
    const target = draftData.value.depots.find((d) => d.id === entity.entityId);
    if (target) target.status = st;
  } else if (entity.entityKind === 'custom-track') {
    const target = draftData.value.customTracks.find((ct) => ct.id === entity.entityId);
    if (target) target.status = st;
  }
}

function addStation() {
  if (!draftData.value) return;
  const count = draftData.value.stations.length + 1;
  const newId = `st_${Date.now().toString(36)}`;
  const prev = draftData.value.stations[draftData.value.stations.length - 1];
  draftData.value.stations.push({
    id: newId,
    name: `新站${count}`,
    status: prev?.status || '规划中',
    type: 'station',
    platformType: 'island',
    hide: false,
    yLevel: 0,
    transferLines: [],
  });
  if (prev) {
    draftData.value.segments.push(
      { id: `seg_${prev.id}_${newId}_up`, source: prev.id, target: newId, direction: 'up', trackType: 'double', status: prev.status },
      { id: `seg_${prev.id}_${newId}_down`, source: prev.id, target: newId, direction: 'down', trackType: 'double', status: prev.status },
    );
  }
}

function moveStation(idx: number, delta: -1 | 1) {
  if (!draftData.value) return;
  const next = idx + delta;
  if (next < 0 || next >= draftData.value.stations.length) return;
  const arr = draftData.value.stations;
  [arr[idx], arr[next]] = [arr[next], arr[idx]];
}

function removeStation(id: string) {
  if (!draftData.value) return;
  const removedFacilityIds = new Set(
    draftData.value.facilities.filter((f) => f.stationId === id).map((f) => f.id),
  );
  const affectedTracks = new Set(draftData.value.customTracks
    .filter((track) => track.points.some((point) => point.stationId === id))
    .map((track) => track.id));
  const removedDepotLeads = new Set<string>();
  draftData.value.stations = draftData.value.stations.filter((s) => s.id !== id);
  draftData.value.segments = draftData.value.segments.filter((s) => s.source !== id && s.target !== id);
  draftData.value.facilities = draftData.value.facilities.filter((f) => f.stationId !== id);
  draftData.value.depots = draftData.value.depots.filter((d) => {
    if (d.anchor.type === 'station') {
      const leads = d.anchor.customLeadTrackIds ?? [];
      if (d.anchor.stationId === id || leads.some((lead) => affectedTracks.has(lead))) {
        for (const lead of leads) removedDepotLeads.add(lead);
        return false;
      }
      return true;
    }
    return !removedFacilityIds.has(d.anchor.facilityId);
  });
  draftData.value.customTracks = draftData.value.customTracks
    .filter((ct) => !removedDepotLeads.has(ct.id))
    .map((ct) => ({ ...ct, points: ct.points.filter((p) => p.stationId !== id) }))
    .filter((ct) => ct.points.length >= 2);
  if (draftData.value.directions) {
    const remainingIds = draftData.value.stations.map((s) => s.id);
    if (remainingIds.length === 0) {
      draftData.value.directions = undefined;
    } else {
      if (draftData.value.directions.up === id) {
        draftData.value.directions.up = remainingIds[remainingIds.length - 1];
      }
      if (draftData.value.directions.down === id) {
        draftData.value.directions.down = remainingIds[0];
      }
    }
  }
  if (newMilestone.targetId === id) {
    newMilestone.targetId = '';
  }
}

function addSegment() {
  if (!draftData.value || draftData.value.stations.length < 2) return;
  const a = draftData.value.stations[0].id;
  const b = draftData.value.stations[1].id;
  draftData.value.segments.push({
    id: `seg_${Date.now().toString(36)}`,
    source: a,
    target: b,
    direction: 'up',
    trackType: 'double',
    status: '规划中',
  });
}

function removeSegment(id: string) {
  if (!draftData.value) return;
  draftData.value.segments = draftData.value.segments.filter((s) => s.id !== id);
}

async function saveLineData() {
  if (!draftData.value || !selectedCity.value || !selectedLine.value) return;
  saving.value = true;
  statusBanner.value = null;
  errorBanner.value = null;

  try {
    const validated = LineDataSchema.parse(draftData.value);
    const res = await fetch(
      `/api/admin/lines/${encodeURIComponent(selectedCity.value)}/${encodeURIComponent(selectedLine.value)}/data`,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: validated, changeNote: changeNote.value || '更新配线数据' }),
      },
    );
    const body = await safeReadJson<{ version?: number; statusSummary?: { completionPercent?: number }; error?: string }>(res);
    if (!res.ok) throw new Error(body?.error || '保存失败');
    statusBanner.value = `已保存并生成版本快照 v${body?.version ?? '?'}（综合进度 ${body?.statusSummary?.completionPercent ?? 0}%）`;
    emit('refresh-public');
  } catch (err) {
    errorBanner.value = err instanceof Error ? err.message : '校验或保存失败';
  } finally {
    saving.value = false;
  }
}

function openJsonModal() {
  jsonBuffer.value = JSON.stringify(draftData.value, null, 2);
  jsonModalOpen.value = true;
}

function applyJsonImport() {
  try {
    const parsed = LineDataSchema.parse(JSON.parse(jsonBuffer.value));
    draftData.value = parsed;
    jsonModalOpen.value = false;
    statusBanner.value = 'JSON 校验通过并已加载到画布（请点击“保存并发布”写入数据库）';
  } catch (err) {
    errorBanner.value = err instanceof Error ? err.message : 'JSON 校验失败';
  }
}

async function openRevisions() {
  if (!selectedCity.value || !selectedLine.value) return;
  errorBanner.value = null;
  const res = await fetch(
    `/api/admin/lines/${encodeURIComponent(selectedCity.value)}/${encodeURIComponent(selectedLine.value)}/revisions`,
  );
  const body = await safeReadJson<Array<{ id: number; version: number; changeNote: string; createdAt: string }> | { error?: string }>(res);
  if (!res.ok) {
    errorBanner.value = (!Array.isArray(body) && body?.error) || '加载历史版本失败';
    return;
  }
  revisions.value = Array.isArray(body) ? body : [];
  revisionsOpen.value = true;
}

async function rollbackTo(version: number) {
  if (!confirm(`确定回滚到版本 v${version} 吗？`)) return;
  errorBanner.value = null;
  const res = await fetch(
    `/api/admin/lines/${encodeURIComponent(selectedCity.value)}/${encodeURIComponent(selectedLine.value)}/rollback/${version}`,
    { method: 'POST' },
  );
  const body = await safeReadJson<{ data?: unknown; version?: number; error?: string }>(res);
  if (!res.ok) {
    errorBanner.value = body?.error || '版本回滚失败';
    return;
  }
  draftData.value = LineDataSchema.parse(body?.data);
  revisionsOpen.value = false;
  statusBanner.value = `已回滚至 v${version}（生成新版本 v${body?.version ?? '?'}）`;
  emit('refresh-public');
}

async function addMilestone() {
  if (!newMilestone.title.trim()) return;
  errorBanner.value = null;
  const res = await fetch(
    `/api/admin/lines/${encodeURIComponent(selectedCity.value)}/${encodeURIComponent(selectedLine.value)}/milestones`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventDate: newMilestone.eventDate,
        title: newMilestone.title,
        targetType: newMilestone.targetId ? 'station' : 'line',
        targetId: newMilestone.targetId || undefined,
        sourceUrl: newMilestone.sourceUrl.trim() || undefined,
      }),
    },
  );
  const body = await safeReadJson<Milestone & { error?: string }>(res);
  if (!res.ok || !body?.id) {
    errorBanner.value = body?.error || '添加里程碑失败';
    return;
  }
  lineMilestones.value = [body, ...lineMilestones.value];
  newMilestone.title = '';
  newMilestone.sourceUrl = '';
  statusBanner.value = '已添加施工里程碑（当前画布未保存编辑已保留）';
}

async function deleteMilestone(id: number) {
  errorBanner.value = null;
  const res = await fetch(`/api/admin/milestones/${id}`, { method: 'DELETE' });
  if (!res.ok) {
    const body = await safeReadJson<{ error?: string }>(res);
    errorBanner.value = body?.error || '删除里程碑失败';
    return;
  }
  lineMilestones.value = lineMilestones.value.filter((m) => m.id !== id);
}

function onModalKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    jsonModalOpen.value = false;
    revisionsOpen.value = false;
  }
}

watch(
  () => [props.initialCity, props.initialLine],
  ([c, l]) => {
    if (
      c &&
      l &&
      (c !== selectedCity.value || l !== selectedLine.value) &&
      adminCities.value.some((city) => city.code === c && city.lines.some((line) => line.code === l))
    ) {
      selectedCity.value = c;
      selectedLine.value = l;
      void loadLine();
    }
  },
);

onMounted(() => {
  window.addEventListener('keydown', onModalKeyDown);
  void loadAdminCities();
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onModalKeyDown);
});
</script>
