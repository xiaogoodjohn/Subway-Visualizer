<template>
  <div class="landing-container">
    <div class="content glass-panel">
      <h1 class="fade-in-up" style="animation-delay: 0.1s">地铁施工进度可视化</h1>
      <p class="fade-in-up" style="animation-delay: 0.2s">一个全平台兼容的、数据驱动的、具有专业用户界面的地铁施工进度可视化网站。</p>
      <button
        class="fluent-button fade-in-up"
        style="animation-delay: 0.3s"
        @click="enterMainPage"
        @mousemove="handleButtonMove"
        @mouseleave="handleButtonLeave"
        ref="btnRef"
      >
        <span class="btn-content">进入</span>
        <div class="reveal-light"></div>
        <div class="reveal-border"></div>
      </button>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { ref, onMounted } from 'vue';

const router = useRouter();
const btnRef = ref(null);

// 恢复主题设置
const restoreTheme = () => {
  const savedTheme = localStorage.getItem('subway-theme');
  if (savedTheme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
};

onMounted(() => {
  restoreTheme();
});

const enterMainPage = () => {
  router.push('/main');
};

const handleButtonMove = (e) => {
  const btn = btnRef.value;
  if (!btn) return;
  const rect = btn.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  btn.style.setProperty('--x', `${x}px`);
  btn.style.setProperty('--y', `${y}px`);
};

const handleButtonLeave = () => {
  // Optional cleanup
};
</script>

<style scoped>
.landing-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background-color: var(--fluent-bg);
  background-image:
    radial-gradient(circle at 20% 20%, rgba(0, 120, 212, 0.1), transparent 40%),
    radial-gradient(circle at 80% 80%, rgba(100, 100, 255, 0.1), transparent 40%);
}

[data-theme='dark'] .landing-container {
  background-image:
    radial-gradient(circle at 20% 20%, rgba(96, 205, 255, 0.1), transparent 40%),
    radial-gradient(circle at 80% 80%, rgba(122, 206, 255, 0.1), transparent 40%);
}

.content {
  text-align: center;
  padding: 3rem;
  border-radius: var(--radius-lg);
  max-width: 600px;
  width: 90%;
  margin: 0 auto;
}

@media (max-width: 600px) {
  .content {
    padding: 1.5rem;
    width: 92%;
  }
  
  h1 {
    font-size: 1.5rem;
  }
}

/* 毛玻璃效果样式已移至 GlassEffectController.vue */

.glass-panel:hover {
  box-shadow: var(--depth-shadow-hover);
  transform: translateY(-2px);
}

.fluent-button {
  position: relative;
  background: transparent;
  border: none;
  padding: 0;
  cursor: pointer;
  font-size: 1rem;
  margin-top: 2rem;
  border-radius: var(--radius-sm);
  /* Initial mouse position */
  --x: -100px;
  --y: -100px;
}

.btn-content {
  display: block;
  position: relative;
  z-index: 2;
  padding: 10px 32px;
  background-color: var(--fluent-accent);
  color: white;
  border-radius: var(--radius-sm);
  transition: transform 0.1s var(--motion-spring), background-color 0.2s;
}

/* Reveal Light (Overlay) */
.reveal-light {
  position: absolute;
  top: 0; left: 0; width: 100%; height: 100%;
  border-radius: var(--radius-sm);
  z-index: 3;
  pointer-events: none;
  background: radial-gradient(
    100px circle at var(--x) var(--y),
    rgba(255, 255, 255, 0.3),
    transparent 100%
  );
  opacity: 0;
  transition: opacity 0.2s;
}

.fluent-button:hover .reveal-light {
  opacity: 1;
}

/* Reveal Border (Background) */
.fluent-button {
  background-color: rgba(0, 0, 0, 0.1); /* Border container color */
  padding: 1px; /* Width of the border */
}

.reveal-border {
  position: absolute;
  top: 0; left: 0; width: 100%; height: 100%;
  border-radius: var(--radius-sm);
  z-index: 1;
  background: radial-gradient(
    120px circle at var(--x) var(--y),
    rgba(255, 255, 255, 0.8),
    transparent 100%
  );
  opacity: 0.5;
}

.fluent-button:hover .btn-content {
  background-color: var(--fluent-accent-hover);
}

.fluent-button:active .btn-content {
  transform: scale(0.96);
}

/* Animations */
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.fade-in-up {
  opacity: 0;
  animation: fadeInUp 0.6s var(--motion-spring) forwards;
}
</style>