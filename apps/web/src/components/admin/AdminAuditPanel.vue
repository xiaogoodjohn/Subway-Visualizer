<template>
  <div class="fluent-card rounded-2xl p-5 space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-2">
        <ScrollText class="w-4 h-4 text-[var(--fluent-accent)]" />
        <h3 class="text-sm font-semibold m-0">安全审计日志（共 {{ total }} 条）</h3>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <input
          v-model="filters.q"
          placeholder="搜索用户 / 动作 / IP / 详情..."
          class="fluent-btn rounded-lg px-2.5 py-1 text-xs w-48"
          @keyup.enter="loadLogs(1)"
        />
        <select v-model="filters.result" class="fluent-btn rounded-lg px-2.5 py-1 text-xs" @change="loadLogs(1)">
          <option value="all">全部结果</option>
          <option value="success">成功 (success)</option>
          <option value="failed">失败 (failed)</option>
          <option value="denied">越权拦截 (denied)</option>
        </select>
        <button type="button" class="fluent-btn rounded-lg px-3 py-1 text-xs cursor-pointer" @click="loadLogs(1)">
          查询
        </button>
      </div>
    </div>

    <div v-if="items.length === 0" class="text-xs text-[var(--fluent-text-secondary)] py-6 text-center">
      当前筛选条件下暂无日志记录
    </div>

    <div v-else class="overflow-x-auto border border-[var(--fluent-border)] rounded-xl">
      <table class="w-full text-left text-xs border-collapse">
        <thead class="bg-[var(--fluent-surface-hover)] text-[var(--fluent-text-secondary)]">
          <tr>
            <th class="px-3 py-2 font-medium">时间</th>
            <th class="px-3 py-2 font-medium">结果</th>
            <th class="px-3 py-2 font-medium">操作人</th>
            <th class="px-3 py-2 font-medium">来源 IP</th>
            <th class="px-3 py-2 font-medium">动作</th>
            <th class="px-3 py-2 font-medium">目标</th>
            <th class="px-3 py-2 font-medium">详情</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="log in items"
            :key="log.id"
            class="border-t border-[var(--fluent-border)]"
          >
            <td class="px-3 py-2 font-mono text-[11px] whitespace-nowrap text-[var(--fluent-text-secondary)]">
              {{ log.createdAt.slice(0, 19).replace('T', ' ') }}
            </td>
            <td class="px-3 py-2 whitespace-nowrap">
              <span
                class="px-1.5 py-0.5 rounded text-[10px] font-medium"
                :class="resultBadgeClass(log.result)"
              >
                {{ resultLabel(log.result) }}
              </span>
            </td>
            <td class="px-3 py-2 font-medium whitespace-nowrap">{{ log.adminUsername }}</td>
            <td class="px-3 py-2 font-mono text-[11px] whitespace-nowrap text-[var(--fluent-text-secondary)]">
              {{ log.ip || '-' }}
            </td>
            <td class="px-3 py-2 font-mono text-[11px] whitespace-nowrap">{{ log.action }}</td>
            <td class="px-3 py-2 font-mono text-[11px] whitespace-nowrap">{{ log.targetId || '-' }}</td>
            <td class="px-3 py-2 text-[var(--fluent-text-secondary)]">{{ log.detail || '-' }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="totalPages > 1" class="flex items-center justify-between text-xs text-[var(--fluent-text-secondary)]">
      <span>第 {{ page }} / {{ totalPages }} 页</span>
      <div class="flex items-center gap-1.5">
        <button
          type="button"
          :disabled="page <= 1"
          class="fluent-btn rounded px-2.5 py-1 text-xs cursor-pointer disabled:opacity-50"
          @click="loadLogs(page - 1)"
        >
          上一页
        </button>
        <button
          type="button"
          :disabled="page >= totalPages"
          class="fluent-btn rounded px-2.5 py-1 text-xs cursor-pointer disabled:opacity-50"
          @click="loadLogs(page + 1)"
        >
          下一页
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { ScrollText } from 'lucide-vue-next';

interface AuditLogRow {
  id: number;
  adminUsername: string;
  action: string;
  targetType: string | null;
  targetId: string | null;
  detail: string | null;
  ip: string | null;
  result: 'success' | 'failed' | 'denied';
  createdAt: string;
}

const items = ref<AuditLogRow[]>([]);
const total = ref(0);
const page = ref(1);
const pageSize = 25;

const filters = reactive({
  q: '',
  result: 'all',
});

const totalPages = computed(() => Math.max(1, Math.ceil(total.value / pageSize)));

function resultLabel(res: string): string {
  if (res === 'failed') return '失败';
  if (res === 'denied') return '越权拦截';
  return '成功';
}

function resultBadgeClass(res: string): string {
  if (res === 'failed') return 'bg-amber-500/20 text-amber-700 dark:text-amber-300';
  if (res === 'denied') return 'bg-red-500/20 text-red-500';
  return 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300';
}

async function loadLogs(targetPage = 1) {
  page.value = targetPage;
  const params = new URLSearchParams({
    page: String(page.value),
    pageSize: String(pageSize),
  });
  if (filters.result !== 'all') params.set('result', filters.result);
  if (filters.q.trim()) params.set('q', filters.q.trim());

  const res = await fetch(`/api/admin/audit-logs?${params.toString()}`);
  if (res.ok) {
    const body = await res.json();
    items.value = body.items as AuditLogRow[];
    total.value = body.total;
  }
}

onMounted(() => loadLogs(1));
</script>
