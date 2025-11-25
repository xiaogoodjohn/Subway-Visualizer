# 简化版 LineVisualization.vue 结构示例

## 主要结构

```vue
<template>
  <div ref="svgContainer" class="svg-container">
    <div ref="tooltip" class="tooltip" style="opacity: 0;"></div>
    
    <!-- 城市 Logo -->
    <div class="logo-container glass-panel" v-if="logoUrl">
      <img :src="logoUrl" alt="City Logo" class="logo-image" />
    </div>

    <!-- 缩放控件 -->
    <div class="zoom-controls glass-panel">
      <button @click="zoomOut" class="zoom-btn">-</button>
      <span class="zoom-level">{{ Math.round(currentZoom * 100) }}%</span>
      <button @click="zoomIn" class="zoom-btn">+</button>
    </div>
    
    <!-- 渲染组件 -->
    <TunnelRenderer 
      :tunnels="data.tunnels" 
      :station-positions="stationPositions"
      :get-track-y-at-station="getTrackYAtStation"
      :tooltip="tooltip"
    />
    
    <StationRenderer 
      :stations="data.stations.filter(s => !s.hide)" 
      :station-positions="stationPositions"
      :tooltip="tooltip"
    />
    
    <CrossoverRenderer 
      :crossovers="data.crossovers" 
      :station-positions="stationPositions"
      :track-spacing="layoutConfig.trackSpacing"
      :tooltip="tooltip"
    />
    
    <CenterTrackRenderer 
      :center-tracks="data.centerTracks" 
      :station-positions="stationPositions"
      :track-spacing="layoutConfig.trackSpacing"
    />
    
    <SidingRenderer 
      :sidings="data.sidings" 
      :station-positions="stationPositions"
      :track-spacing="layoutConfig.trackSpacing"
    />
    
    <DepotRenderer 
      :depots="data.depots" 
      :station-positions="stationPositions"
      :track-spacing="layoutConfig.trackSpacing"
      :tooltip="tooltip"
    />
    
    <LoopIndicatorRenderer 
      v-if="isLoopLine(data)"
      :data="data" 
      :station-positions="stationPositions"
      :get-track-y-at-station="getTrackYAtStation"
      :track-spacing="layoutConfig.trackSpacing"
    />
    
    <TailTrackRenderer 
      :crossovers="data.crossovers" 
      :station-positions="stationPositions"
      :track-spacing="layoutConfig.trackSpacing"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import * as d3 from 'd3';
import { isLoopLine } from './utils.js';

// 子组件导入
import TunnelRenderer from './TunnelRenderer.vue';
import StationRenderer from './StationRenderer.vue';
import CrossoverRenderer from './CrossoverRenderer.vue';
import CenterTrackRenderer from './CenterTrackRenderer.vue';
import SidingRenderer from './SidingRenderer.vue';
import DepotRenderer from './DepotRenderer.vue';
import LoopIndicatorRenderer from './LoopIndicatorRenderer.vue';
import TailTrackRenderer from './TailTrackRenderer.vue';

// Props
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

// 计算属性和方法
const getTrackYAtStation = (stationId, direction, type) => {
  const baseY = stationPositions.value[stationId]?.y || 0;
  if (type === 'single') return baseY;
  return direction === 'up' ? baseY - layoutConfig.value.trackSpacing : baseY + layoutConfig.value.trackSpacing;
};

const calculateLayout = () => {
  // 布局计算逻辑
};

const initializeSVG = () => {
  // SVG 初始化逻辑
};

const zoomIn = () => {
  // 放大逻辑
};

const zoomOut = () => {
  // 缩小逻辑
};

const drawVisualization = () => {
  calculateLayout();
  initializeSVG();
};

// 生命周期钩子
onMounted(drawVisualization);
watch(() => props.data, drawVisualization, { deep: true });
</script>

<style scoped>
/* 样式定义 */
</style>
```

## 关键优化点

1. **将渲染逻辑完全委托给子组件**：
   - 每个渲染器组件负责特定类型的元素渲染
   - 主组件只负责协调和传递数据

2. **简化主组件逻辑**：
   - 移除了所有具体的 D3.js 渲染代码
   - 只保留布局计算和 SVG 控制逻辑

3. **清晰的组件接口**：
   - 每个子组件通过 props 接收所需数据
   - 统一的事件处理和交互管理

4. **更好的可维护性**：
   - 逻辑分离使代码更易于理解和维护
   - 每个组件职责单一，便于测试和修改

## 预期效果

通过这种重构，主组件 `LineVisualization.vue` 的代码行数将大幅减少到100行以内，同时保持所有功能的完整性。各个子组件可以独立开发和测试，提高了代码的可维护性和可扩展性。