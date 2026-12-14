<template>
  <div class="fluent-card rounded-2xl p-5 space-y-3">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-2">
        <MonitorSmartphone class="w-4 h-4 text-[var(--fluent-accent)]" />
        <h3 class="text-sm font-semibold m-0">全站活跃登录会话 ({{ sessions.length }})</h3>
      </div>
      <button type="button" class="fluent-btn rounded-lg px-3 py-1 text-xs cursor-pointer" @click="loadSessions">
        刷新会话
      </button>
    </div>

    <div v-if="feedback" class="p-2.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-xs">
      {{ feedback }}
    </div>

    <div v-if="sessions.length === 0" class="text-xs text-[var(--fluent-text-secondary)] py-6 text-center">
      暂无活跃会话
    </div>

    <div v-else class="overflow-x-auto border border-[var(--fluent-border)] rounded-xl">
      <table class="w-full text-left text-xs border-collapse">
        <thead class="bg-[var(--fluent-surface-hover)] text-[var(--fluent-text-secondary)]">
          <tr>
            <th class="px-3 py-2 font-medium">账号</th>
            <th class="px-3 py-2 font-medium">IP 地址</th>
            <th class="px-3 py-2 font-medium">客户端环境</th>
            <th class="px-3 py-2 font-medium">最近活跃</th>
            <th class="px-3 py-2 font-medium">过期时间</th>
            <th class="px-3 py-2 font-medium text-right">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="s in sessions"
            :key="s.id"
            class="border-t border-[var(--fluent-border)]"
          >
            <td class="px-3 py-2 whitespace-nowrap">
              <div class="font-semibold">
                {{ s.displayName }}
                <span v-if="s.isCurrent" class="text-[10px] px-1.5 py-0.2 rounded bg-[var(--fluent-accent)] text-[var(--fluent-accent-text)] ml-1">
                  当前设备
                </span>
              </div>
              <div class="text-[11px] font-mono text-[var(--fluent-text-secondary)]">@{{ s.username }} · {{ s.role }}</div>
            </td>
            <td class="px-3 py-2 font-mono text-[11px] whitespace-nowrap">{{ s.ip || '-' }}</td>
            <td class="px-3 py-2 text-[11px] text-[var(--fluent-text-secondary)] max-w-xs truncate" :title="s.userAgent || ''">
              {{ summarizeUa(s.userAgent) }}
            </td>
            <td class="px-3 py-2 font-mono text-[11px] whitespace-nowrap">{{ s.lastActiveAt.slice(0, 19).replace('T', ' ') }}</td>
            <td class="px-3 py-2 font-mono text-[11px] whitespace-nowrap">{{ s.expiresAt.slice(0, 10) }}</td>
            <td class="px-3 py-2 text-right whitespace-nowrap">
              <button
                v-if="canRevoke(s)"
                type="button"
                class="fluent-btn rounded px-2.5 py-1 text-[11px] text-red-500 cursor-pointer"
                @click="revoke(s.id)"
              >
                强制下线
              </button>
              <span v-else class="text-[11px] text-[var(--fluent-text-secondary)]">—</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { MonitorSmartphone } from 'lucide-vue-next';
import type { AdminPermission } from '@subway/shared';

interface GlobalSessionRow {
  id: number;
  adminId: number;
  username: string;
  displayName: string;
  role: string;
  ip: string | null;
  userAgent: string | null;
  lastActiveAt: string;
  expiresAt: string;
  isCurrent: boolean;
}

const props = defineProps<{
  permissions: AdminPermission[];
}>();

const sessions = ref<GlobalSessionRow[]>([]);
const feedback = ref<string | null>(null);

function canRevoke(s: GlobalSessionRow): boolean {
  if (s.isCurrent) return false;
  return props.permissions.includes('admins:manage');
}

function summarizeUa(ua: string | null): string {
  if (!ua) return '未知客户端';
  if (ua.includes('Edg/')) return 'Microsoft Edge';
  if (ua.includes('Chrome/')) return 'Chrome 浏览器';
  if (ua.includes('Firefox/')) return 'Firefox 浏览器';
  if (ua.includes('Safari/') && !ua.includes('Chrome')) return 'Safari 浏览器';
  return ua.slice(0, 40);
}

async function loadSessions() {
  const res = await fetch('/api/admin/sessions');
  if (res.ok) {
    sessions.value = (await res.json()) as GlobalSessionRow[];
  }
}

async function revoke(sessionId: number) {
  feedback.value = null;
  const res = await fetch(`/api/admin/sessions/${sessionId}`, { method: 'DELETE' });
  if (res.ok) {
    feedback.value = `已强制下线会话 #${sessionId}`;
    await loadSessions();
  }
}

onMounted(loadSessions);
</script>
