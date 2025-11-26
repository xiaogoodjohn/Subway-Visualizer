<template>
  <router-view />
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue';

const updateMousePosition = (e) => {
  // We'll set these variables on the body so they are globally available
  document.body.style.setProperty('--mouse-x', `${e.clientX}px`);
  document.body.style.setProperty('--mouse-y', `${e.clientY}px`);
};

onMounted(() => {
  window.addEventListener('mousemove', updateMousePosition);
});

onUnmounted(() => {
  window.removeEventListener('mousemove', updateMousePosition);
});
</script>

<style>
:root {
  /* Colors */
  --fluent-bg: #f3f3f3;
  --fluent-surface: rgba(255, 255, 255, 0.5); /* Acrylic base - adjusted for glass effect */
  --fluent-surface-hover: rgba(255, 255, 255, 0.7);
  --fluent-border: rgba(0, 0, 0, 0.06);
  --fluent-text-primary: #202020;
  --fluent-text-secondary: #606060;
  --fluent-accent: #0078d4;
  --fluent-accent-hover: #006cc1;

  /* Motion - Spring Physics */
  --motion-spring: cubic-bezier(0.1, 0.9, 0.2, 1.0);
  --motion-duration: 400ms;

  /* Depth & Elevation */
  --depth-shadow-rest: 0 2px 8px rgba(0, 0, 0, 0.04);
  --depth-shadow-hover: 0 8px 24px rgba(0, 0, 0, 0.12);

  /* Dimensions */
  --radius-sm: 4px;
  --radius-lg: 8px;

  /* Spacing */
  --spacing-xs: 0.5rem;
  --spacing-sm: 1rem;
  --spacing-md: 2rem;
  --spacing-lg: 4rem;

  /* Input Controls */
  --fluent-input-bg: rgba(255, 255, 255, 0.8);
  --fluent-input-bg-hover: rgba(255, 255, 255, 0.95);
  --fluent-input-bg-focus: #ffffff;

  /* Dynamic Mouse Position for Reveal Effects */
  --mouse-x: 0px;
  --mouse-y: 0px;
  
  /* 毛玻璃效果变量 */
  --glass-blur-amount: 10px;
  --glass-saturation: 125%;
}

:root[data-theme='dark'] {
  --fluent-bg: #202020;
  --fluent-surface: rgba(32, 32, 32, 0.75);
  --fluent-surface-hover: rgba(45, 45, 45, 0.8);
  --fluent-border: rgba(255, 255, 255, 0.08);
  --fluent-text-primary: #f5f5f5;
  --fluent-text-secondary: #d0d0d0;
  --fluent-accent: #60cdff; /* Lighter blue for better contrast in dark mode */
  --fluent-accent-hover: #7aceff;
  
  /* Stronger shadows for dark mode depth perception */
  --depth-shadow-rest: 0 2px 8px rgba(0, 0, 0, 0.5);
  --depth-shadow-hover: 0 8px 24px rgba(0, 0, 0, 0.7);

  /* Input Controls Dark Mode */
  --fluent-input-bg: rgba(255, 255, 255, 0.08);
  --fluent-input-bg-hover: rgba(255, 255, 255, 0.12);
  --fluent-input-bg-focus: #2d2d2d;
}

:root[data-theme='dark'] body {
  background-color: var(--fluent-bg);
  background-image:
    radial-gradient(circle at 15% 50%, rgba(0, 0, 0, 0.4), transparent 25%),
    radial-gradient(circle at 85% 30%, rgba(0, 60, 100, 0.2), transparent 25%);
}

html {
  font-size: clamp(13px, 0.8vw + 0.6rem, 16px);
}

body {
  margin: 0;
  font-family: 'Segoe UI Variable', 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif;
  background-color: var(--fluent-bg);
  background-image:
    radial-gradient(circle at 15% 50%, rgba(247, 237, 226, 0.5), transparent 25%),
    radial-gradient(circle at 85% 30%, rgba(218, 226, 243, 0.5), transparent 25%);
  color: var(--fluent-text-primary);
  -webkit-font-smoothing: antialiased;
  min-height: 100vh;
  overflow-x: hidden;
}

/* Global Reveal Effect Utilities */
.reveal-container {
  /* Used for specific implementations if needed */
}

/* Noise texture overlay for physical feel */
body::after {
  content: "";
  position: fixed;
  top: 0; left: 0; width: 100%; height: 100%;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.03'/%3E%3C/svg%3E");
  pointer-events: none;
  z-index: 9999;
  opacity: 0.4;
}

/* Common Transition */
* {
  transition: background-color 0.2s var(--motion-spring),
              transform 0.2s var(--motion-spring),
              box-shadow 0.2s var(--motion-spring),
              opacity 0.2s linear;
}
</style>

<style>
/* Chromium浏览器专用样式 - 进一步优化性能 */
.chromium-browser .glass-panel {
  /* 使用更保守的参数确保渲染 */
  background: rgba(255, 255, 255, 0.8) !important;
  backdrop-filter: blur(4px) saturate(105%) !important;
  -webkit-backdrop-filter: blur(4px) saturate(105%) !important;
  /* 强制创建新的合成层 */
  isolation: isolate;
  /* 确保GPU加速 */
  transform: translateZ(0);
  will-change: transform;
  /* 减少重绘区域 */
  contain: layout style paint;
}

.chromium-browser .tooltip {
  background: rgba(255, 255, 255, 0.85) !important;
  backdrop-filter: blur(3px) saturate(105%) !important;
  -webkit-backdrop-filter: blur(3px) saturate(105%) !important;
  isolation: isolate;
  transform: translateZ(0);
  /* 减少重绘区域 */
  contain: layout style paint;
}

/* 极端情况下的降级方案 */
@supports not (backdrop-filter: blur(10px)) {
  .glass-panel {
    /* 完全不使用毛玻璃效果，改用半透明背景 */
    background: rgba(255, 255, 255, 0.9) !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
    border: 1px solid rgba(0, 0, 0, 0.1) !important;
  }
  
  .tooltip {
    background: rgba(255, 255, 255, 0.95) !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
  }
}
</style>