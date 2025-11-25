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
import { ref, onMounted, watch } from 'vue';
import * as d3 from 'd3';
import { calculateLayout, initializeSVG } from './line-visualization/layout.js';
import { RendererManager } from './line-visualization/RendererManager.js';

const props = defineProps({
  data: { type: Object, required: true },
  logoUrl: { type: String, default: '' },
});

const svgContainer = ref(null);
const tooltip = ref(null);
const currentZoom = ref(1);
let svgInstance = null;
let zoomBehavior = null;
let rendererManager = null;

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

const renderVisualization = () => {
  if (!props.data || !svgContainer.value) return;
  
  const { layoutConfig, stationPositions } = calculateLayout(props.data);
  const { svg, zoom } = initializeSVG(svgContainer.value, layoutConfig, currentZoom);
  
  svgInstance = svg;
  zoomBehavior = zoom;
  
  // 清空并重新渲染
  const mainGroup = svg.select('g');
  mainGroup.selectAll('*').remove();
  
  // 创建渲染器管理器并渲染所有组件
  rendererManager = new RendererManager(mainGroup, props.data, layoutConfig, stationPositions, tooltip);
  rendererManager.renderAll();
};

onMounted(renderVisualization);
watch(() => props.data, renderVisualization, { deep: true });
</script>

<style scoped>
.svg-container { width: 100%; height: 100%; overflow: hidden; position: relative; cursor: grab; }
.svg-container:active { cursor: grabbing; }
.tooltip { position: absolute; text-align: left; padding: 12px; font-family: 'Segoe UI Variable', 'Segoe UI', sans-serif; font-size: 12px; background: var(--fluent-surface); backdrop-filter: blur(20px) saturate(125%); -webkit-backdrop-filter: blur(20px) saturate(125%); border: 1px solid rgba(255, 255, 255, 0.5); box-shadow: var(--depth-shadow-hover); border-radius: var(--radius-sm); pointer-events: none; transition: opacity 0.2s var(--motion-spring); z-index: 1000; min-width: 120px; }
.glass-panel { background: var(--fluent-surface); backdrop-filter: blur(20px) saturate(125%); -webkit-backdrop-filter: blur(20px) saturate(125%); border: 1px solid rgba(255, 255, 255, 0.5); box-shadow: var(--depth-shadow-rest); }
.logo-container { position: absolute; top: 20px; right: 20px; padding: 8px 16px; border-radius: var(--radius-lg); pointer-events: none; z-index: 10; background: #ffffff !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important; border: 1px solid rgba(0, 0, 0, 0.1) !important; }
.logo-image { height: 48px; width: auto; display: block; }
.zoom-controls { position: absolute; bottom: 20px; right: 20px; display: flex; align-items: center; padding: 4px; border-radius: var(--radius-lg); gap: 8px; z-index: 10; }
.zoom-btn { background: transparent; border: none; color: var(--fluent-text-primary); width: 32px; height: 32px; border-radius: var(--radius-sm); cursor: pointer; font-size: 1.2rem; display: flex; align-items: center; justify-content: center; transition: background-color 0.2s; }
.zoom-btn:hover { background-color: rgba(0, 0, 0, 0.05); }
.zoom-level { font-variant-numeric: tabular-nums; min-width: 40px; text-align: center; font-size: 0.9rem; color: var(--fluent-text-secondary); }
</style>