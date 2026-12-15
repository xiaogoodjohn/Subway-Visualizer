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
        <div class="grid grid-cols-3 gap-2.5 items-center">
          <input
            v-model="newLine.logoUrl"
            placeholder="独立 Logo URL (可选，如 /bjmtr-logo.png)"
            class="col-span-2 fluent-btn rounded-lg px-3 py-1.5 text-xs"
          />
          <label class="text-xs text-[var(--fluent-text-secondary)] cursor-pointer truncate">
            上传 Logo：
            <input type="file" accept="image/*" class="text-xs w-28" @change="uploadNewLineLogo" />
          </label>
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
              v-if="sanitizeAssetUrl(city.logoUrl)"
              :src="sanitizeAssetUrl(city.logoUrl)!"
              :alt="city.name"
              class="h-8 w-auto bg-white rounded px-1.5 py-0.5 object-contain border border-black/10"
            />
            <div v-if="editingCityCode === city.code" class="flex flex-wrap items-center gap-2">
              <input
                v-model="editCityForm.name"
                type="text"
                placeholder="城市名"
                class="fluent-input rounded-lg px-2 py-1 text-xs w-28"
              />
              <input
                v-model.number="editCityForm.sortOrder"
                type="number"
                class="fluent-input rounded-lg px-2 py-1 text-xs w-16"
                title="排序"
              />
              <button
                type="button"
                class="fluent-btn-primary rounded-lg px-2.5 py-1 text-xs cursor-pointer"
                @click="saveCityEdit(city.code)"
              >
                保存
              </button>
              <button
                type="button"
                class="fluent-btn rounded-lg px-2 py-1 text-xs cursor-pointer"
                @click="editingCityCode = null"
              >
                取消
              </button>
            </div>
            <div v-else>
              <div class="font-bold text-sm">{{ city.name }} <span class="font-mono text-xs text-[var(--fluent-text-secondary)]">({{ city.code }})</span></div>
              <div class="text-[11px] text-[var(--fluent-text-secondary)]">排序：{{ city.sortOrder }} · {{ city.lines.length }} 条线路</div>
            </div>
          </div>
          <div class="flex items-center gap-1.5">
            <button
              v-if="canWriteCities && editingCityCode !== city.code"
              type="button"
              class="fluent-btn rounded-lg px-2.5 py-1 text-xs cursor-pointer"
              @click="startEditCity(city)"
            >
              编辑城市
            </button>
            <button
              v-if="canDeleteCities"
              type="button"
              class="fluent-btn rounded-lg px-3 py-1 text-xs text-red-500 cursor-pointer"
              @click="deleteCity(city.code, city.name)"
            >
              删除城市
            </button>
          </div>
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
                <div v-if="editingLineKey === `${city.code}/${line.code}`" class="space-y-1.5 min-w-0 flex-1">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <input
                      v-model="editLineForm.name"
                      type="text"
                      placeholder="线路名"
                      class="fluent-input rounded-md px-2 py-0.5 text-xs w-28"
                    />
                    <input
                      v-model="editLineForm.lineColor"
                      type="color"
                      class="h-6 w-8 rounded cursor-pointer border-0"
                    />
                    <button
                      type="button"
                      class="fluent-btn-primary rounded-md px-2 py-0.5 text-[11px] cursor-pointer"
                      @click="saveLineEdit(city.code, line.code)"
                    >
                      保存
                    </button>
                    <button
                      type="button"
                      class="fluent-btn rounded-md px-2 py-0.5 text-[11px] cursor-pointer"
                      @click="editingLineKey = null"
                    >
                      取消
                    </button>
                  </div>
                  <div class="flex flex-wrap items-center gap-1.5">
                    <input
                      v-model="editLineForm.logoUrl"
                      type="text"
                      placeholder="线路独立 Logo URL（留空则沿用城市 Logo）"
                      class="fluent-input rounded-md px-2 py-0.5 text-[11px] flex-1 min-w-[160px]"
                    />
                    <label class="fluent-btn rounded-md px-2 py-0.5 text-[11px] cursor-pointer">
                      上传
                      <input type="file" accept="image/*" class="hidden" @change="uploadEditLineLogo" />
                    </label>
                    <button
                      v-if="editLineForm.logoUrl"
                      type="button"
                      class="fluent-btn rounded-md px-2 py-0.5 text-[11px] text-red-500 cursor-pointer"
                      @click="editLineForm.logoUrl = ''"
                    >
                      清除
                    </button>
                  </div>
                </div>
                <div v-else class="min-w-0">
                  <div class="font-semibold text-sm flex items-center gap-1.5 min-w-0">
                    <span class="truncate">{{ line.name }}</span>
                    <span class="font-mono text-xs text-[var(--fluent-text-secondary)] shrink-0">{{ line.code }}</span>
                    <img
                      v-if="sanitizeAssetUrl(line.logoUrl)"
                      :src="sanitizeAssetUrl(line.logoUrl)!"
                      :alt="`${line.name} Logo`"
                      class="h-4 w-auto bg-white rounded px-1 py-0.5 object-contain border border-black/10 shrink-0"
                    />
                  </div>
                  <div class="text-[11px] text-[var(--fluent-text-secondary)]">
                    {{ line.topology }} · 进度 {{ line.statusSummary.completionPercent }}% · {{ line.published ? '已发布' : '草稿' }}
                  </div>
                </div>
              </div>

              <div class="flex items-center gap-1.5 shrink-0">
                <button
                  v-if="canWriteLines && editingLineKey !== `${city.code}/${line.code}`"
                  type="button"
                  class="fluent-btn rounded-md px-2 py-1 text-[11px] cursor-pointer"
                  @click="startEditLine(city.code, line)"
                >
                  编辑
                </button>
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
import { safeReadJson } from '../../utils/http';
import { sanitizeAssetUrl } from '../../utils/safeUrl';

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
const editingCityCode = ref<string | null>(null);
const editCityForm = reactive({ name: '', sortOrder: 10 });
const editingLineKey = ref<string | null>(null);
const editLineForm = reactive({ name: '', lineColor: '#0078D4', logoUrl: '' });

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
  logoUrl: '',
  published: true,
});

async function loadCities() {
  errorMsg.value = null;
  try {
    const res = await fetch('/api/admin/cities');
    const body = await safeReadJson<CityWithLines[] | { error?: string }>(res);
    if (!res.ok || !Array.isArray(body)) {
      errorMsg.value = !Array.isArray(body) && body?.error ? body.error : `加载城市列表失败 (${res.status})`;
      return;
    }
    cities.value = body;
    if (!newLine.cityCode && cities.value.length > 0) {
      newLine.cityCode = cities.value[0].code;
    }
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : '加载城市列表失败';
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
  const body = await safeReadJson<{ url?: string; error?: string }>(res);
  if (!res.ok || !body?.url) throw new Error(body?.error || `上传失败 (${res.status})`);
  return body.url;
}

async function uploadCityLogo(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  try {
    newCity.logoUrl = await uploadImageFile(file);
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : 'Logo 上传失败';
  } finally {
    input.value = '';
  }
}

async function uploadNewLineLogo(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  try {
    newLine.logoUrl = await uploadImageFile(file);
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : '线路 Logo 上传失败';
  } finally {
    input.value = '';
  }
}

async function uploadEditLineLogo(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  try {
    editLineForm.logoUrl = await uploadImageFile(file);
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : '线路 Logo 上传失败';
  } finally {
    input.value = '';
  }
}

async function uploadLineBackground(e: Event, cityCode: string, lineCode: string) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  errorMsg.value = null;
  try {
    const url = await uploadImageFile(file);
    const res = await fetch(`/api/admin/lines/${encodeURIComponent(cityCode)}/${encodeURIComponent(lineCode)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ backgroundUrl: url }),
    });
    const body = await safeReadJson<{ error?: string }>(res);
    if (!res.ok) {
      errorMsg.value = body?.error || `更新底图失败 (${res.status})`;
      return;
    }
    await loadCities();
    emit('refresh-public');
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : '底图上传失败';
  } finally {
    input.value = '';
  }
}

function startEditCity(city: CityWithLines) {
  editingCityCode.value = city.code;
  editCityForm.name = city.name;
  editCityForm.sortOrder = city.sortOrder;
}

async function saveCityEdit(code: string) {
  errorMsg.value = null;
  try {
    const res = await fetch(`/api/admin/cities/${encodeURIComponent(code)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: editCityForm.name.trim(),
        sortOrder: Number.isFinite(editCityForm.sortOrder) ? editCityForm.sortOrder : 0,
      }),
    });
    const body = await safeReadJson<{ error?: string }>(res);
    if (!res.ok) {
      errorMsg.value = body?.error || `更新城市失败 (${res.status})`;
      return;
    }
    editingCityCode.value = null;
    await loadCities();
    emit('refresh-public');
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : '更新城市失败';
  }
}

function startEditLine(cityCode: string, line: LineSummary) {
  editingLineKey.value = `${cityCode}/${line.code}`;
  editLineForm.name = line.name;
  editLineForm.lineColor = line.lineColor;
  editLineForm.logoUrl = line.logoUrl ?? '';
}

async function saveLineEdit(cityCode: string, lineCode: string) {
  errorMsg.value = null;
  try {
    const res = await fetch(`/api/admin/lines/${encodeURIComponent(cityCode)}/${encodeURIComponent(lineCode)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: editLineForm.name.trim(),
        lineColor: editLineForm.lineColor,
        logoUrl: editLineForm.logoUrl.trim() || null,
      }),
    });
    const body = await safeReadJson<{ error?: string }>(res);
    if (!res.ok) {
      errorMsg.value = body?.error || `更新线路失败 (${res.status})`;
      return;
    }
    editingLineKey.value = null;
    await loadCities();
    emit('refresh-public');
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : '更新线路失败';
  }
}

async function createCity() {
  errorMsg.value = null;
  try {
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
    const body = await safeReadJson<{ error?: string }>(res);
    if (!res.ok) {
      errorMsg.value = body?.error || `添加城市失败 (${res.status})`;
      return;
    }
    newCity.code = '';
    newCity.name = '';
    newCity.logoUrl = '';
    await loadCities();
    emit('refresh-public');
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : '添加城市失败';
  }
}

async function deleteCity(code: string, name: string) {
  if (!confirm(`确定删除城市「${name} (${code})」及其下所有线路吗？`)) return;
  errorMsg.value = null;
  try {
    const res = await fetch(`/api/admin/cities/${encodeURIComponent(code)}`, { method: 'DELETE' });
    const body = await safeReadJson<{ error?: string }>(res);
    if (!res.ok) {
      errorMsg.value = body?.error || `删除城市失败 (${res.status})`;
      return;
    }
    await loadCities();
    emit('refresh-public');
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : '删除城市失败';
  }
}

async function createLine() {
  errorMsg.value = null;
  try {
    const res = await fetch('/api/admin/lines', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        cityCode: newLine.cityCode,
        code: newLine.code.trim(),
        name: newLine.name.trim(),
        lineColor: newLine.lineColor,
        topology: newLine.topology,
        logoUrl: newLine.logoUrl.trim() || null,
        published: newLine.published,
      }),
    });
    const body = await safeReadJson<{ error?: string }>(res);
    if (!res.ok) {
      errorMsg.value = body?.error || `创建线路失败 (${res.status})`;
      return;
    }
    const targetCity = newLine.cityCode;
    const targetCode = newLine.code.trim();
    newLine.code = '';
    newLine.name = '';
    newLine.logoUrl = '';
    await loadCities();
    emit('refresh-public');
    emit('open-editor', targetCity, targetCode);
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : '创建线路失败';
  }
}

async function togglePublish(line: LineSummary) {
  errorMsg.value = null;
  try {
    const res = await fetch(`/api/admin/lines/${encodeURIComponent(line.cityCode)}/${encodeURIComponent(line.code)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ published: !line.published }),
    });
    const body = await safeReadJson<{ error?: string }>(res);
    if (!res.ok) {
      errorMsg.value = body?.error || `更新发布状态失败 (${res.status})`;
      return;
    }
    await loadCities();
    emit('refresh-public');
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : '更新发布状态失败';
  }
}

async function deleteLine(cityCode: string, lineCode: string, lineName: string) {
  if (!confirm(`确定删除线路「${lineName} (${lineCode})」吗？`)) return;
  errorMsg.value = null;
  try {
    const res = await fetch(`/api/admin/lines/${encodeURIComponent(cityCode)}/${encodeURIComponent(lineCode)}`, {
      method: 'DELETE',
    });
    const body = await safeReadJson<{ error?: string }>(res);
    if (!res.ok) {
      errorMsg.value = body?.error || `删除线路失败 (${res.status})`;
      return;
    }
    await loadCities();
    emit('refresh-public');
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : '删除线路失败';
  }
}

onMounted(loadCities);
</script>
