<template>
  <g ref="stationContainer" class="stations-container"></g>
</template>

<script setup>
import { ref, onMounted, watch, onBeforeUnmount } from 'vue';
import * as d3 from 'd3';
import { elementPool } from './ElementPool.js';
import { InteractionService } from './services/InteractionService.js';
import { TooltipService } from './services/TooltipService.js';
import { StatusColorService } from './services/StatusColorService.js';

const props = defineProps({
  stations: {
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
  }
});

const stationContainer = ref(null);
let createdElements = [];
let container = null;

const renderStations = () => {
  if (!stationContainer.value || !props.stations) return;
  
  container = d3.select(stationContainer.value);
  container.selectAll('*').remove();
  
  // 清理之前创建的元素
  cleanup();
  
  const visibleStations = props.stations.filter(s => !s.hide);
  
  const stationGroup = container.selectAll('g')
    .data(visibleStations)
    .enter()
    .append('g')
    .attr('class', 'station-group interactive-element')
    .attr('transform', d => `translate(${props.stationPositions[d.id].x}, ${props.stationPositions[d.id].y})`);
    
  stationGroup.each((d, i, nodes) => {
    const el = d3.select(nodes[i]);
    const stationElements = [];
    
    if (d.type === 'ventilation_shaft') {
      // 区间风井用正方形渲染
      const rect = elementPool.acquire('rect', el);
      rect
        .attr('x', -props.layoutConfig.stationRadius)
        .attr('y', -props.layoutConfig.stationRadius)
        .attr('width', props.layoutConfig.stationRadius * 2)
        .attr('height', props.layoutConfig.stationRadius * 2)
        .attr('fill', StatusColorService.getStatusColor(d.status))
        .attr('stroke', '#fff')
        .attr('stroke-width', 2)
        .attr('rx', 2);
      stationElements.push(rect);
    } else {
      // 普通车站用圆形渲染
      const circle = elementPool.acquire('circle', el);
      circle
        .attr('r', props.layoutConfig.stationRadius)
        .attr('fill', StatusColorService.getStatusColor(d.status))
        .attr('stroke', '#fff')
        .attr('stroke-width', 2);
      stationElements.push(circle);
    }
    
    // 添加车站名称文本
    const text = elementPool.acquire('text', el);
    text
      .attr('y', 30)
      .attr('text-anchor', 'middle')
      .style('font-size', '12px')
      .style('fill', 'var(--fluent-text-primary)')
      .text(d.name);
    stationElements.push(text);
    
    // 保存创建的元素以便复用
    createdElements.push(...stationElements);
  });
  
  // 设置交互事件
  setupInteractions();
};

const setupInteractions = () => {
  if (!container) return;
  
  // 使用交互服务设置事件委托
  InteractionService.setupEventDelegation(container, props.tooltip, { stations: props.stations }, {
    elementType: 'station',
    highlightCallback: (element, data) => {
      if (data.type === 'ventilation_shaft') {
        element.select('rect')
          .attr('x', -props.layoutConfig.stationRadius - 3)
          .attr('y', -props.layoutConfig.stationRadius - 3)
          .attr('width', (props.layoutConfig.stationRadius + 3) * 2)
          .attr('height', (props.layoutConfig.stationRadius + 3) * 2);
      } else {
        element.select('circle').attr('r', props.layoutConfig.stationRadius + 3);
      }
    },
    unhighlightCallback: (element, data) => {
      if (data.type === 'ventilation_shaft') {
        element.select('rect')
          .attr('x', -props.layoutConfig.stationRadius)
          .attr('y', -props.layoutConfig.stationRadius)
          .attr('width', props.layoutConfig.stationRadius * 2)
          .attr('height', props.layoutConfig.stationRadius * 2);
      } else {
        element.select('circle').attr('r', props.layoutConfig.stationRadius);
      }
    }
  });
};

const cleanup = () => {
  if (createdElements.length > 0) {
    // 按类型分组释放元素
    const circles = createdElements.filter(el => el.node().tagName === 'circle');
    const rects = createdElements.filter(el => el.node().tagName === 'rect');
    const texts = createdElements.filter(el => el.node().tagName === 'text');
    
    if (circles.length > 0) elementPool.releaseAll(circles, 'circle');
    if (rects.length > 0) elementPool.releaseAll(rects, 'rect');
    if (texts.length > 0) elementPool.releaseAll(texts, 'text');
    
    createdElements = [];
  }
};

onMounted(renderStations);
watch(() => props.stations, renderStations, { deep: true });
watch(() => props.stationPositions, renderStations, { deep: true });
onBeforeUnmount(cleanup);

// 暴露方法给父组件
defineExpose({
  render: renderStations,
  cleanup
});
</script>

<style scoped>
/* 车站渲染器的样式 */
</style>