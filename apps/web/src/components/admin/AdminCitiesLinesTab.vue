<template>
  <div class="space-y-6">
    <div v-if="errorMsg" class="p-3 rounded-xl border border-red-500/40 bg-red-500/10 text-sm text-red-500">
      {{ errorMsg }}
    </div>

    <!-- Top Actions: Add City & Add Line -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <!-- Create City (only for cities:write) -->
      <form v-if="canWriteCities" class="fluent-card rounded-2xl p-5 space-y-3" @submit.prevent="createCity">
        <h3 class="text-sm font-semibold m-0">新增城市</h3>
        <div class="grid grid-cols-2 gap-2.5">
          <input
            v-model="newCity.code"
            required
            pattern="[a-z0-9-]+"
            placeholder="城市代码 (如 shanghai)"
            class="fluent-btn rounded-lg px-3 py-1.5 text-xs"
          />
          <input
            v-model="newCity.name"
            required
            placeholder="城市名称 (如 上海)"
            class="fluent-btn rounded-lg px-3 py-1.5 text-xs"
          />
        </div>
        <div class="grid grid-cols-3 gap-2.5 items-center">
          <input
            v-model="newCity.logoUrl"
            placeholder="Logo URL (可选)"
            class="col-span-2 fluent-btn rounded-lg px-3 py-1.5 text-xs"
          />
          <input
            v-model.number="newCity.sortOrder"
            type="number"
            placeholder="排序"
            class="fluent-btn rounded-lg px-3 py-1.5 text-xs"
          />
        </div>
        <div class="flex items-center justify-between gap-2">
          <label class="text-xs text-[var(--fluent-text-secondary)] cursor-pointer">
            或上传 Logo：
            <input type="file" accept="image/*" class="text-xs ml-1" @change="uploadCityLogo" />
          </label>
          <button type="submit" class="fluent-btn-primary rounded-lg px-4 py-1.5 text-xs cursor-pointer">
            添加城市
          </button>
        </div>
      </form>

      <!-- Create Line (only for lines:write) -->
      <form v-if="canWriteLines" class="fluent-card rounded-2xl p-5 space-y-3" @submit.prevent="createLine">
        <h3 class="text-sm font-semibold m-0">新增线路</h3>
        <div class="grid grid-cols-2 gap-2.5">
          <select v-model="newLine.cityCode" required class="fluent-btn rounded-lg px-3 py-1.5 text-xs">
            <option value="" disabled>选择所属城市</option>
            <option v-for="c in cities" :key="c.code" :value="c.code">{{ c.name }} ({{ c.code }})</option>
          </select>
          <input
            v-model="newLine.code"
            required
            pattern="[a-zA-Z0-9-]+"
            placeholder="线路代码 (如 line5)"
            class="fluent-btn rounded-lg px-3 py-1.5 text-xs"
          />
        </div>
        <div class="grid grid-cols-3 gap-2.5 items-center">
          <input
            v-model="newLine.name"
            required
            placeholder="线路名称 (如 5号线)"
            class="fluent-btn rounded-lg px-3 py-1.5 text-xs"
          />
          <select v-model="newLine.topology" class="fluent-btn rounded-lg px-3 py-1.5 text-xs">
            <option value="linear">常规线 (linear)</option>
            <option value="branch">支线 (branch)</option>
            <option value="loop">环线 (loop)</option>
          </select>
          <div class="flex items-center gap-1.5">
            <input v-model="newLine.lineColor" type="color" class="h-7 w-10 rounded cursor-pointer border-0" />
            <span class="text-[11px] font-mono">{{ newLine.lineColor }}</span>
          </div>
        </div>
        <div class="flex items-center justify-between gap-2">
          <label class="flex items-center gap-1.5 text-xs cursor-pointer">
            <input v-model="newLine.published" type="checkbox" />
            <span>立即公开展示</span>
          </label>
          <button type="submit" class="fluent-btn-primary rounded-lg px-4 py-1.5 text-xs cursor-pointer">
            创建线路并初始化
          </button>
        </div>
      </form>
    </div>

    <!-- Existing Cities & Lines List -->
    <div class="space-y-4">
      <div
        v-for="city in cities"
        :key="city.code"
        class="fluent-card rounded-2xl p-5 space-y-3"
      >
        <div class="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-[var(--fluent-border)]">
          <div class="flex items-center gap-3">
            <img
              v-if="city.logoUrl"
              :src="city.logoUrl"
              :alt="city.name"
              class="h-8 w-auto bg-white rounded px-1.5 py-0.5 object-contain border border-black/10"
            />
            <div>
              <div class="font-bold text-sm">{{ city.name }} <span class="font-mono text-xs text-[var(--fluent-text-secondary)]">({{ city.code }})</span></div>
              <div class="text-[11px] text-[var(--fluent-text-secondary)]">排序：{{ city.sortOrder }} · {{ city.lines.length }} 条线路</div>
            </div>
          </div>
          <button
            v-if="canDeleteCities"
            type="button"
            class="fluent-btn rounded-lg px-3 py-1 text-xs text-red-500 cursor-pointer"
            @click="deleteCity(city.code, city.name)"
          >
            删除城市
          </button>
        </div>

        <div v-if="city.lines.length === 0" class="text-xs text-[var(--fluent-text-secondary)]">
          暂无配置线路
        </div>

        <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div
            v-for="line in city.lines"
            :key="line.code"
            class="p-3.5 rounded-xl border border-[var(--fluent-border)] flex flex-col justify-between gap-3"
          >
            <div class="flex items-start justify-between gap-2">
              <div class="flex items-center gap-2.5 min-w-0">
                <span class="w-3.5 h-3.5 rounded-full shrink-0" :style="{ backgroundColor: line.lineColor }" />
                <div class="min-w-0">
                  <div class="font-semibold text-sm truncate">
                    {{ line.name }}
                    <span class="font-mono text-xs text-[var(--fluent-text-secondary)]">{{ line.code }}</span>
                  </div>
                  <div class="text-[11px] text-[var(--fluent-text-secondary)]">
                    {{ line.topology }} · 进度 {{ line.statusSummary.completionPercent }}% · {{ line.published ? '已发布' : '草稿' }}
                  </div>
                </div>
              </div>

              <div class="flex items-center gap-1.5 shrink-0">
                <button
                  v-if="canWriteLines"
                  type="button"
                  class="fluent-btn rounded-md px-2 py-1 text-[11px] cursor-pointer"
                  @click="togglePublish(line)"
                >
                  {{ line.published ? '下线' : '发布' }}
                </button>
                <button
                  v-if="canDeleteLines"
                  type="button"
                  class="fluent-btn rounded-md px-2 py-1 text-[11px] text-red-500 cursor-pointer"
                  @click="deleteLine(city.code, line.code, line.name)"
                >
                  删除
                </button>
              </div>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[var(--fluent-border)]">
              <label v-if="canWriteLines" class="text-[11px] text-[var(--fluent-text-secondary)] cursor-pointer">
                换底图：
                <input
                  type="file"
                  accept="image/*"
                  class="text-[11px] w-36"
                  @change="(e) => uploadLineBackground(e, city.code, line.code)"
                />
              </label>
              <span v-else />

              <button
                v-if="canEditTracks"
                type="button"
                class="fluent-btn-primary rounded-lg px-3 py-1 text-xs cursor-pointer"
                @click="$emit('open-editor', city.code, line.code)"
              >
                打开配线编辑器 →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import type { AdminPermission, CityWithLines, LineSummary } from '@subway/shared';

const props = defineProps<{
  permissions?: AdminPermission[];
}>();

const canWriteCities = computed(() =>
  !props.permissions || props.permissions.includes('cities:write'),
);
const canDeleteCities = computed(() =>
  !props.permissions || props.permissions.includes('cities:delete'),
);
const canWriteLines = computed(() =>
  !props.permissions || props.permissions.includes('lines:write'),
);
const canDeleteLines = computed(() =>
  !props.permissions || props.permissions.includes('lines:delete'),
);
const canEditTracks = computed(() =>
  !props.permissions || props.permissions.includes('tracks:edit'),
);

const emit = defineEmits<{
  (e: 'open-editor', cityCode: string, lineCode: string): void;
  (e: 'refresh-public'): void;
}>();

const cities = ref<CityWithLines[]>([]);
const errorMsg = ref<string | null>(null);

const newCity = reactive({
  code: '',
  name: '',
  logoUrl: '',
  sortOrder: 10,
});

const newLine = reactive({
  cityCode: '',
  code: '',
  name: '',
  lineColor: '#0078D4',
  topology: 'linear' as 'linear' | 'branch' | 'loop',
  published: true,
});

async function loadCities() {
  errorMsg.value = null;
  const res = await fetch('/api/admin/cities');
  if (!res.ok) {
    errorMsg.value = '加载城市列表失败';
    return;
  }
  cities.value = (await res.json()) as CityWithLines[];
  if (!newLine.cityCode && cities.value.length > 0) {
    newLine.cityCode = cities.value[0].code;
  }
}

async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new Error('文件读取失败'));
    r.readAsDataURL(file);
  });
}

async function uploadImageFile(file: File): Promise<string> {
  const dataUrl = await fileToDataUrl(file);
  const res = await fetch('/api/uploads/image', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ filename: file.name, dataUrl }),
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body.error || '上传失败');
  return body.url as string;
}

async function uploadCityLogo(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (!file) return;
  try {
    newCity.logoUrl = await uploadImageFile(file);
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : 'Logo 上传失败';
  }
}

async function uploadLineBackground(e: Event, cityCode: string, lineCode: string) {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (!file) return;
  try {
    const url = await uploadImageFile(file);
    await fetch(`/api/admin/lines/${encodeURIComponent(cityCode)}/${encodeURIComponent(lineCode)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ backgroundUrl: url }),
    });
    await loadCities();
    emit('refresh-public');
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : '底图上传失败';
  }
}

async function createCity() {
  errorMsg.value = null;
  const res = await fetch('/api/admin/cities', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      code: newCity.code.trim(),
      name: newCity.name.trim(),
      logoUrl: newCity.logoUrl.trim() || null,
      sortOrder: newCity.sortOrder,
    }),
  });
  const body = await res.json();
  if (!res.ok) {
    errorMsg.value = body.error || '添加城市失败';
    return;
  }
  newCity.code = '';
  newCity.name = '';
  newCity.logoUrl = '';
  await loadCities();
  emit('refresh-public');
}

async function deleteCity(code: string, name: string) {
  if (!confirm(`确定删除城市「${name} (${code})」及其下所有线路吗？`)) return;
  const res = await fetch(`/api/admin/cities/${encodeURIComponent(code)}`, { method: 'DELETE' });
  if (res.ok) {
    await loadCities();
    emit('refresh-public');
  }
}

async function createLine() {
  errorMsg.value = null;
  const res = await fetch('/api/admin/lines', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      cityCode: newLine.cityCode,
      code: newLine.code.trim(),
      name: newLine.name.trim(),
      lineColor: newLine.lineColor,
      topology: newLine.topology,
      published: newLine.published,
    }),
  });
  const body = await res.json();
  if (!res.ok) {
    errorMsg.value = body.error || '创建线路失败';
    return;
  }
  const targetCity = newLine.cityCode;
  const targetCode = newLine.code.trim();
  newLine.code = '';
  newLine.name = '';
  await loadCities();
  emit('refresh-public');
  emit('open-editor', targetCity, targetCode);
}

async function togglePublish(line: LineSummary) {
  await fetch(`/api/admin/lines/${encodeURIComponent(line.cityCode)}/${encodeURIComponent(line.code)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ published: !line.published }),
  });
  await loadCities();
  emit('refresh-public');
}

async function deleteLine(cityCode: string, lineCode: string, lineName: string) {
  if (!confirm(`确定删除线路「${lineName} (${lineCode})」吗？`)) return;
  const res = await fetch(`/api/admin/lines/${encodeURIComponent(cityCode)}/${encodeURIComponent(lineCode)}`, {
    method: 'DELETE',
  });
  if (res.ok) {
    await loadCities();
    emit('refresh-public');
  }
}

onMounted(loadCities);
</script>
