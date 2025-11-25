<template>
  <div ref="svgContainer" class="svg-container">
    <div ref="tooltip" class="tooltip" style="opacity: 0;"></div>
    
    <!-- City Logo (Top Right) -->
    <div class="logo-container glass-panel" v-if="logoUrl">
      <img :src="logoUrl" alt="City Logo" class="logo-image" />
    </div>

    <!-- Zoom Controls (Bottom Right) -->
    <div class="zoom-controls glass-panel">
      <button @click="zoomOut" class="zoom-btn">-</button>
      <span class="zoom-level">{{ Math.round(currentZoom * 100) }}%</span>
      <button @click="zoomIn" class="zoom-btn">+</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import * as d3 from 'd3';
import { calculateLayout, initializeSVG, getTrackYAtStation } from './line-visualization/layout.js';
import { isLoopLine } from './line-visualization/utils.js';

// 子组件导入
import TunnelRenderer from './line-visualization/TunnelRenderer.vue';
import StationRenderer from './line-visualization/StationRenderer.vue';
import CrossoverRenderer from './line-visualization/CrossoverRenderer.vue';
import CenterTrackRenderer from './line-visualization/CenterTrackRenderer.vue';
import SidingRenderer from './line-visualization/SidingRenderer.vue';
import DepotRenderer from './line-visualization/DepotRenderer.vue';
import LoopIndicatorRenderer from './line-visualization/LoopIndicatorRenderer.vue';
import TailTrackRenderer from './line-visualization/TailTrackRenderer.vue';

const props = defineProps({
  data: {
    type: Object,
    required: true,
  },
  logoUrl: {
    type: String,
    default: '',
  },
});

// 响应式数据
const svgContainer = ref(null);
const tooltip = ref(null);
const currentZoom = ref(1);
const layoutConfig = ref({});
const stationPositions = ref({});
let svgInstance = null;
let zoomBehavior = null;

// 缩放控制
const zoomIn = () => {
  if (svgInstance && zoomBehavior) {
    svgInstance.transition().duration(300).call(zoomBehavior.scaleBy, 1.2);
  }
};

const zoomOut = () => {
  if (svgInstance && zoomBehavior) {
    svgInstance.transition().duration(300).call(zoomBehavior.scaleBy, 0.8);
  }
};

// 初始化和渲染
const initializeAndRender = () => {
  if (!props.data || !svgContainer.value) return;

  // 计算布局
  const { layoutConfig: config, stationPositions: positions } = calculateLayout(props.data);
  layoutConfig.value = config;
  stationPositions.value = positions;

  // 初始化 SVG
  const { svg, mainGroup, zoom } = initializeSVG(svgContainer.value, config, currentZoom);
  svgInstance = svg;
  zoomBehavior = zoom;

  // 渲染所有组件
  if (mainGroup) {
    renderComponents(mainGroup);
  }
};

const renderComponents = (mainGroup) => {
  // 清空现有内容
  mainGroup.selectAll('*').remove();

  // 创建渲染容器
  const containers = {
    tunnels: mainGroup.append('g').attr('class', 'tunnels-container'),
    loopIndicators: mainGroup.append('g').attr('class', 'loop-indicators-container'),
    tailTracks: mainGroup.append('g').attr('class', 'tails-container'),
    crossovers: mainGroup.append('g').attr('class', 'crossovers-container'),
    centerTracks: mainGroup.append('g').attr('class', 'center-tracks-container'),
    sidings: mainGroup.append('g').attr('class', 'sidings-container'),
    depots: mainGroup.append('g').attr('class', 'depots-container'),
    stations: mainGroup.append('g').attr('class', 'stations-container'),
  };

  // 创建子组件并挂载到对应容器
  // 注意：实际实现中需要使用动态组件创建和挂载逻辑
};

// 生命周期钩子
onMounted(initializeAndRender);
watch(() => props.data, initializeAndRender, { deep: true });
</script>

<style scoped>
.svg-container {
  width: 100%;
  height: 100%;
  overflow: hidden;
  position: relative;
  cursor: grab;
}

.svg-container:active {
  cursor: grabbing;
}

.tooltip {
  position: absolute;
  text-align: left;
  padding: 12px;
  font-family: 'Segoe UI Variable', 'Segoe UI', sans-serif;
  font-size: 12px;
  background: var(--fluent-surface);
  backdrop-filter: blur(20px) saturate(125%);
  -webkit-backdrop-filter: blur(20px) saturate(125%);
  border: 1px solid rgba(255, 255, 255, 0.5);
  box-shadow: var(--depth-shadow-hover);
  border-radius: var(--radius-sm);
  pointer-events: none;
  transition: opacity 0.2s var(--motion-spring);
  z-index: 1000;
  min-width: 120px;
}

.glass-panel {
  background: var(--fluent-surface);
  backdrop-filter: blur(20px) saturate(125%);
  -webkit-backdrop-filter: blur(20px) saturate(125%);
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

.logo-image {
  height: 48px;
  width: auto;
  display: block;
}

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

.zoom-btn:hover {
  background-color: rgba(0, 0, 0, 0.05);
}

.zoom-level {
  font-variant-numeric: tabular-nums;
  min-width: 40px;
  text-align: center;
  font-size: 0.9rem;
  color: var(--fluent-text-secondary);
}
</style>