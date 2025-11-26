<template>
  <div ref="svgContainer" class="svg-container">
    <div ref="tooltip" class="tooltip" style="opacity: 0;"></div>
    <div class="logo-container glass-panel" v-if="logoUrl">
      <img :src="logoUrl" alt="City Logo" class="logo-image" />
    </div>
    <div class="zoom-controls glass-panel">
      <button @click="zoomOut" class="zoom-btn">-</button>
      <span class="zoom-level">{{ Math.round(currentZoom * 100) }}%</span>
      <button @click="zoomIn" class="zoom-btn">+</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, shallowRef, onBeforeUnmount } from 'vue';
import * as d3 from 'd3';
import { calculateLayout, initializeSVG } from './line-visualization/layout.js';
import { RendererManager } from './line-visualization/RendererManager.js';
import { isChromiumBased, getGlassEffectParams } from './line-visualization/utils.js';
import { startPerformanceMonitoring, stopPerformanceMonitoring, recordInteractionPerformance } from './line-visualization/PerformanceMonitor.js';

const props = defineProps({
  data: { type: Object, required: true },
  logoUrl: { type: String, default: '' },
  cityCode: { type: String, default: '' },
  lineCode: { type: String, default: '' },
});

const svgContainer = ref(null);
const tooltip = ref(null);
const currentZoom = ref(1);
const layoutConfig = shallowRef(null);
const stationPositions = shallowRef(null);
let svgInstance = null;
let zoomBehavior = null;
let rendererManager = null;
let viewStateRestored = false;

// 生成唯一的存储键值，基于城市和线路
const getViewStateKey = () => {
  // 使用城市和线路信息生成唯一键值
  if (props.cityCode && props.lineCode) {
    return `subway_visualization_view_state_${props.cityCode}_${props.lineCode}`;
  }
  return 'subway_visualization_view_state';
};

// 保存当前视图状态
const saveViewState = () => {
  if (svgInstance) {
    const transform = d3.zoomTransform(svgInstance.node());
    const viewState = {
      x: transform.x,
      y: transform.y,
      k: transform.k,
      timestamp: Date.now()
    };
    
    try {
      sessionStorage.setItem(getViewStateKey(), JSON.stringify(viewState));
    } catch (e) {
      console.warn('Failed to save view state to sessionStorage:', e);
    }
  }
};

// 恢复视图状态
const restoreViewState = () => {
  if (!svgInstance || !zoomBehavior || viewStateRestored) return;
  
  try {
    const savedState = sessionStorage.getItem(getViewStateKey());
    if (savedState) {
      const viewState = JSON.parse(savedState);
      
      // 检查状态是否过期（可选，比如超过1小时就不再恢复）
      const oneHour = 60 * 60 * 1000;
      if (Date.now() - viewState.timestamp < oneHour) {
        const transform = d3.zoomIdentity.translate(viewState.x, viewState.y).scale(viewState.k);
        svgInstance.call(zoomBehavior.transform, transform);
        currentZoom.value = viewState.k;
        viewStateRestored = true;
      } else {
        // 状态过期，清除存储
        sessionStorage.removeItem(getViewStateKey());
      }
    }
  } catch (e) {
    console.warn('Failed to restore view state from localStorage:', e);
  }
};

// 添加缩放事件监听器来保存状态
const setupZoomEventListeners = () => {
  if (svgInstance && zoomBehavior) {
    // 在缩放结束时保存状态
    svgInstance.on('zoom.end', () => {
      saveViewState();
    });
    
    // 在拖拽结束时保存状态
    svgInstance.on('end.zoom', () => {
      saveViewState();
    });
  }
};

const zoomIn = () => {
  const startTime = performance.now();
  if (svgInstance && zoomBehavior) {
    svgInstance.transition().duration(300).call(zoomBehavior.scaleBy, 1.2);
  }
  recordInteractionPerformance('zoom-in', startTime);
};

const zoomOut = () => {
  const startTime = performance.now();
  if (svgInstance && zoomBehavior) {
    svgInstance.transition().duration(300).call(zoomBehavior.scaleBy, 0.8);
  }
  recordInteractionPerformance('zoom-out', startTime);
};

const renderVisualization = () => {
  const renderStartTime = performance.now();
  console.time('render-visualization');
  
  if (!props.data || !svgContainer.value) return;
  
  const { layoutConfig: calculatedLayout, stationPositions: calculatedPositions } = calculateLayout(props.data);
  const { svg, zoom } = initializeSVG(svgContainer.value, calculatedLayout, currentZoom, props.cityCode, props.lineCode);
  
  svgInstance = svg;
  zoomBehavior = zoom;
  
  // 清空并重新渲染
  const mainGroup = svg.select('g');
  mainGroup.selectAll('*').remove();
  
  // 创建渲染器管理器并渲染所有组件
  rendererManager = new RendererManager(mainGroup, props.data, calculatedLayout, calculatedPositions, tooltip);
  rendererManager.renderAll();
  
  // 恢复视图状态（如果有的话）
  // 增加延迟确保DOM完全渲染
  setTimeout(restoreViewState, 300);
  
  // 保存布局配置和车站位置供其他组件使用
  layoutConfig.value = calculatedLayout;
  stationPositions.value = calculatedPositions;
  
  // 设置缩放事件监听器
  setupZoomEventListeners();
  
  console.timeEnd('render-visualization');
  recordInteractionPerformance('render-visualization', renderStartTime);
};

// 在页面卸载前也保存状态（防止刷新丢失）
const handleBeforeUnload = () => {
  saveViewState();
};

// 在组件卸载前保存视图状态并移除事件监听器
onBeforeUnmount(() => {
  saveViewState();
  window.removeEventListener('beforeunload', handleBeforeUnload);
  
  // 停止性能监控
  stopPerformanceMonitoring();
  
  // 在控制台输出性能报告
  if (window.performanceMonitor) {
    window.performanceMonitor.logPerformanceReport();
  }
});

onMounted(() => {
  window.addEventListener('beforeunload', handleBeforeUnload);
  
  // 启动性能监控
  startPerformanceMonitoring();
  
  // 检测浏览器类型并应用相应的CSS变量
  const applyBrowserSpecificStyles = () => {
    const params = getGlassEffectParams();
    const root = document.documentElement;
    
    // 设置毛玻璃效果参数
    root.style.setProperty('--glass-blur-amount', params.blur);
    root.style.setProperty('--glass-saturation', params.saturation);
    
    // 如果是Chromium浏览器，添加额外的CSS类
    if (isChromiumBased()) {
      document.body.classList.add('chromium-browser');
    }
  };
  
  applyBrowserSpecificStyles();
});

onMounted(renderVisualization);
watch(() => props.data, renderVisualization, { deep: true });
</script>

<style scoped>
.svg-container { width: 100%; height: 100%; overflow: hidden; position: relative; cursor: grab; z-index: 0; }
.svg-container:active { cursor: grabbing; }

/* 优化后的毛玻璃效果样式 - 减少在Chrome中的性能影响 */
.tooltip {
  position: absolute;
  text-align: left;
  padding: 12px;
  font-family: 'Segoe UI Variable', 'Segoe UI', sans-serif;
  font-size: 12px;
  background: var(--fluent-surface);
  /* 在Chrome中使用更轻量的毛玻璃效果 */
  backdrop-filter: blur(6px) saturate(110%);
  -webkit-backdrop-filter: blur(6px) saturate(110%);
  /* Chrome/Edge 渲染优化: 强制 GPU 加速并减少重绘 */
  transform: translateZ(0);
  will-change: transform;
  border: 1px solid rgba(255, 255, 255, 0.5);
  box-shadow: var(--depth-shadow-hover);
  border-radius: var(--radius-sm);
  pointer-events: none;
  transition: opacity 0.2s var(--motion-spring);
  z-index: 1000;
  min-width: 120px;
}

/* 优化后的玻璃面板样式 - 减少在Chrome中的性能影响 */
.glass-panel {
  background: var(--fluent-surface);
  /* 在Chrome中使用更轻量的毛玻璃效果 */
  backdrop-filter: blur(8px) saturate(110%);
  -webkit-backdrop-filter: blur(8px) saturate(110%);
  /* Chrome/Edge 渲染优化: 强制 GPU 加速并减少重绘 */
  transform: translateZ(0);
  will-change: transform;
  border: 1px solid rgba(255, 255, 255, 0.5);
  box-shadow: var(--depth-shadow-rest);
}

.logo-container {
  position: absolute;
  top: 20px;
  right: 20px;
  padding: 8px 16px;
  border-radius: var(--radius-lg);
  pointer-events: none;
  z-index: 10;
  background: #ffffff !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  border: 1px solid rgba(0, 0, 0, 0.1) !important;
}

.logo-image { height: 48px; width: auto; display: block; }

.zoom-controls {
  position: absolute;
  bottom: 20px;
  right: 20px;
  display: flex;
  align-items: center;
  padding: 4px;
  border-radius: var(--radius-lg);
  gap: 8px;
  z-index: 10;
}

.zoom-btn {
  background: transparent;
  border: none;
  color: var(--fluent-text-primary);
  width: 32px;
  height: 32px;
  border-radius: var(--radius-sm);
  cursor: pointer;
  font-size: 1.2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s;
}

.zoom-btn:hover { background-color: rgba(0, 0, 0, 0.05); }

.zoom-level {
  font-variant-numeric: tabular-nums;
  min-width: 40px;
  text-align: center;
  font-size: 0.9rem;
  color: var(--fluent-text-secondary);
}
</style>