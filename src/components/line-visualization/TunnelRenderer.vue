<template>
  <g ref="tunnelContainer" class="tunnels-container"></g>
</template>

<script setup>
import { ref, onMounted, watch, onBeforeUnmount } from 'vue';
import * as d3 from 'd3';
import { getTrackYAtStation } from './layout.js';
import { elementPool } from './ElementPool.js';
import { InteractionService } from './services/InteractionService.js';
import { TooltipService } from './services/TooltipService.js';
import { StatusColorService } from './services/StatusColorService.js';

const props = defineProps({
  tunnels: {
    type: Array,
    default: () => []
  },
  stationPositions: {
    type: Object,
    required: true
  },
  layoutConfig: {
    type: Object,
    required: true
  },
  tooltip: {
    type: Object,
    required: true
  },
  allStations: {
    type: Array,
    default: () => []
  }
});

const tunnelContainer = ref(null);
let createdElements = [];
let container = null;

const renderTunnels = () => {
  if (!tunnelContainer.value || !props.tunnels) return;
  
  container = d3.select(tunnelContainer.value);
  container.selectAll('*').remove();
  
  // 清理之前创建的元素
  cleanup();
  
  const tunnelGroup = container.selectAll('g')
    .data(props.tunnels)
    .enter()
    .append('g')
    .attr('class', 'tunnel-group interactive-element');
    
  tunnelGroup.each((d, i, nodes) => {
    const el = d3.select(nodes[i]);
    const sPos = props.stationPositions[d.source];
    const tPos = props.stationPositions[d.target];
    
    if (!sPos || !tPos) return;
    
    const y1 = getTrackYAtStation(d.source, d.direction, d.type, props.stationPositions, props.layoutConfig.trackSpacing);
    const y2 = getTrackYAtStation(d.target, d.direction, d.type, props.stationPositions, props.layoutConfig.trackSpacing);
    
    // 背景轨道
    const bgLine = elementPool.acquire('line', el);
    bgLine
      .attr('x1', sPos.x).attr('y1', y1)
      .attr('x2', tPos.x).attr('y2', y2)
      .attr('stroke', '#e0e0e0')
      .attr('stroke-width', 4);
    createdElements.push(bgLine);

    // 主轨道
    const mainLine = elementPool.acquire('line', el);
    mainLine
      .attr('class', 'main-track')
      .attr('x1', sPos.x).attr('y1', y1)
      .attr('x2', tPos.x).attr('y2', y2)
      .attr('stroke', StatusColorService.getStatusColor(d.status))
      .attr('stroke-width', d.type === 'single' ? 8 : 4)
      .attr('stroke-dasharray', StatusColorService.getTrackStyle(d.status));
    createdElements.push(mainLine);
  });
  
  // 设置交互事件
  setupInteractions();
};

const setupInteractions = () => {
  if (!container) return;
  
  // 使用交互服务设置事件委托
  InteractionService.setupEventDelegation(container, props.tooltip, { stations: props.allStations }, {
    elementType: 'tunnel',
    highlightCallback: (element, data) => {
      element.select('.main-track').attr('stroke-width', data.type === 'single' ? 10 : 6);
    },
    unhighlightCallback: (element, data) => {
      element.select('.main-track').attr('stroke-width', data.type === 'single' ? 8 : 4);
    }
  });
};

const cleanup = () => {
  if (createdElements.length > 0) {
    elementPool.releaseAll(createdElements, 'line');
    createdElements = [];
  }
};

onMounted(renderTunnels);
watch(() => props.tunnels, renderTunnels, { deep: true });
watch(() => props.stationPositions, renderTunnels, { deep: true });
onBeforeUnmount(cleanup);

// 暴露方法给父组件
defineExpose({
  render: renderTunnels,
  cleanup
});
</script>

<style scoped>
/* 隧道渲染器的样式 */
</style>