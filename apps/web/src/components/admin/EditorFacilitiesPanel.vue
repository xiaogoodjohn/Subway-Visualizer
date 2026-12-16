<template>
  <div class="space-y-4 text-xs">
    <!-- Quick Add Facility Builder -->
    <div class="p-3 rounded-xl border border-[var(--fluent-border)] space-y-2.5">
      <div class="font-semibold">添加配线积木</div>
      <div class="grid grid-cols-2 gap-2">
        <select v-model="addForm.stationId" class="fluent-btn rounded-lg px-2 py-1.5 text-xs">
          <option v-for="s in stations" :key="s.id" :value="s.id">{{ s.name }}</option>
        </select>
        <select v-model="addForm.side" class="fluent-btn rounded-lg px-2 py-1.5 text-xs">
          <option value="west">西侧 (左)</option>
          <option value="east">东侧 (右)</option>
        </select>
      </div>
      <div class="grid grid-cols-2 gap-2">
        <select v-model="addForm.kind" class="fluent-btn rounded-lg px-2 py-1.5 text-xs">
          <option value="crossover">渡线 (Crossover)</option>
          <option value="center-track">停车 / 折返线</option>
          <option value="siding">引出线 / 存车线 / 安全线</option>
          <option value="tail-track">尽头延伸轨</option>
          <option value="passing-loop">快慢车越行线</option>
          <option value="balloon-loop">环形灯泡线</option>
        </select>
        <button
          type="button"
          class="fluent-btn-primary rounded-lg px-3 py-1.5 text-xs cursor-pointer"
          @click="addFacility"
        >
          + 添加到{{ addForm.side === 'west' ? '西侧' : '东侧' }}
        </button>
      </div>
    </div>

    <!-- Filter by station -->
    <div class="flex items-center justify-between gap-2">
      <span class="font-semibold">已配置配线 ({{ filteredFacilities.length }})</span>
      <select v-model="filterStationId" class="fluent-btn rounded-lg px-2 py-1 text-xs">
        <option value="">全部车站</option>
        <option v-for="s in stations" :key="s.id" :value="s.id">{{ s.name }}</option>
      </select>
    </div>

    <!-- Facility Cards -->
    <div class="space-y-2.5 max-h-[320px] overflow-y-auto pr-1">
      <div
        v-for="f in filteredFacilities"
        :key="f.id"
        class="p-3 rounded-xl border border-[var(--fluent-border)] space-y-2"
      >
        <div class="flex items-center justify-between gap-2">
          <span class="font-semibold">
            {{ stationName(f.stationId) }} · {{ f.side === 'west' ? '西' : '东' }} · {{ f.kind }}
          </span>
          <button
            type="button"
            class="text-red-500 bg-transparent border-0 cursor-pointer text-xs"
            @click="removeFacility(f.id)"
          >
            删除
          </button>
        </div>

        <div class="grid grid-cols-3 gap-1.5">
          <select v-model="f.side" class="fluent-btn rounded px-2 py-1 text-[11px]">
            <option value="west">西侧</option>
            <option value="east">东侧</option>
          </select>
          <input
            :value="f.order"
            type="number"
            min="0"
            title="同侧由近及远顺序"
            class="fluent-btn rounded px-2 py-1 text-[11px]"
            @input="f.order = Math.max(0, Math.floor(parseNum(($event.target as HTMLInputElement).value, 0)))"
          />
          <select v-model="f.status" class="fluent-btn rounded px-2 py-1 text-[11px]">
            <option :value="undefined">继承站状态</option>
            <option v-for="st in ALL_CANONICAL_STATUSES" :key="st" :value="st">{{ st }}</option>
          </select>
        </div>

        <!-- Kind-specific fields -->
        <div v-if="f.kind === 'crossover'" class="grid grid-cols-2 gap-1.5">
          <select v-model="f.crossoverType" class="fluent-btn rounded px-2 py-1 text-[11px]">
            <option value="up-down">单渡线 (\ 左上接右下)</option>
            <option value="down-up">单渡线 (/ 左下接右上)</option>
            <option value="double">交叉渡线 (X)</option>
            <option value="scissors">剪刀渡线</option>
            <option value="double-slip">复式交分道岔</option>
          </select>
          <input v-model="f.note" placeholder="备注" class="fluent-btn rounded px-2 py-1 text-[11px]" />
        </div>

        <div v-else-if="f.kind === 'center-track'" class="space-y-1.5">
          <div class="grid grid-cols-2 gap-1.5">
            <select v-model="f.trackLayout" class="fluent-btn rounded px-2 py-1 text-[11px]">
              <option value="single-stub">单股尽头停车线</option>
              <option value="through">通过式单停车线</option>
              <option value="double-stub">双股+剪刀渡线</option>
              <option value="double-stub-return">双股+剪刀+回正线</option>
              <option value="triple-stub">三股折返线</option>
            </select>
            <input
              :value="f.length"
              type="number"
              min="24"
              max="200"
              placeholder="长度"
              class="fluent-btn rounded px-2 py-1 text-[11px]"
              @input="f.length = Math.max(24, parseNum(($event.target as HTMLInputElement).value, 70))"
            />
          </div>
          <div class="grid grid-cols-2 gap-1.5">
            <select v-model="f.placement" aria-label="停车线位置" class="fluent-btn rounded px-2 py-1 text-[11px]">
              <option value="outside">站外区间</option>
              <option value="in-station">站台中间</option>
            </select>
            <select
              v-if="f.placement === 'in-station'"
              v-model="f.connectFrom"
              aria-label="接轨股道"
              class="fluent-btn rounded px-2 py-1 text-[11px]"
            >
              <option value="both">双股接轨</option>
              <option value="up">图上股接轨</option>
              <option value="down">图下股接轨</option>
            </select>
          </div>
          <label v-if="f.trackLayout === 'double-stub-return'" class="flex items-center gap-1 text-[11px]">
            <input v-model="f.outerTracks" type="checkbox" /> 两侧另设停车线
          </label>
        </div>

        <div v-else-if="f.kind === 'siding'" class="space-y-1.5">
          <div class="grid grid-cols-3 gap-1.5">
            <select v-model="f.fromTrack" class="fluent-btn rounded px-2 py-1 text-[11px]">
              <option value="up">从图面上股引出</option>
              <option value="down">从图面下股引出</option>
            </select>
            <select v-model="f.direction" class="fluent-btn rounded px-2 py-1 text-[11px]">
              <option value="out-up">向上外引</option>
              <option value="out-down">向下外引</option>
            </select>
            <select v-model="f.sidingType" class="fluent-btn rounded px-2 py-1 text-[11px]">
              <option value="siding">存车线</option>
              <option value="safety">安全线</option>
              <option value="connecting">联络线</option>
              <option value="abandoned">废弃虚线</option>
            </select>
          </div>
          <div class="grid grid-cols-2 gap-1.5">
            <input v-model="f.label" placeholder="标签文字 (如 海光寺存车线)" class="fluent-btn rounded px-2 py-1 text-[11px]" />
            <input
              :value="f.length"
              type="number"
              min="16"
              max="150"
              placeholder="长度"
              class="fluent-btn rounded px-2 py-1 text-[11px]"
              @input="f.length = Math.max(16, parseNum(($event.target as HTMLInputElement).value, 46))"
            />
          </div>
          <select v-model="f.facing" aria-label="引出线走向" class="fluent-btn rounded px-2 py-1 text-[11px] w-full">
            <option :value="undefined">背离锚定站引出</option>
            <option value="toward-station">朝向锚定站引出</option>
          </select>
        </div>

        <div v-else-if="f.kind === 'tail-track'" class="grid grid-cols-3 gap-1.5 items-center">
          <input
            :value="f.length"
            type="number"
            min="20"
            max="200"
            class="fluent-btn rounded px-2 py-1 text-[11px]"
            @input="f.length = Math.max(20, parseNum(($event.target as HTMLInputElement).value, 68))"
          />
          <select v-model.number="f.trackCount" class="fluent-btn rounded px-2 py-1 text-[11px]">
            <option :value="2">双线</option>
            <option :value="1">单线</option>
          </select>
          <label class="flex items-center gap-1 text-[11px]">
            <input v-model="f.hasBufferStop" type="checkbox" /> 车挡
          </label>
        </div>

        <div v-else-if="f.kind === 'passing-loop'" class="grid grid-cols-2 gap-1.5">
          <select v-model="f.sides" class="fluent-btn rounded px-2 py-1 text-[11px]">
            <option value="both">双向越行</option>
            <option value="up-only">仅上行</option>
            <option value="down-only">仅下行</option>
          </select>
          <input
            :value="f.length"
            type="number"
            min="40"
            max="160"
            class="fluent-btn rounded px-2 py-1 text-[11px]"
            @input="f.length = Math.max(40, parseNum(($event.target as HTMLInputElement).value, 72))"
          />
          <select v-model="f.position" aria-label="越行股道位置" class="fluent-btn rounded px-2 py-1 text-[11px] col-span-2">
            <option :value="undefined">正线外侧</option>
            <option value="inner">正线之间</option>
          </select>
        </div>

        <div v-else-if="f.kind === 'balloon-loop'" class="grid grid-cols-2 gap-1.5">
          <input
            :value="f.radius"
            type="number"
            min="12"
            max="60"
            placeholder="半径"
            class="fluent-btn rounded px-2 py-1 text-[11px]"
            @input="f.radius = Math.max(12, parseNum(($event.target as HTMLInputElement).value, 28))"
          />
          <input v-model="f.note" placeholder="备注" class="fluent-btn rounded px-2 py-1 text-[11px]" />
        </div>
      </div>
    </div>

    <!-- Depots Section -->
    <div class="pt-3 border-t border-[var(--fluent-border)] space-y-2.5">
      <div class="flex items-center justify-between">
        <span class="font-semibold">车辆段 / 停车场 ({{ data.depots.length }})</span>
        <button type="button" class="fluent-btn rounded px-2.5 py-1 text-[11px] cursor-pointer" @click="addDepot">
          + 新增车辆段
        </button>
      </div>
      <div
        v-for="d in data.depots"
        :key="d.id"
        class="p-3 rounded-xl border border-[var(--fluent-border)] space-y-2"
      >
        <div class="flex items-center justify-between gap-2">
          <input v-model="d.name" class="fluent-btn rounded px-2 py-1 text-xs font-semibold flex-1" />
          <select v-model="d.status" class="fluent-btn rounded px-2 py-1 text-[11px]">
            <option v-for="st in ALL_CANONICAL_STATUSES" :key="st" :value="st">{{ st }}</option>
          </select>
          <button
            type="button"
            class="text-red-500 bg-transparent border-0 cursor-pointer text-xs"
            @click="removeDepot(d.id)"
          >
            删除
          </button>
        </div>

        <div v-if="d.anchor.type === 'station'" class="grid grid-cols-4 gap-1.5">
          <select v-model="d.anchor.stationId" class="fluent-btn rounded px-1.5 py-1 text-[11px]">
            <option v-for="s in stations" :key="s.id" :value="s.id">{{ s.name }}</option>
          </select>
          <select v-if="!d.anchor.customLeadTrackIds" v-model="d.anchor.side" class="fluent-btn rounded px-1.5 py-1 text-[11px]">
            <option value="west">西侧</option>
            <option value="east">东侧</option>
          </select>
          <select v-if="!d.anchor.customLeadTrackIds" v-model="d.anchor.leadType" class="fluent-btn rounded px-1.5 py-1 text-[11px]">
            <option value="single">单线接轨</option>
            <option value="double">双线接轨</option>
            <option value="eight-way">八字接轨</option>
          </select>
          <span v-else class="col-span-2 self-center text-[11px]">自定义引线（{{ d.anchor.customLeadTrackIds.length }} 股）</span>
          <select v-model="d.anchor.ySide" class="fluent-btn rounded px-1.5 py-1 text-[11px]">
            <option value="up">上方</option>
            <option value="down">下方</option>
          </select>
        </div>

        <div v-else class="grid grid-cols-2 gap-1.5">
          <select v-model="d.anchor.facilityId" class="fluent-btn rounded px-2 py-1 text-[11px]">
            <option v-for="ct in centerTracks" :key="ct.id" :value="ct.id">
              {{ stationName(ct.stationId) }} 停车线末端
            </option>
          </select>
          <select v-model="d.anchor.ySide" class="fluent-btn rounded px-2 py-1 text-[11px]">
            <option value="up">向上45°引出</option>
            <option value="down">向下45°引出</option>
          </select>
          <label class="col-span-2 flex items-center gap-1 text-[11px]">
            <input v-model="d.anchor.nonConnectingCrossing" type="checkbox" /> 与正线交越处不接轨
          </label>
        </div>
        <label
          v-if="d.anchor.type === 'station' && !d.anchor.customLeadTrackIds && d.anchor.leadType === 'eight-way'"
          class="flex items-center gap-1 text-[11px]"
        >
          <input v-model="d.anchor.straddleStation" type="checkbox" />
          站台两侧分别接轨
        </label>
        <label
          v-if="d.anchor.type === 'station' && !d.anchor.customLeadTrackIds && d.anchor.leadType === 'double'"
          class="flex flex-wrap items-center gap-1 text-[11px]"
        >
          渡线两端分别接轨
          <select v-model="d.anchor.straddleCrossoverId" class="fluent-btn min-w-0 flex-1 rounded px-1.5 py-1">
            <option :value="undefined">不指定渡线</option>
            <option v-for="f in stationCrossovers(d.anchor)" :key="f.id" :value="f.id">
              {{ f.note || `由近及远 ${f.order + 1}` }}
            </option>
          </select>
        </label>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { ALL_CANONICAL_STATUSES, type Depot, type Facility, type LineData } from '@subway/shared';

const props = defineProps<{
  data: LineData;
}>();

const filterStationId = ref('');
const stations = computed(() => props.data.stations.filter((s) => !s.hide && s.type !== 'virtual_end'));
const centerTracks = computed(() => props.data.facilities.filter((f) => f.kind === 'center-track'));
function stationCrossovers(anchor: Extract<Depot['anchor'], { type: 'station' }>) {
  return props.data.facilities.filter((f) =>
    f.kind === 'crossover' && f.stationId === anchor.stationId && f.side === anchor.side,
  ).sort((a, b) => a.order - b.order);
}

const addForm = reactive({
  stationId: '',
  side: 'east' as 'west' | 'east',
  kind: 'crossover' as Facility['kind'],
});

function parseNum(raw: string, fallback: number): number {
  const n = Number(raw);
  return raw.trim() !== '' && Number.isFinite(n) ? n : fallback;
}

watch(
  stations,
  (list) => {
    if (list.length === 0) {
      addForm.stationId = '';
      filterStationId.value = '';
      return;
    }
    if (!list.some((s) => s.id === addForm.stationId)) {
      addForm.stationId = list[0].id;
    }
    if (filterStationId.value && !list.some((s) => s.id === filterStationId.value)) {
      filterStationId.value = '';
    }
  },
  { immediate: true },
);

const filteredFacilities = computed(() => {
  if (!filterStationId.value) return props.data.facilities;
  return props.data.facilities.filter((f) => f.stationId === filterStationId.value);
});

function stationName(id: string): string {
  return props.data.stations.find((s) => s.id === id)?.name ?? id;
}

function addFacility() {
  const stId = addForm.stationId || stations.value[0]?.id;
  if (!stId) return;
  const uid = `fac_${Date.now().toString(36)}`;
  const side = addForm.side;
  const order = props.data.facilities.filter((f) => f.stationId === stId && f.side === side).length;

  let created: Facility;
  switch (addForm.kind) {
    case 'crossover':
      created = { id: uid, kind: 'crossover', stationId: stId, side, order, crossoverType: 'up-down' };
      break;
    case 'center-track':
      created = { id: uid, kind: 'center-track', stationId: stId, side, order, trackLayout: 'double-stub', length: 76, placement: 'outside', connectFrom: 'both' };
      break;
    case 'siding':
      created = { id: uid, kind: 'siding', stationId: stId, side, order, fromTrack: 'down', direction: 'out-down', sidingType: 'siding', length: 46, label: '存车线' };
      break;
    case 'tail-track':
      created = { id: uid, kind: 'tail-track', stationId: stId, side, order, length: 68, hasBufferStop: true, trackCount: 2 };
      break;
    case 'passing-loop':
      created = { id: uid, kind: 'passing-loop', stationId: stId, side, order, sides: 'both', length: 72 };
      break;
    case 'balloon-loop':
      created = { id: uid, kind: 'balloon-loop', stationId: stId, side, order, radius: 26 };
      break;
  }

  props.data.facilities.push(created);
}

function removeFacility(id: string) {
  const idx = props.data.facilities.findIndex((f) => f.id === id);
  if (idx !== -1) props.data.facilities.splice(idx, 1);
  // Clean up dangling references from depots
  for (let i = props.data.depots.length - 1; i >= 0; i--) {
    const d = props.data.depots[i];
    if (d.anchor.type === 'facility-end' && d.anchor.facilityId === id) {
      props.data.depots.splice(i, 1);
    } else if (d.anchor.type === 'station') {
      if (d.anchor.straddleCrossoverId === id) {
        d.anchor.straddleCrossoverId = undefined;
      }
      if (d.anchor.tapCrossoverIds?.includes(id)) {
        d.anchor.tapCrossoverIds = undefined;
      }
    }
  }
}

function addDepot() {
  const stId = stations.value[0]?.id;
  if (!stId) return;
  props.data.depots.push({
    id: `dep_${Date.now().toString(36)}`,
    name: '新建车辆段',
    status: '规划中',
    anchor: {
      type: 'station',
      stationId: stId,
      side: 'west',
      leadType: 'single',
      ySide: 'up',
      leadLength: 56,
      yDistance: 78,
    },
  });
}

function removeDepot(id: string) {
  const idx = props.data.depots.findIndex((d) => d.id === id);
  if (idx === -1) return;
  const { anchor } = props.data.depots[idx];
  if (anchor.type === 'station' && anchor.customLeadTrackIds) {
    const leads = new Set(anchor.customLeadTrackIds);
    props.data.customTracks = props.data.customTracks.filter((track) => !leads.has(track.id));
  }
  props.data.depots.splice(idx, 1);
}
</script>
