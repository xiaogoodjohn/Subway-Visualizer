<template>
  <footer class="bg-[var(--m365-bg-alt)] border-t border-[var(--m365-hairline)] mt-auto">
    <div
      class="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--m365-ink-muted)]"
    >
      <div class="flex items-center gap-2.5">
        <img
          src="/tjmetro_logo.png"
          alt="Logo"
          class="w-5 h-5 rounded object-contain bg-white p-0.5 border border-black/10"
        />
        <span>中国地铁配线图集</span>
      </div>

      <div class="flex flex-wrap items-center justify-center gap-4 sm:gap-5">
        <router-link to="/" class="hover:text-[var(--m365-heading)] no-underline text-inherit">
          首页
        </router-link>
        <router-link to="/map/tianjin/line1" class="hover:text-[var(--m365-heading)] no-underline text-inherit">
          配线图
        </router-link>
        <router-link to="/about" class="hover:text-[var(--m365-heading)] no-underline text-inherit">
          项目介绍
        </router-link>
        <router-link to="/submit" class="hover:text-[var(--m365-heading)] no-underline text-inherit">
          提交进度
        </router-link>
        <router-link to="/account" class="hover:text-[var(--m365-heading)] no-underline text-inherit">
          账号与权限
        </router-link>
        <router-link
          v-if="store.canAccessAdmin"
          to="/admin"
          class="hover:text-[var(--m365-heading)] no-underline text-inherit"
        >
          后台维护
        </router-link>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useAppStore } from '../../stores/app';

const store = useAppStore();

onMounted(() => {
  void store.fetchCurrentAdmin();
});
</script>
