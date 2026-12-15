<template>
  <div class="space-y-4">
    <div class="fluent-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
      <div class="flex flex-wrap items-center gap-2">
        <button
          v-for="tab in filterOptions"
          :key="tab.value"
          type="button"
          class="rounded-lg px-3 py-1.5 text-xs cursor-pointer"
          :class="filter === tab.value ? 'fluent-btn-primary' : 'fluent-btn'"
          @click="changeFilter(tab.value)"
        >
          {{ tab.label }}
        </button>
      </div>
      <button type="button" class="fluent-btn rounded-lg px-3 py-1.5 text-xs cursor-pointer" @click="loadSubmissions">
        刷新队列
      </button>
    </div>

    <div v-if="feedbackMsg" class="p-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-xs">
      {{ feedbackMsg }}
    </div>

    <div v-if="items.length === 0" class="fluent-card rounded-2xl p-10 text-center text-sm text-[var(--fluent-text-secondary)]">
      当前筛选下暂无用户提交记录
    </div>

    <div v-else class="space-y-3">
      <article
        v-for="sub in items"
        :key="sub.id"
        class="fluent-card rounded-2xl p-5 space-y-3"
      >
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="font-mono text-xs text-[var(--fluent-text-secondary)]">#{{ sub.id }}</span>
            <span class="font-bold text-sm">
              {{ sub.cityName }} {{ sub.lineName }} · {{ sub.targetLabel }}
            </span>
            <span class="text-[11px] px-2 py-0.5 rounded border border-[var(--fluent-border)]">
              {{ sub.targetType }}
            </span>
          </div>
          <span
            class="px-2.5 py-0.5 rounded-full text-xs font-medium"
            :class="badgeClass(sub.reviewStatus)"
          >
            {{ sub.reviewStatus === 'approved' ? '已采纳' : sub.reviewStatus === 'rejected' ? '已驳回' : '待审核' }}
          </span>
        </div>

        <div class="flex flex-wrap items-center gap-2 text-xs">
          <span
            class="px-2.5 py-0.5 rounded font-medium"
            :style="{
              backgroundColor: getStatusColor(sub.beforeStatus, store.theme),
              color: getStatusTextColor(sub.beforeStatus, store.theme),
            }"
          >
            原：{{ sub.beforeStatus }}
          </span>
          <span>→</span>
          <span
            class="px-2.5 py-0.5 rounded font-medium"
            :style="{
              backgroundColor: getStatusColor(sub.proposedStatus, store.theme),
              color: getStatusTextColor(sub.proposedStatus, store.theme),
            }"
          >
            改为：{{ sub.proposedStatus }}
          </span>
          <span v-if="sub.proposedProgress !== null" class="text-[var(--fluent-text-secondary)]">
            进度 {{ sub.proposedProgress }}%
          </span>
          <span class="text-[var(--fluent-text-secondary)]">· 发生日期 {{ sub.eventDate || '-' }}</span>
        </div>

        <p class="text-sm m-0 leading-relaxed">{{ sub.description }}</p>

        <div class="flex flex-wrap items-center gap-4 text-xs text-[var(--fluent-text-secondary)]">
          <span>提交人：{{ sub.submitterNickname }}</span>
          <span v-if="sub.contact">联系方式：{{ sub.contact }}</span>
          <a
            v-if="sanitizeHttpUrl(sub.sourceUrl)"
            :href="sanitizeHttpUrl(sub.sourceUrl)!"
            target="_blank"
            rel="noopener noreferrer"
            class="text-[var(--fluent-accent)] no-underline hover:underline"
          >
            查看来源链接 ↗
          </a>
        </div>

        <img
          v-if="sanitizeAssetUrl(sub.evidenceImageUrl)"
          :src="sanitizeAssetUrl(sub.evidenceImageUrl)!"
          alt="用户提交凭证"
          class="max-h-44 rounded-lg border border-[var(--fluent-border)] object-contain"
        />

        <!-- Moderation Controls -->
        <div
          v-if="sub.reviewStatus === 'pending' && canReview"
          class="pt-3 border-t border-[var(--fluent-border)] flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
        >
          <input
            v-model="reviewNotes[sub.id]"
            type="text"
            placeholder="审核备注（可选，驳回时建议填写原因）"
            class="flex-1 fluent-btn rounded-lg px-3 py-1.5 text-xs"
          />
          <div class="flex items-center gap-2 shrink-0">
            <button
              type="button"
              class="fluent-btn-primary rounded-lg px-4 py-1.5 text-xs cursor-pointer"
              @click="approve(sub.id)"
            >
              一键采纳并自动更新线路
            </button>
            <button
              type="button"
              class="fluent-btn rounded-lg px-3 py-1.5 text-xs text-red-500 cursor-pointer"
              @click="reject(sub.id)"
            >
              驳回
            </button>
          </div>
        </div>

        <div v-else-if="sub.reviewNote" class="text-xs text-[var(--fluent-text-secondary)] pt-1 border-t border-[var(--fluent-border)]">
          审核记录：{{ sub.reviewNote }}（{{ sub.reviewedAt?.slice(0, 16).replace('T', ' ') }}）
        </div>
      </article>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { getStatusColor, getStatusTextColor, type AdminPermission } from '@subway/shared';
import { useAppStore } from '../../stores/app';
import { sanitizeAssetUrl, sanitizeHttpUrl } from '../../utils/safeUrl';
import { safeReadJson } from '../../utils/http';

const props = defineProps<{
  permissions?: AdminPermission[];
}>();

const canReview = computed(
  () => !props.permissions || props.permissions.includes('submissions:review'),
);

interface AdminSubmissionItem {
  id: number;
  targetType: string;
  targetId: string;
  targetLabel: string;
  beforeStatus: string;
  proposedStatus: string;
  proposedProgress: number | null;
  eventDate: string | null;
  description: string;
  sourceUrl: string | null;
  evidenceImageUrl: string | null;
  submitterNickname: string;
  contact: string | null;
  reviewStatus: 'pending' | 'approved' | 'rejected';
  reviewNote: string | null;
  reviewedAt: string | null;
  cityName: string;
  lineName: string;
}

const emit = defineEmits<{
  (e: 'refresh-public'): void;
  (e: 'pending-count', count: number): void;
}>();

const store = useAppStore();
const filter = ref<'pending' | 'approved' | 'rejected' | 'all'>('pending');
const items = ref<AdminSubmissionItem[]>([]);
const feedbackMsg = ref<string | null>(null);
const reviewNotes = reactive<Record<number, string>>({});

const filterOptions = [
  { value: 'pending' as const, label: '待审核' },
  { value: 'approved' as const, label: '已采纳' },
  { value: 'rejected' as const, label: '已驳回' },
  { value: 'all' as const, label: '全部' },
];

function badgeClass(status: string) {
  if (status === 'approved') return 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300';
  if (status === 'rejected') return 'bg-red-500/20 text-red-600 dark:text-red-300';
  return 'bg-amber-500/20 text-amber-700 dark:text-amber-300';
}

async function loadSubmissions() {
  try {
    const res = await fetch(`/api/admin/submissions?status=${filter.value}`);
    const body = await safeReadJson<AdminSubmissionItem[] | { error?: string }>(res);
    if (!res.ok || !Array.isArray(body)) {
      feedbackMsg.value = !Array.isArray(body) && body?.error ? body.error : `加载投稿列表失败 (${res.status})`;
      return;
    }
    items.value = body;
    if (filter.value === 'pending') {
      emit('pending-count', items.value.length);
    }
  } catch (err) {
    feedbackMsg.value = err instanceof Error ? err.message : '加载投稿列表失败';
  }
}

async function changeFilter(next: 'pending' | 'approved' | 'rejected' | 'all') {
  filter.value = next;
  await loadSubmissions();
}

async function approve(id: number) {
  feedbackMsg.value = null;
  try {
    const res = await fetch(`/api/admin/submissions/${id}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reviewNote: reviewNotes[id] || undefined }),
    });
    const body = await safeReadJson<{ version?: number; error?: string }>(res);
    if (res.ok) {
      feedbackMsg.value = `已采纳投稿 #${id}，线路已自动保存为版本 v${body?.version ?? '?'} 并生成里程碑。`;
      await loadSubmissions();
      emit('refresh-public');
    } else {
      feedbackMsg.value = body?.error || `采纳失败 (${res.status})`;
    }
  } catch (err) {
    feedbackMsg.value = err instanceof Error ? err.message : '网络请求失败';
  }
}

async function reject(id: number) {
  feedbackMsg.value = null;
  try {
    const res = await fetch(`/api/admin/submissions/${id}/reject`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reviewNote: reviewNotes[id] || '暂未采纳，请核实后补充来源再提交' }),
    });
    const body = await safeReadJson<{ error?: string }>(res);
    if (res.ok) {
      feedbackMsg.value = `已驳回投稿 #${id}。`;
      await loadSubmissions();
    } else {
      feedbackMsg.value = body?.error || `驳回失败 (${res.status})`;
    }
  } catch (err) {
    feedbackMsg.value = err instanceof Error ? err.message : '网络请求失败';
  }
}

onMounted(loadSubmissions);
</script>
