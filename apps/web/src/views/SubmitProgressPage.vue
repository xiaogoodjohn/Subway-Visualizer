<template>
  <div class="min-h-screen canvas-grid-bg p-4 sm:p-6 lg:p-8">
    <div class="max-w-6xl mx-auto space-y-6">
      <!-- Top Bar -->
      <header class="fluent-card rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-2.5">
          <router-link to="/map" class="fluent-btn rounded-lg px-3 py-1.5 text-xs sm:text-sm no-underline inline-flex items-center gap-1">
            <ArrowLeft class="w-3.5 h-3.5" />
            <span>返回线路图</span>
          </router-link>
          <router-link to="/" class="fluent-btn rounded-lg px-3 py-1.5 text-xs sm:text-sm no-underline">
            首页
          </router-link>
          <h1 class="text-base sm:text-lg font-bold m-0 ml-1">用户施工进度提交与公示</h1>
        </div>
        <div class="flex items-center gap-2">
          <router-link to="/admin" class="fluent-btn rounded-lg px-3 py-1.5 text-xs sm:text-sm no-underline">
            管理员审核
          </router-link>
          <button
            type="button"
            class="fluent-btn rounded-lg px-3 py-1.5 text-xs sm:text-sm cursor-pointer inline-flex items-center gap-1.5"
            @click="store.cycleTheme()"
          >
            <Moon v-if="store.theme === 'dark'" class="w-3.5 h-3.5" />
            <Contrast v-else-if="store.theme === 'high-contrast'" class="w-3.5 h-3.5" />
            <Sun v-else class="w-3.5 h-3.5" />
            <span>{{ themeLabel }}</span>
          </button>
        </div>
      </header>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <!-- Left: Submission Form -->
        <section class="lg:col-span-7 fluent-card rounded-2xl p-5 sm:p-7 space-y-5">
          <div>
            <h2 class="text-base font-semibold m-0">提交施工进度更新</h2>
            <p class="text-xs text-[var(--fluent-text-secondary)] mt-1 mb-0">
              免登录快速反馈车站、区间、渡线或车辆段的最新工程进展，管理员核实采纳后将自动同步至配线图并生成里程碑。
            </p>
          </div>

          <div
            v-if="submitSuccess"
            class="p-3.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-sm flex items-center justify-between gap-3"
          >
            <span>✅ 已收到你的进度提交（编号 #{{ submitSuccess.id }}），当前状态：待审核。</span>
            <button
              type="button"
              class="fluent-btn rounded-md px-2.5 py-1 text-xs cursor-pointer"
              @click="submitSuccess = null"
            >
              知道了
            </button>
          </div>

          <div
            v-if="submitError"
            class="p-3.5 rounded-xl border border-red-500/40 bg-red-500/10 text-sm text-red-500"
          >
            {{ submitError }}
          </div>

          <form class="space-y-4" @submit.prevent="handleSubmit">
            <!-- Step 1: City & Line -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label class="block space-y-1">
                <span class="text-xs font-medium text-[var(--fluent-text-secondary)]">城市</span>
                <select
                  v-model="form.cityCode"
                  required
                  class="w-full fluent-btn rounded-lg px-3 py-2 text-sm"
                  @change="onCityChange"
                >
                  <option value="" disabled>选择城市</option>
                  <option v-for="c in store.cities" :key="c.code" :value="c.code">{{ c.name }}</option>
                </select>
              </label>

              <label class="block space-y-1">
                <span class="text-xs font-medium text-[var(--fluent-text-secondary)]">线路</span>
                <select
                  v-model="form.lineCode"
                  required
                  :disabled="!form.cityCode"
                  class="w-full fluent-btn rounded-lg px-3 py-2 text-sm"
                  @change="loadTargetLineData"
                >
                  <option value="" disabled>选择线路</option>
                  <option v-for="l in availableLines" :key="l.code" :value="l.code">{{ l.name }}</option>
                </select>
              </label>
            </div>

            <!-- Step 2: Target Type & Target Entity -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label class="block space-y-1">
                <span class="text-xs font-medium text-[var(--fluent-text-secondary)]">对象类型</span>
                <select
                  v-model="form.targetType"
                  required
                  class="w-full fluent-btn rounded-lg px-3 py-2 text-sm"
                  @change="onTargetTypeChange"
                >
                  <option value="station">车站 / 风井</option>
                  <option value="segment">区间轨道</option>
                  <option value="facility">渡线 / 停车线 / 引出线</option>
                  <option value="depot">车辆段 / 停车场</option>
                </select>
              </label>

              <label class="block space-y-1">
                <span class="text-xs font-medium text-[var(--fluent-text-secondary)]">具体目标</span>
                <select
                  v-model="form.targetId"
                  required
                  :disabled="targetOptions.length === 0"
                  class="w-full fluent-btn rounded-lg px-3 py-2 text-sm"
                >
                  <option value="" disabled>选择具体位置</option>
                  <option v-for="opt in targetOptions" :key="opt.id" :value="opt.id">
                    {{ opt.label }}（当前：{{ opt.status }}）
                  </option>
                </select>
              </label>
            </div>

            <!-- Step 3: Proposed Status & Progress -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label class="block space-y-1">
                <span class="text-xs font-medium text-[var(--fluent-text-secondary)]">建议更新为</span>
                <div class="flex items-center gap-2">
                  <span
                    class="w-3.5 h-3.5 rounded-full shrink-0 border border-black/15"
                    :style="{ backgroundColor: getStatusColor(form.proposedStatus, store.theme) }"
                  />
                  <select
                    v-model="form.proposedStatus"
                    required
                    class="w-full fluent-btn rounded-lg px-3 py-2 text-sm"
                  >
                    <optgroup v-for="grp in LEGEND_STATUS_GROUPS" :key="grp.id" :label="grp.title">
                      <option v-for="st in grp.statuses" :key="st" :value="st">{{ st }}</option>
                    </optgroup>
                  </select>
                </div>
              </label>

              <label class="block space-y-1">
                <span class="text-xs font-medium text-[var(--fluent-text-secondary)]">
                  工程进度（可选：{{ useProgress ? `${form.proposedProgress}%` : '未指定' }}）
                </span>
                <div class="flex items-center gap-2 h-[38px]">
                  <input v-model="useProgress" type="checkbox" class="cursor-pointer" />
                  <input
                    v-if="useProgress"
                    v-model.number="form.proposedProgress"
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    class="flex-1 cursor-pointer"
                  />
                  <span v-else class="text-xs text-[var(--fluent-text-secondary)]">勾选填写百分比</span>
                </div>
              </label>
            </div>

            <!-- Step 4: Date, Description, Source, Evidence -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label class="block space-y-1">
                <span class="text-xs font-medium text-[var(--fluent-text-secondary)]">动态日期</span>
                <input
                  v-model="form.eventDate"
                  type="date"
                  class="w-full fluent-btn rounded-lg px-3 py-2 text-sm"
                />
              </label>

              <label class="block space-y-1">
                <span class="text-xs font-medium text-[var(--fluent-text-secondary)]">消息来源链接（可选）</span>
                <input
                  v-model="form.sourceUrl"
                  type="url"
                  placeholder="https://..."
                  class="w-full fluent-btn rounded-lg px-3 py-2 text-sm"
                />
              </label>
            </div>

            <label class="block space-y-1">
              <span class="text-xs font-medium text-[var(--fluent-text-secondary)]">进度说明 *</span>
              <textarea
                v-model="form.description"
                required
                rows="3"
                placeholder="请简述施工进展、现场见闻或官方公告要点..."
                class="w-full fluent-btn rounded-lg px-3 py-2 text-sm resize-y"
              />
            </label>

            <!-- Evidence Image Upload -->
            <div class="space-y-2">
              <span class="text-xs font-medium text-[var(--fluent-text-secondary)] block">
                现场照片 / 公告截图凭证（可选，PNG/JPG/WebP ≤ 5MB）
              </span>
              <div class="flex flex-wrap items-center gap-3">
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  class="text-xs file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-[var(--fluent-border-strong)] file:bg-[var(--fluent-surface-solid)] file:text-[var(--fluent-text-primary)] file:cursor-pointer"
                  @change="handleImageSelect"
                />
                <span v-if="uploadingImage" class="text-xs text-[var(--fluent-text-secondary)]">上传中...</span>
                <button
                  v-if="form.evidenceImageUrl"
                  type="button"
                  class="fluent-btn rounded-md px-2 py-1 text-xs cursor-pointer"
                  @click="form.evidenceImageUrl = ''"
                >
                  移除图片
                </button>
              </div>
              <img
                v-if="form.evidenceImageUrl"
                :src="form.evidenceImageUrl"
                alt="上传凭证预览"
                class="max-h-36 rounded-lg border border-[var(--fluent-border)] object-contain"
              />
            </div>

            <!-- Submitter Nickname & Contact -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label class="block space-y-1">
                <span class="text-xs font-medium text-[var(--fluent-text-secondary)]">署名昵称</span>
                <input
                  v-model="form.submitterNickname"
                  type="text"
                  maxlength="60"
                  placeholder="热心网友"
                  class="w-full fluent-btn rounded-lg px-3 py-2 text-sm"
                />
              </label>

              <label class="block space-y-1">
                <span class="text-xs font-medium text-[var(--fluent-text-secondary)]">联系方式（仅管理员可见，可选）</span>
                <input
                  v-model="form.contact"
                  type="text"
                  maxlength="120"
                  placeholder="微信号 / 邮箱"
                  class="w-full fluent-btn rounded-lg px-3 py-2 text-sm"
                />
              </label>
            </div>

            <div class="pt-2">
              <button
                type="submit"
                :disabled="submitting || uploadingImage"
                class="fluent-btn-primary rounded-lg px-6 py-2.5 text-sm cursor-pointer disabled:opacity-60"
              >
                {{ submitting ? '正在提交...' : '提交施工进度更新' }}
              </button>
            </div>
          </form>
        </section>

        <!-- Right: Public Submission Tracker -->
        <section class="lg:col-span-5 fluent-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div class="flex items-center justify-between">
            <h2 class="text-base font-semibold m-0">近期提交公示</h2>
            <button
              type="button"
              class="fluent-btn rounded-lg px-2.5 py-1 text-xs cursor-pointer"
              @click="loadPublicSubmissions"
            >
              刷新
            </button>
          </div>

          <div v-if="publicSubmissions.length === 0" class="text-xs text-[var(--fluent-text-secondary)] py-6 text-center">
            暂无公开提交记录，欢迎提交第一条线路进展！
          </div>

          <div v-else class="space-y-3 max-h-[680px] overflow-y-auto pr-1">
            <article
              v-for="item in publicSubmissions"
              :key="item.id"
              class="p-3.5 rounded-xl border border-[var(--fluent-border)] space-y-2 text-xs"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="font-semibold text-sm truncate">
                  {{ item.cityName }} {{ item.lineName }} · {{ item.targetLabel }}
                </span>
                <span
                  class="px-2 py-0.5 rounded-full text-[11px] font-medium shrink-0"
                  :class="reviewBadgeClass(item.reviewStatus)"
                >
                  {{ reviewStatusLabel(item.reviewStatus) }}
                </span>
              </div>

              <div class="flex flex-wrap items-center gap-1.5">
                <span
                  class="px-2 py-0.5 rounded text-[11px] font-medium"
                  :style="{
                    backgroundColor: getStatusColor(item.beforeStatus, store.theme),
                    color: getStatusTextColor(item.beforeStatus, store.theme),
                  }"
                >
                  {{ item.beforeStatus }}
                </span>
                <span>→</span>
                <span
                  class="px-2 py-0.5 rounded text-[11px] font-medium"
                  :style="{
                    backgroundColor: getStatusColor(item.proposedStatus, store.theme),
                    color: getStatusTextColor(item.proposedStatus, store.theme),
                  }"
                >
                  {{ item.proposedStatus }}
                </span>
                <span v-if="item.proposedProgress !== null" class="text-[var(--fluent-text-secondary)]">
                  ({{ item.proposedProgress }}%)
                </span>
              </div>

              <p class="text-[var(--fluent-text-primary)] m-0 leading-relaxed">{{ item.description }}</p>

              <div class="flex items-center justify-between text-[11px] text-[var(--fluent-text-secondary)]">
                <span>{{ item.submitterNickname }} · {{ item.eventDate || item.createdAt.slice(0, 10) }}</span>
                <a
                  v-if="item.sourceUrl"
                  :href="item.sourceUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="text-[var(--fluent-accent)] no-underline hover:underline"
                >
                  来源链接 ↗
                </a>
              </div>

              <div
                v-if="item.reviewNote"
                class="pt-1.5 border-t border-[var(--fluent-border)] text-[11px] text-[var(--fluent-text-secondary)]"
              >
                审核备注：{{ item.reviewNote }}
              </div>
            </article>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute } from 'vue-router';
import { ArrowLeft, Contrast, Moon, Sun } from 'lucide-vue-next';
import { LEGEND_STATUS_GROUPS, getStatusColor, getStatusTextColor, type LineData } from '@subway/shared';
import { useAppStore } from '../stores/app';

interface PublicSubmissionItem {
  id: number;
  targetLabel: string;
  beforeStatus: string;
  proposedStatus: string;
  proposedProgress: number | null;
  eventDate: string | null;
  description: string;
  sourceUrl: string | null;
  submitterNickname: string;
  reviewStatus: 'pending' | 'approved' | 'rejected';
  reviewNote: string | null;
  createdAt: string;
  cityName: string;
  lineName: string;
}

const route = useRoute();
const store = useAppStore();

const themeLabel = computed(() => {
  if (store.theme === 'dark') return '深色';
  if (store.theme === 'high-contrast') return '高对比';
  return '浅色';
});

const targetLineData = ref<LineData | null>(null);
const publicSubmissions = ref<PublicSubmissionItem[]>([]);
const useProgress = ref(false);
const uploadingImage = ref(false);
const submitting = ref(false);
const submitError = ref<string | null>(null);
const submitSuccess = ref<{ id: number } | null>(null);

const form = reactive({
  cityCode: '',
  lineCode: '',
  targetType: 'station' as 'station' | 'segment' | 'facility' | 'depot',
  targetId: '',
  proposedStatus: '试运行',
  proposedProgress: 80,
  eventDate: new Date().toISOString().slice(0, 10),
  description: '',
  sourceUrl: '',
  evidenceImageUrl: '',
  submitterNickname: '热心网友',
  contact: '',
});

const availableLines = computed(() => {
  return store.cities.find((c) => c.code === form.cityCode)?.lines ?? [];
});

const targetOptions = computed(() => {
  const data = targetLineData.value;
  if (!data) return [];

  const stationName = (id: string) => data.stations.find((s) => s.id === id)?.name ?? id;

  if (form.targetType === 'station') {
    return data.stations
      .filter((s) => !s.hide && s.type !== 'virtual_end')
      .map((s) => ({ id: s.id, label: s.name, status: s.status }));
  }
  if (form.targetType === 'segment') {
    return data.segments.map((seg) => ({
      id: seg.id,
      label: `${stationName(seg.source)} → ${stationName(seg.target)} (${seg.direction})`,
      status: seg.status,
    }));
  }
  if (form.targetType === 'facility') {
    return data.facilities.map((f) => ({
      id: f.id,
      label: `${stationName(f.stationId)} ${f.side === 'west' ? '西侧' : '东侧'} · ${f.kind}${f.note ? ` (${f.note})` : ''}`,
      status: f.status ?? stationName(f.stationId),
    }));
  }
  return data.depots.map((d) => ({ id: d.id, label: d.name, status: d.status }));
});

function reviewStatusLabel(status: string) {
  if (status === 'approved') return '已采纳';
  if (status === 'rejected') return '已驳回';
  return '待审核';
}

function reviewBadgeClass(status: string) {
  if (status === 'approved') return 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300';
  if (status === 'rejected') return 'bg-red-500/20 text-red-600 dark:text-red-300';
  return 'bg-amber-500/20 text-amber-700 dark:text-amber-300';
}

async function onCityChange() {
  const lines = availableLines.value;
  form.lineCode = lines[0]?.code ?? '';
  form.targetId = '';
  await loadTargetLineData();
}

function onTargetTypeChange() {
  form.targetId = targetOptions.value[0]?.id ?? '';
}

async function loadTargetLineData() {
  if (!form.cityCode || !form.lineCode) {
    targetLineData.value = null;
    return;
  }
  const res = await fetch(
    `/api/lines/${encodeURIComponent(form.cityCode)}/${encodeURIComponent(form.lineCode)}`,
  );
  if (res.ok) {
    const json = await res.json();
    targetLineData.value = json.data as LineData;
    if (!targetOptions.value.some((o) => o.id === form.targetId)) {
      form.targetId = targetOptions.value[0]?.id ?? '';
    }
  }
}

async function handleImageSelect(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  uploadingImage.value = true;
  submitError.value = null;

  try {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('读取图片失败'));
      reader.readAsDataURL(file);
    });

    const res = await fetch('/api/uploads/image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filename: file.name, dataUrl }),
    });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error || '图片上传失败');
    form.evidenceImageUrl = body.url;
  } catch (err) {
    submitError.value = err instanceof Error ? err.message : '图片上传失败';
  } finally {
    uploadingImage.value = false;
  }
}

async function handleSubmit() {
  submitError.value = null;
  submitSuccess.value = null;
  const selectedOpt = targetOptions.value.find((o) => o.id === form.targetId);
  if (!selectedOpt) {
    submitError.value = '请选择具体目标对象';
    return;
  }

  submitting.value = true;
  try {
    const res = await fetch('/api/submissions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        cityCode: form.cityCode,
        lineCode: form.lineCode,
        targetType: form.targetType,
        targetId: form.targetId,
        targetLabel: selectedOpt.label,
        proposedStatus: form.proposedStatus,
        proposedProgress: useProgress.value ? form.proposedProgress : undefined,
        eventDate: form.eventDate,
        description: form.description,
        sourceUrl: form.sourceUrl,
        evidenceImageUrl: form.evidenceImageUrl || undefined,
        submitterNickname: form.submitterNickname || '热心网友',
        contact: form.contact || undefined,
      }),
    });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error || '提交失败');
    submitSuccess.value = { id: body.id };
    form.description = '';
    form.sourceUrl = '';
    form.evidenceImageUrl = '';
    await loadPublicSubmissions();
  } catch (err) {
    submitError.value = err instanceof Error ? err.message : '提交失败';
  } finally {
    submitting.value = false;
  }
}

async function loadPublicSubmissions() {
  const res = await fetch('/api/submissions/public');
  if (res.ok) {
    publicSubmissions.value = (await res.json()) as PublicSubmissionItem[];
  }
}

onMounted(async () => {
  await store.fetchCities();
  const qCity = route.query.city as string | undefined;
  const qLine = route.query.line as string | undefined;
  const qType = route.query.targetType as string | undefined;
  const qId = route.query.targetId as string | undefined;

  form.cityCode = qCity || store.cities[0]?.code || 'tianjin';
  const lines = availableLines.value;
  form.lineCode = qLine && lines.some((l) => l.code === qLine) ? qLine : lines[0]?.code || '';

  if (qType === 'station' || qType === 'segment' || qType === 'facility' || qType === 'depot') {
    form.targetType = qType;
  }
  await loadTargetLineData();
  if (qId && targetOptions.value.some((o) => o.id === qId)) {
    form.targetId = qId;
  }

  await loadPublicSubmissions();
});
</script>
