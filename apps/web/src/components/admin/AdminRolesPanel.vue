<template>
  <div class="space-y-5">
    <div v-if="errorMsg" class="p-3 rounded-xl border border-red-500/40 bg-red-500/10 text-xs text-red-500">
      {{ errorMsg }}
    </div>
    <div v-if="successMsg" class="p-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-xs">
      {{ successMsg }}
    </div>

    <!-- Permission Matrix Table -->
    <div class="fluent-layer-1 rounded-2xl p-5 space-y-3">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <KeySquare class="w-4 h-4 text-[var(--fluent-accent)]" />
          <h3 class="text-sm font-semibold m-0">角色与权限矩阵</h3>
        </div>
        <button
          v-if="canManageRoles"
          type="button"
          class="m365-btn-primary rounded-lg px-3 py-1.5 text-xs cursor-pointer inline-flex items-center gap-1"
          @click="openNewRoleForm"
        >
          <Plus class="w-3.5 h-3.5" />
          <span>新建自定义角色</span>
        </button>
      </div>

      <div class="overflow-x-auto border border-[var(--m365-card-border)] rounded-xl bg-[var(--m365-surface)]">
        <table class="w-full text-xs border-collapse">
          <thead class="bg-[var(--fluent-surface-hover)]">
            <tr>
              <th class="text-left px-3 py-2.5 font-semibold min-w-[200px]">功能权限</th>
              <th
                v-for="r in roles"
                :key="r.code"
                class="px-3 py-2.5 text-center font-semibold min-w-[110px]"
              >
                <div>{{ r.name }}</div>
                <div class="text-[10px] font-normal text-[var(--fluent-text-secondary)] font-mono">
                  {{ r.code }} ({{ r.userCount }}人)
                </div>
                <div v-if="!r.isSystem && canManageRoles" class="mt-1 flex items-center justify-center gap-1.5">
                  <button
                    type="button"
                    class="text-[10px] text-[var(--fluent-accent)] bg-transparent border-0 cursor-pointer hover:underline"
                    @click="startEditRole(r)"
                  >
                    编辑
                  </button>
                  <button
                    type="button"
                    class="text-[10px] text-red-500 bg-transparent border-0 cursor-pointer hover:underline"
                    @click="deleteRole(r)"
                  >
                    删除
                  </button>
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            <template v-for="grp in PERMISSION_GROUPS" :key="grp.id">
              <tr class="bg-black/[0.03] dark:bg-white/[0.03] border-t border-[var(--fluent-border)]">
                <td :colspan="roles.length + 1" class="px-3 py-1.5 text-[11px] font-semibold text-[var(--fluent-text-secondary)]">
                  {{ grp.title }}
                </td>
              </tr>
              <tr
                v-for="perm in grp.permissions"
                :key="perm"
                class="border-t border-[var(--fluent-border)]"
              >
                <td class="px-3 py-2">
                  <div class="font-medium">{{ ADMIN_PERMISSION_META[perm].label }}</div>
                  <div class="text-[11px] text-[var(--fluent-text-secondary)]">
                    {{ ADMIN_PERMISSION_META[perm].description }}
                  </div>
                </td>
                <td
                  v-for="r in roles"
                  :key="`${r.code}_${perm}`"
                  class="px-3 py-2 text-center"
                >
                  <Check
                    v-if="r.permissions.includes(perm)"
                    class="w-4 h-4 text-emerald-500 inline-block"
                  />
                  <span v-else class="text-[var(--fluent-text-secondary)] opacity-35">—</span>
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Create / Edit Custom Role Form -->
    <form
      v-if="formOpen && canManageRoles"
      class="fluent-layer-1 rounded-2xl p-5 space-y-4"
      @submit.prevent="submitRoleForm"
    >
      <div class="flex items-center justify-between">
        <h4 class="text-sm font-semibold m-0">
          {{ editingCode ? `编辑自定义角色 (${editingCode})` : '新建自定义角色' }}
        </h4>
        <button type="button" class="fluent-btn rounded px-2.5 py-1 text-xs cursor-pointer" @click="formOpen = false">
          取消
        </button>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <input
          id="role-form-code"
          name="roleCode"
          v-model="roleForm.code"
          :disabled="Boolean(editingCode)"
          required
          pattern="[a-z0-9_-]{2,40}"
          placeholder="角色代码 (如 line_lead)"
          class="fluent-input rounded-lg px-3 py-1.5 text-xs font-mono disabled:opacity-60"
        />
        <input
          id="role-form-name"
          name="roleName"
          v-model="roleForm.name"
          required
          placeholder="角色名称 (如 线路组长)"
          class="fluent-input rounded-lg px-3 py-1.5 text-xs"
        />
        <input
          id="role-form-desc"
          name="roleDesc"
          v-model="roleForm.description"
          placeholder="角色说明"
          class="fluent-input rounded-lg px-3 py-1.5 text-xs"
        />
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div
          v-for="grp in PERMISSION_GROUPS"
          :key="`form_${grp.id}`"
          class="p-3 rounded-xl border border-[var(--fluent-border)] space-y-2"
        >
          <div class="text-xs font-semibold text-[var(--fluent-text-secondary)]">{{ grp.title }}</div>
          <label
            v-for="perm in grp.permissions"
            :key="`chk_${perm}`"
            class="flex items-start gap-2 text-xs cursor-pointer"
          >
            <input v-model="roleForm.permissions" type="checkbox" :value="perm" class="mt-0.5" />
            <div>
              <div class="font-medium">{{ ADMIN_PERMISSION_META[perm].label }}</div>
              <div class="text-[11px] text-[var(--fluent-text-secondary)]">
                {{ ADMIN_PERMISSION_META[perm].description }}
              </div>
            </div>
          </label>
        </div>
      </div>

      <div class="flex justify-end gap-2">
        <button type="submit" class="fluent-btn-primary rounded-lg px-4 py-1.5 text-xs cursor-pointer">
          {{ editingCode ? '保存角色权限' : '创建自定义角色' }}
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { Check, KeySquare, Plus } from 'lucide-vue-next';
import {
  ADMIN_PERMISSION_META,
  PERMISSION_GROUPS,
  type AdminPermission,
} from '@subway/shared';
import { safeReadJson } from '../../utils/http';

export interface RoleCatalogItem {
  code: string;
  name: string;
  description: string;
  permissions: AdminPermission[];
  isSystem: boolean;
  userCount: number;
  createdAt: string;
}

const props = defineProps<{
  roles: RoleCatalogItem[];
  permissions: AdminPermission[];
}>();

const emit = defineEmits<{
  (e: 'refresh-roles'): void;
}>();

const canManageRoles = computed(() => props.permissions.includes('roles:manage'));
const formOpen = ref(false);
const editingCode = ref<string | null>(null);
const errorMsg = ref<string | null>(null);
const successMsg = ref<string | null>(null);

const roleForm = reactive({
  code: '',
  name: '',
  description: '',
  permissions: ['cities:read'] as AdminPermission[],
});

function openNewRoleForm() {
  editingCode.value = null;
  roleForm.code = '';
  roleForm.name = '';
  roleForm.description = '';
  roleForm.permissions = ['cities:read', 'submissions:read'];
  formOpen.value = true;
}

function startEditRole(r: RoleCatalogItem) {
  editingCode.value = r.code;
  roleForm.code = r.code;
  roleForm.name = r.name;
  roleForm.description = r.description;
  roleForm.permissions = [...r.permissions];
  formOpen.value = true;
}

async function submitRoleForm() {
  errorMsg.value = null;
  successMsg.value = null;
  if (roleForm.permissions.length === 0) {
    errorMsg.value = '请至少勾选 1 项权限';
    return;
  }

  const isEdit = Boolean(editingCode.value);
  const url = isEdit
    ? `/api/admin/roles/${encodeURIComponent(editingCode.value!)}`
    : '/api/admin/roles';
  const method = isEdit ? 'PUT' : 'POST';

  try {
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(
        isEdit
          ? {
              name: roleForm.name,
              description: roleForm.description,
              permissions: roleForm.permissions,
            }
          : roleForm,
      ),
    });
    const body = await safeReadJson<{ error?: string; name?: string }>(res);
    if (!res.ok) {
      errorMsg.value = body?.error || `保存角色失败 (${res.status})`;
      return;
    }
    formOpen.value = false;
    successMsg.value = isEdit
      ? `已更新角色 ${body?.name ?? roleForm.name}`
      : `已新建自定义角色 ${body?.name ?? roleForm.name}`;
    emit('refresh-roles');
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : '网络请求失败';
  }
}

async function deleteRole(r: RoleCatalogItem) {
  if (!confirm(`确定删除自定义角色「${r.name} (${r.code})」吗？`)) return;
  errorMsg.value = null;
  successMsg.value = null;
  try {
    const res = await fetch(`/api/admin/roles/${encodeURIComponent(r.code)}`, {
      method: 'DELETE',
    });
    const body = await safeReadJson<{ error?: string }>(res);
    if (!res.ok) {
      errorMsg.value = body?.error || `删除角色失败 (${res.status})`;
      return;
    }
    successMsg.value = `已删除自定义角色 ${r.name}`;
    emit('refresh-roles');
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : '网络请求失败';
  }
}
</script>
