<template>
  <div class="space-y-1.5">
    <label :for="inputId" class="block text-xs font-medium text-[var(--m365-ink-secondary)]">
      验证码
    </label>
    <div class="flex items-stretch gap-2">
      <input
        :id="inputId"
        name="captchaCode"
        :value="modelValue"
        :disabled="disabled"
        maxlength="6"
        autocomplete="off"
        spellcheck="false"
        required
        placeholder="请输入验证码"
        class="flex-1 min-w-0 fluent-input rounded-xl px-3.5 py-2.5 text-sm font-mono tracking-[0.18em] uppercase"
        @input="onInput"
      />

      <button
        type="button"
        :disabled="disabled || loading"
        class="w-[132px] h-[44px] shrink-0 rounded-xl overflow-hidden border border-[var(--m365-card-border)] hover:border-[var(--m365-card-border-hover)] bg-[#f3f6fa] cursor-pointer p-0 flex items-center justify-center disabled:opacity-60"
        title="点击刷新验证码"
        aria-label="刷新图形验证码"
        @click="refresh(true)"
      >
        <img
          v-if="imageDataUrl"
          :src="imageDataUrl"
          alt="图形验证码"
          class="w-full h-full object-cover select-none block"
          draggable="false"
        />
        <span v-else class="text-[11px] text-[#424b5a] px-2 text-center leading-tight">
          {{ loading ? '加载中...' : loadError || '点击重试' }}
        </span>
      </button>

      <button
        type="button"
        :disabled="disabled || loading"
        class="fluent-btn rounded-xl px-2.5 shrink-0 cursor-pointer flex items-center justify-center disabled:opacity-60"
        title="换一张"
        aria-label="刷新验证码"
        @click="refresh(true)"
      >
        <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': loading }" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { RefreshCw } from 'lucide-vue-next';

const props = withDefaults(
  defineProps<{
    modelValue: string;
    inputId?: string;
    endpoint?: string;
    disabled?: boolean;
  }>(),
  {
    inputId: 'login-captcha',
    endpoint: '/api/admin/captcha',
    disabled: false,
  },
);

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'update:captchaId', value: string): void;
}>();

const imageDataUrl = ref('');
const loading = ref(false);
const loadError = ref<string | null>(null);

function onInput(event: Event) {
  const target = event.target as HTMLInputElement;
  emit('update:modelValue', target.value);
}

async function refresh(clearInput = true) {
  if (clearInput) {
    emit('update:modelValue', '');
  }
  loading.value = true;
  loadError.value = null;
  try {
    const res = await fetch(props.endpoint, { cache: 'no-store' });
    const body = await res.json().catch(() => ({}));
    if (!res.ok || !body.captchaId || !body.imageDataUrl) {
      imageDataUrl.value = '';
      emit('update:captchaId', '');
      loadError.value = body.error || '加载失败';
      return;
    }
    imageDataUrl.value = body.imageDataUrl as string;
    emit('update:captchaId', body.captchaId as string);
  } catch {
    imageDataUrl.value = '';
    emit('update:captchaId', '');
    loadError.value = '网络错误';
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  void refresh(false);
});

defineExpose({ refresh });
</script>
