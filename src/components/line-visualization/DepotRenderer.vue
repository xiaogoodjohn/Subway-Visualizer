<template>
  <g ref="depotContainer" class="depots-container"></g>
</template>

<script setup>
import { ref, onMounted, watch, onBeforeUnmount } from 'vue';
import * as d3 from 'd3';
import { elementPool } from './ElementPool.js';
import { InteractionService } from './services/InteractionService.js';
import { TooltipService } from './services/TooltipService.js';

const props = defineProps({
  depots: {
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

const depotContainer = ref(null);
let createdElements = [];
let container = null;

const renderDepots = () => {
  if (!depotContainer.value || !props.depots) return;
  
  container = d3.select(depotContainer.value);
  container.selectAll('*').remove();
  
  // 清理之前创建的元素
  cleanup();
  
  props.depots.forEach(d => {
    const sPos = props.stationPositions[d.connectionTargetId];
    if (!sPos) return;
    
    // 按照备份文件：Create a group for this specific depot, translated to the station position
    const singleDepotGroup = container.append('g')
      .attr('class', 'depot-group interactive-element')
      .attr('transform', `translate(${sPos.x}, ${sPos.y})`);
    
    // 保存原始数据到元素上
    singleDepotGroup.datum(d);

    // Calculate relative coordinates for default paths
    const branchX = d.offset || 60;
    const branchY = 0;
    const depotY = d.yOffset || 60;
    const depotX = branchX + 40;

    const depotElements = [];

    // 按照备份文件：Connection Line
    const pathStr = d.path || `M${branchX},${branchY + props.layoutConfig.trackSpacing} L${branchX},${depotY} L${depotX},${depotY}`;
    
    const pathElement = elementPool.acquire('path', singleDepotGroup);
    pathElement
      .attr('d', pathStr)
      .attr('stroke', '#888')
      .attr('stroke-width', 2)
      .attr('fill', 'none')
      .attr('stroke-dasharray', '4,2');
    depotElements.push(pathElement);

    // 按照备份文件：Depot Box
    const rectElement = elementPool.acquire('rect', singleDepotGroup);
    rectElement
      .attr('x', depotX)
      .attr('y', depotY - 15)
      .attr('width', 80)
      .attr('height', 30)
      .attr('fill', '#eee')
      .attr('stroke', '#666')
      .attr('rx', 4);
    depotElements.push(rectElement);

    // 按照备份文件：Depot Text
    const textElement = elementPool.acquire('text', singleDepotGroup);
    textElement
      .attr('x', depotX + 40)
      .attr('y', depotY + 5)
      .attr('text-anchor', 'middle')
      .style('font-size', '10px')
      .style('pointer-events', 'none')
      .text(d.name);
    depotElements.push(textElement);
    
    // 保存创建的元素以便复用
    createdElements.push(...depotElements);
  });
  
  // 设置交互事件
  setupInteractions();
};

const setupInteractions = () => {
  if (!container) return;
  
  // 使用交互服务设置事件委托
  InteractionService.setupEventDelegation(container, props.tooltip, { stations: props.allStations }, {
    elementType: 'depot',
    highlightCallback: (element, data) => {
      // 高亮车辆基地
      element.select('rect')
        .attr('stroke', '#007bff')
        .attr('stroke-width', 3);
    },
    unhighlightCallback: (element, data) => {
      // 恢复原始样式
      element.select('rect')
        .attr('stroke', '#666')
        .attr('stroke-width', 1);
    }
  });
};

const cleanup = () => {
  if (createdElements.length > 0) {
    // 按类型分组释放元素
    const paths = createdElements.filter(el => el.node().tagName === 'path');
    const rects = createdElements.filter(el => el.node().tagName === 'rect');
    const texts = createdElements.filter(el => el.node().tagName === 'text');
    
    if (paths.length > 0) elementPool.releaseAll(paths, 'path');
    if (rects.length > 0) elementPool.releaseAll(rects, 'rect');
    if (texts.length > 0) elementPool.releaseAll(texts, 'text');
    
    createdElements = [];
  }
};

onMounted(renderDepots);
watch(() => props.depots, renderDepots, { deep: true });
watch(() => props.stationPositions, renderDepots, { deep: true });
onBeforeUnmount(cleanup);

// 暴露方法给父组件
defineExpose({
  render: renderDepots,
  cleanup
});
</script>

<style scoped>
/* 车辆段渲染器的样式 */
</style>