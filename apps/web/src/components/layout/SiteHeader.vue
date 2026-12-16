<template>
  <header
    class="sticky top-0 z-40 h-[54px] bg-[var(--m365-header-bg)]/95 backdrop-blur-md border-b border-[var(--m365-hairline)]"
    :style="store.theme === 'high-contrast' ? 'backdrop-filter: none; -webkit-backdrop-filter: none;' : ''"
  >
    <div class="max-w-[1360px] mx-auto px-4 sm:px-8 h-full flex items-center justify-between gap-3">
      <!-- Left: Brand + Desktop Navigation -->
      <div class="flex items-center gap-3 min-w-0">
        <router-link
          to="/"
          class="flex items-center gap-2.5 no-underline text-[var(--m365-heading)] shrink-0"
        >
          <img
            src="/tjmetro_logo.png"
            alt="Logo"
            class="w-6 h-6 rounded object-contain bg-white p-0.5 border border-black/10"
          />
          <span class="font-semibold text-[15px] tracking-tight whitespace-nowrap">
            中国地铁配线
          </span>
        </router-link>

        <span class="hidden lg:block h-4 w-px bg-[var(--m365-hairline)]" aria-hidden="true" />

        <nav class="hidden lg:flex items-center gap-6 ml-1 text-[13px]" aria-label="主导航">
          <CityLineCascadingMenu
            variant="nav"
            :cities="store.cities"
            label="线路目录"
            show-directory-link
          />

          <router-link
            to="/about"
            class="no-underline transition-colors whitespace-nowrap"
            :class="navLinkClass('/about')"
          >
            项目介绍
          </router-link>

          <router-link
            to="/submit"
            class="no-underline transition-colors whitespace-nowrap"
            :class="navLinkClass('/submit')"
          >
            提交进度
          </router-link>

          <router-link
            to="/account"
            class="no-underline transition-colors whitespace-nowrap"
            :class="navLinkClass('/account')"
          >
            账号与权限
          </router-link>

          <router-link
            v-if="store.canAccessAdmin"
            to="/admin"
            class="no-underline transition-colors whitespace-nowrap"
            :class="navLinkClass('/admin')"
          >
            后台维护
          </router-link>
        </nav>
      </div>

      <!-- Right: Theme Switcher + Account Pill + Primary CTA + Mobile Drawer Trigger -->
      <div class="flex items-center gap-2 shrink-0">
        <!-- 3-State Fluent Segmented Theme Switcher -->
        <div
          class="fluent-segmented rounded-lg p-0.5 inline-flex items-center gap-0.5"
          role="group"
          aria-label="主题切换"
        >
          <button
            v-for="opt in themeOptions"
            :key="opt.value"
            type="button"
            :aria-pressed="store.theme === opt.value"
            :title="`切换至${opt.label}主题`"
            class="rounded-md px-2 py-1 text-xs cursor-pointer inline-flex items-center gap-1 border transition-colors"
            :class="
              store.theme === opt.value
                ? 'bg-[var(--m365-surface)] text-[var(--m365-heading)] border-[var(--m365-card-border)] font-medium'
                : 'bg-transparent text-[var(--m365-ink-muted)] border-transparent hover:text-[var(--m365-heading)]'
            "
            @click="store.applyTheme(opt.value)"
          >
            <component :is="opt.icon" class="w-3.5 h-3.5 shrink-0" />
            <span class="hidden sm:inline">{{ opt.label }}</span>
          </button>
        </div>

        <!-- Account / Login Pill -->
        <router-link
          to="/account"
          class="hidden sm:inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs no-underline border border-[var(--m365-card-border)] text-[var(--m365-heading)] hover:bg-[var(--fluent-subtle-hover)] transition-colors whitespace-nowrap"
        >
          <UserCheck v-if="store.adminUser" class="w-3.5 h-3.5 text-[var(--fluent-accent)]" />
          <LogIn v-else class="w-3.5 h-3.5" />
          <span>{{ store.adminUser ? `@${store.adminUser.username}` : '登录' }}</span>
        </router-link>

        <!-- Primary CTA -->
        <router-link
          to="/map/tianjin/line1"
          class="hidden sm:inline-flex m365-btn-primary rounded-md px-3.5 py-1.5 text-xs sm:text-[13px] no-underline whitespace-nowrap"
        >
          查看配线图
        </router-link>

        <!-- Mobile / Tablet Menu Button -->
        <button
          type="button"
          class="lg:hidden fluent-subtle-btn rounded-lg p-1.5 cursor-pointer inline-flex items-center justify-center"
          :aria-expanded="mobileMenuOpen"
          aria-label="打开菜单"
          @click="mobileMenuOpen = !mobileMenuOpen"
        >
          <X v-if="mobileMenuOpen" class="w-5 h-5" />
          <Menu v-else class="w-5 h-5" />
        </button>
      </div>
    </div>

    <!-- Mobile / Tablet Responsive Navigation Drawer (Portrait & Landscape Safe) -->
    <div
      v-if="mobileMenuOpen"
      class="lg:hidden fixed inset-x-0 top-[54px] max-h-[calc(100dvh-54px)] overflow-y-auto z-50 fluent-flyout border-t border-[var(--m365-hairline)] p-4 space-y-4"
    >
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
        <router-link
          to="/"
          class="fluent-btn rounded-xl px-3 py-2 text-xs font-medium no-underline text-center"
          @click="mobileMenuOpen = false"
        >
          首页
        </router-link>
        <router-link
          to="/map/tianjin/line1"
          class="m365-btn-primary rounded-xl px-3 py-2 text-xs no-underline text-center"
          @click="mobileMenuOpen = false"
        >
          查看配线图
        </router-link>
        <router-link
          to="/about"
          class="fluent-btn rounded-xl px-3 py-2 text-xs font-medium no-underline text-center"
          @click="mobileMenuOpen = false"
        >
          项目介绍
        </router-link>
        <router-link
          to="/submit"
          class="fluent-btn rounded-xl px-3 py-2 text-xs font-medium no-underline text-center"
          @click="mobileMenuOpen = false"
        >
          提交进度
        </router-link>
        <router-link
          to="/account"
          class="fluent-btn rounded-xl px-3 py-2 text-xs font-medium no-underline text-center"
          @click="mobileMenuOpen = false"
        >
          {{ store.adminUser ? `账号 (@${store.adminUser.username})` : '登录 / 账号管理' }}
        </router-link>
        <router-link
          v-if="store.canAccessAdmin"
          to="/admin"
          class="fluent-btn rounded-xl px-3 py-2 text-xs font-medium no-underline text-center"
          @click="mobileMenuOpen = false"
        >
          后台维护
        </router-link>
      </div>

      <!-- Two-Level City -> Secondary Line Accordion -->
      <div class="space-y-2 pt-2 border-t border-[var(--m365-hairline)]">
        <div class="flex items-center justify-between">
          <div class="text-[11px] font-semibold uppercase tracking-wider text-[var(--m365-ink-muted)]">
            线路目录
          </div>
          <router-link
            to="/lines"
            class="text-xs font-medium text-[var(--fluent-accent)] no-underline hover:underline"
            @click="mobileMenuOpen = false"
          >
            全部线路 →
          </router-link>
        </div>
        <div
          v-for="city in store.cities"
          :key="`mob_c_${city.code}`"
          class="rounded-xl border border-[var(--m365-card-border)] bg-[var(--m365-surface)] overflow-hidden"
        >
          <button
            type="button"
            class="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left text-xs font-semibold bg-transparent border-0 text-[var(--m365-heading)] cursor-pointer"
            @click="expandedMobileCity = expandedMobileCity === city.code ? '' : city.code"
          >
            <span class="flex items-center gap-2">
              <img
                v-if="city.logoUrl"
                :src="city.logoUrl"
                :alt="city.name"
                class="w-4 h-4 rounded-full bg-white object-contain border border-black/10"
              />
              <span>{{ city.name }}</span>
              <span class="text-[var(--m365-ink-muted)] font-normal">({{ city.lines.length }} 条)</span>
            </span>
            <ChevronDown
              class="w-4 h-4 transition-transform"
              :class="expandedMobileCity === city.code ? 'rotate-180' : ''"
            />
          </button>

          <div
            v-if="expandedMobileCity === city.code"
            class="px-3 pb-3 pt-1 grid grid-cols-2 sm:grid-cols-3 gap-1.5 border-t border-[var(--m365-hairline)]"
          >
            <router-link
              v-for="l in city.lines"
              :key="`mob_l_${l.code}`"
              :to="`/map/${city.code}/${l.code}`"
              class="px-2.5 py-1.5 rounded-lg border border-[var(--m365-card-border)] text-xs no-underline text-[var(--m365-heading)] flex items-center gap-1.5 hover:bg-[var(--fluent-subtle-hover)]"
              @click="mobileMenuOpen = false"
            >
              <span class="w-2 h-2 rounded-full shrink-0" :style="{ backgroundColor: l.lineColor }" />
              <span class="truncate">{{ l.name }}</span>
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import type { ThemeMode } from '@subway/shared';
import { ChevronDown, Contrast, LogIn, Menu, Moon, Sun, UserCheck, X } from 'lucide-vue-next';
import { useAppStore } from '../../stores/app';
import CityLineCascadingMenu from './CityLineCascadingMenu.vue';

const route = useRoute();
const store = useAppStore();

const mobileMenuOpen = ref(false);
const expandedMobileCity = ref('');

const themeOptions: Array<{ value: ThemeMode; label: string; icon: typeof Sun }> = [
  { value: 'light', label: '浅色', icon: Sun },
  { value: 'dark', label: '深色', icon: Moon },
  { value: 'high-contrast', label: '高对比', icon: Contrast },
];

function navLinkClass(path: string): string {
  return route.path === path
    ? 'text-[var(--m365-heading)] font-semibold'
    : 'text-[var(--m365-ink-secondary)] hover:text-[var(--m365-heading)]';
}

watch(
  () => route.fullPath,
  () => {
    mobileMenuOpen.value = false;
  },
);

onMounted(() => {
  void store.fetchCities().catch(() => {});
  void store.fetchCurrentAdmin();
});
</script>
