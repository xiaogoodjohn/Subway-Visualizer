<template>
  <g ref="tailTrackContainer" class="tails-container"></g>
</template>

<script setup>
import { ref, onMounted, watch, onBeforeUnmount } from 'vue';
import * as d3 from 'd3';
import { elementPool } from './ElementPool.js';

const props = defineProps({
  crossovers: {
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
  }
});

const tailTrackContainer = ref(null);
let createdElements = [];
let container = null;

const renderTailTracks = () => {
  if (!tailTrackContainer.value || !props.crossovers) return;
  
  container = d3.select(tailTrackContainer.value);
  container.selectAll('*').remove();
  
  // 清理之前创建的元素
  cleanup();
  
  // 只为特定车站（线路终点）渲染尾轨
  const tailTrackStations = ['liuyuan', 'shuangqiaohe'];
  
  props.crossovers.forEach(c => {
    // 检查是否为线路终点车站
    if (!tailTrackStations.includes(c.stationId)) return;
    
    const sPos = props.stationPositions[c.stationId];
    if (!sPos) return;
    
    const isWest = c.location === 'west' || c.location === 'entry';
    const offset = isWest ? -60 : 60;
    const xEnd = sPos.x + offset;
    
    const yUp = sPos.y - props.layoutConfig.trackSpacing;
    const yDown = sPos.y + props.layoutConfig.trackSpacing;

    const tailElements = [];

    // Draw top track stub
    const topLine = elementPool.acquire('line', container);
    topLine
      .attr('x1', sPos.x)
      .attr('y1', yUp)
      .attr('x2', xEnd)
      .attr('y2', yUp)
      .attr('stroke', '#ccc')
      .attr('stroke-width', 4)
      .attr('stroke-dasharray', '5,5');
    tailElements.push(topLine);

    // Draw bottom track stub
    const bottomLine = elementPool.acquire('line', container);
    bottomLine
      .attr('x1', sPos.x)
      .attr('y1', yDown)
      .attr('x2', xEnd)
      .attr('y2', yDown)
      .attr('stroke', '#ccc')
      .attr('stroke-width', 4)
      .attr('stroke-dasharray', '5,5');
    tailElements.push(bottomLine);
    
    // 保存创建的元素以便复用
    createdElements.push(...tailElements);
  });
};

const cleanup = () => {
  if (createdElements.length > 0) {
    elementPool.releaseAll(createdElements, 'line');
    createdElements = [];
  }
};

onMounted(renderTailTracks);
watch(() => props.crossovers, renderTailTracks, { deep: true });
watch(() => props.stationPositions, renderTailTracks, { deep: true });
onBeforeUnmount(cleanup);

// 暴露方法给父组件
defineExpose({
  render: renderTailTracks,
  cleanup
});
</script>

<style scoped>
/* 尾轨渲染器的样式 */
</style>