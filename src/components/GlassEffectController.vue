<template>
  <div class="glass-effect-controller">
    <!-- 这个组件负责全局毛玻璃效果的控制和样式设置 -->
  </div>
</template>

<script setup>
import { onMounted } from 'vue';

// 检测是否为Chromium内核浏览器（Chrome, Edge, Opera等）
const isChromiumBased = () => {
  const userAgent = navigator.userAgent;
  return /Chrome/.test(userAgent) && /Google Inc/.test(navigator.vendor) || 
         /Edg/.test(userAgent);
};

// 检测是否支持backdrop-filter
const supportsBackdropFilter = () => {
  return CSS.supports('backdrop-filter', 'blur(10px)') || 
         CSS.supports('-webkit-backdrop-filter', 'blur(10px)');
};

// 获取适合当前浏览器的毛玻璃效果参数
const getGlassEffectParams = () => {
  if (isChromiumBased()) {
    // Chrome/Edge专用参数 - 进一步降低模糊强度以提高性能
    return {
      blur: '4px',
      saturation: '105%',
      background: 'rgba(255, 255, 255, 0.8)',
      // 添加额外的CSS属性以确保渲染
      transform: 'translateZ(0)',
      isolation: 'isolate',
      // 性能优化属性
      willChange: 'transform',
      contain: 'layout style paint'
    };
  } else {
    // Firefox/Safari等其他浏览器使用原始参数
    return {
      blur: '10px',
      saturation: '125%',
      background: 'rgba(255, 255, 255, 0.5)',
      transform: 'translateZ(0)',
      isolation: 'auto'
    };
  }
};

// 应用毛玻璃效果的CSS变量和样式
const applyGlassEffectStyles = () => {
  const params = getGlassEffectParams();
  const root = document.documentElement;
  
  // 设置毛玻璃效果参数
  root.style.setProperty('--glass-blur-amount', params.blur);
  root.style.setProperty('--glass-saturation', params.saturation);
  
  // 如果是Chromium浏览器，添加额外的CSS类
  if (isChromiumBased()) {
    document.body.classList.add('chromium-browser');
  } else {
    document.body.classList.remove('chromium-browser');
  }
  
  // 添加毛玻璃支持检测类
  if (supportsBackdropFilter()) {
    document.body.classList.add('supports-backdrop-filter');
  } else {
    document.body.classList.remove('supports-backdrop-filter');
    document.body.classList.add('no-backdrop-filter');
  }
};

// 动态创建和注入毛玻璃效果的CSS样式
const injectGlassEffectStyles = () => {
  const styleId = 'glass-effect-styles';
  
  // 如果已经存在样式，先移除
  let existingStyle = document.getElementById(styleId);
  if (existingStyle) {
    existingStyle.remove();
  }
  
  // 创建新的样式元素
  const style = document.createElement('style');
  style.id = styleId;
  style.textContent = `
    /* 毛玻璃效果基础样式 */
    .glass-panel {
      background: var(--fluent-surface);
      backdrop-filter: blur(var(--glass-blur-amount)) saturate(var(--glass-saturation));
      -webkit-backdrop-filter: blur(var(--glass-blur-amount)) saturate(var(--glass-saturation));
      border: 1px solid rgba(255, 255, 255, 0.5);
      box-shadow: var(--depth-shadow-rest);
      transition: box-shadow 0.3s var(--motion-spring), transform 0.3s var(--motion-spring);
    }

    .glass-panel:hover {
      box-shadow: var(--depth-shadow-hover);
      transform: translateY(-2px);
    }

    /* Tooltip毛玻璃效果 */
    .tooltip {
      background: var(--fluent-surface);
      backdrop-filter: blur(calc(var(--glass-blur-amount) * 0.6)) saturate(calc(var(--glass-saturation) * 0.88));
      -webkit-backdrop-filter: blur(calc(var(--glass-blur-amount) * 0.6)) saturate(calc(var(--glass-saturation) * 0.88));
      transform: translateZ(0);
      will-change: transform;
      border: 1px solid rgba(255, 255, 255, 0.5);
      box-shadow: var(--depth-shadow-hover);
      border-radius: var(--radius-sm);
      pointer-events: none;
      transition: opacity 0.2s var(--motion-spring);
      z-index: 1000;
    }

    /* Chromium浏览器专用优化 */
    .chromium-browser .glass-panel {
      background: var(--fluent-surface) !important;
      backdrop-filter: blur(4px) saturate(105%) !important;
      -webkit-backdrop-filter: blur(4px) saturate(105%) !important;
      isolation: isolate;
      transform: translateZ(0);
      will-change: transform;
      contain: layout style paint;
    }

    .chromium-browser .tooltip {
      background: var(--fluent-surface) !important;
      backdrop-filter: blur(3px) saturate(105%) !important;
      -webkit-backdrop-filter: blur(3px) saturate(105%) !important;
      isolation: isolate;
      transform: translateZ(0);
      contain: layout style paint;
    }

    /* Dark Mode下的毛玻璃效果 */
    [data-theme='dark'] .glass-panel {
      border: 1px solid rgba(255, 255, 255, 0.2);
    }

    [data-theme='dark'] .tooltip {
      border: 1px solid rgba(255, 255, 255, 0.2);
    }

    .chromium-browser[data-theme='dark'] .glass-panel {
      background: var(--fluent-surface) !important;
      border: 1px solid rgba(255, 255, 255, 0.1) !important;
    }

    .chromium-browser[data-theme='dark'] .tooltip {
      background: var(--fluent-surface) !important;
      border: 1px solid rgba(255, 255, 255, 0.1) !important;
    }

    /* 不支持backdrop-filter的降级方案 */
    .no-backdrop-filter .glass-panel {
      background: var(--fluent-surface) !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      border: 1px solid var(--fluent-border) !important;
    }

    .no-backdrop-filter .tooltip {
      background: var(--fluent-surface) !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
    }

    .no-backdrop-filter[data-theme='dark'] .glass-panel {
      background: rgba(32, 32, 32, 0.9) !important;
      border: 1px solid rgba(255, 255, 255, 0.1) !important;
    }

    .no-backdrop-filter[data-theme='dark'] .tooltip {
      background: rgba(32, 32, 32, 0.95) !important;
      border: 1px solid rgba(255, 255, 255, 0.1) !important;
    }
  `;
  
  document.head.appendChild(style);
};

// 监听主题变化，重新应用样式
const watchThemeChanges = () => {
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (mutation.type === 'attributes' && mutation.attributeName === 'data-theme') {
        // 主题变化时可以执行额外的逻辑
        console.log('Theme changed, glass effect will be applied automatically');
      }
    });
  });
  
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme']
  });
};

onMounted(() => {
  applyGlassEffectStyles();
  injectGlassEffectStyles();
  watchThemeChanges();
});

// 导出方法供其他组件使用
defineExpose({
  applyGlassEffectStyles,
  getGlassEffectParams,
  isChromiumBased,
  supportsBackdropFilter
});
</script>

<style scoped>
.glass-effect-controller {
  display: none;
}
</style>