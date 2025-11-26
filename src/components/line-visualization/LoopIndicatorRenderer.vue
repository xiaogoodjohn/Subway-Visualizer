<template>
  <g ref="loopIndicatorContainer" class="loop-indicators-container"></g>
</template>

<script setup>
import { ref, onMounted, watch, onBeforeUnmount } from 'vue';
import * as d3 from 'd3';
import { getTrackYAtStation } from './layout.js';
import { elementPool } from './ElementPool.js';
import { StatusColorService } from './services/StatusColorService.js';
import { isLoopLine } from './utils.js';

const props = defineProps({
  data: {
    type: Object,
    required: true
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

const loopIndicatorContainer = ref(null);
let createdElements = [];
let container = null;
let gradientsCreated = new Set(); // 跟踪已创建的渐变

const renderLoopIndicators = () => {
  if (!loopIndicatorContainer.value || !isLoopLine(props.data)) return;
  
  container = d3.select(loopIndicatorContainer.value);
  container.selectAll('*').remove();
  
  // 清理之前创建的元素
  cleanup();
  
  const svg = container.select(function() { return this.closest('svg'); });
  const defs = svg.select('defs');
  
  const stations = props.data.stations.filter(s => !s.hide);
  if (stations.length < 2) return;
  
  const firstStation = stations[0];
  const lastStation = stations[stations.length - 1];
  const firstPos = props.stationPositions[firstStation.id];
  const lastPos = props.stationPositions[lastStation.id];
  
  // Find the loop tunnels connecting last to first station
  const loopTunnels = props.data.tunnels.filter(tunnel =>
    (tunnel.source === lastStation.id && tunnel.target === firstStation.id) ||
    (tunnel.target === lastStation.id && tunnel.source === firstStation.id)
  );
  
  // Process each loop tunnel to draw indicators at both ends
  loopTunnels.forEach(tunnel => {
    const isUp = tunnel.direction === 'up' || tunnel.direction === 'up&down';
    const yStart = getTrackYAtStation(tunnel.source, tunnel.direction, tunnel.type, props.stationPositions, props.layoutConfig.trackSpacing);
    const yEnd = getTrackYAtStation(tunnel.target, tunnel.direction, tunnel.type, props.stationPositions, props.layoutConfig.trackSpacing);
    
    // Draw loop indicator at the start (last station end)
    const startX = lastPos.x;
    const endXStart = lastPos.x + (isUp ? 60 : 60); // Extend beyond the last station
    
    // Draw loop indicator at the end (first station end)
    const endX = firstPos.x;
    const endXEnd = firstPos.x - (isUp ? 60 : 60); // Extend beyond the first station
    
    // Create gradients for fade effect
    const gradientIdStart = `loopGradientStart-${tunnel.id}`;
    const gradientIdEnd = `loopGradientEnd-${tunnel.id}`;
    
    // Remove existing gradients if they exist
    defs.select(`#${gradientIdStart}`).remove();
    defs.select(`#${gradientIdEnd}`).remove();
    
    // Gradient for start indicator (last station)
    const gradientStart = defs.append('linearGradient')
      .attr('id', gradientIdStart)
      .attr('gradientUnits', 'userSpaceOnUse')
      .attr('x1', startX)
      .attr('y1', yStart)
      .attr('x2', endXStart)
      .attr('y2', yStart);
    
    // Add color stops for fade effect (start)
    gradientStart.append('stop').attr('offset', '0%').attr('stop-color', StatusColorService.getStatusColor(tunnel.status)).attr('stop-opacity', '1');
    gradientStart.append('stop').attr('offset', '70%').attr('stop-color', StatusColorService.getStatusColor(tunnel.status)).attr('stop-opacity', '0.6');
    gradientStart.append('stop').attr('offset', '100%').attr('stop-color', StatusColorService.getStatusColor(tunnel.status)).attr('stop-opacity', '0');
    
    // Gradient for end indicator (first station)
    const gradientEnd = defs.append('linearGradient')
      .attr('id', gradientIdEnd)
      .attr('gradientUnits', 'userSpaceOnUse')
      .attr('x1', endXEnd)
      .attr('y1', yEnd)
      .attr('x2', endX)
      .attr('y2', yEnd);
    
    // Add color stops for fade effect (end)
    gradientEnd.append('stop').attr('offset', '0%').attr('stop-color', StatusColorService.getStatusColor(tunnel.status)).attr('stop-opacity', '0');
    gradientEnd.append('stop').attr('offset', '30%').attr('stop-color', StatusColorService.getStatusColor(tunnel.status)).attr('stop-opacity', '0.6');
    gradientEnd.append('stop').attr('offset', '100%').attr('stop-color', StatusColorService.getStatusColor(tunnel.status)).attr('stop-opacity', '1');
    
    const loopElements = [];
    
    // Draw the start indicator line (from last station outward)
    const startLine = elementPool.acquire('line', container);
    startLine
      .attr('x1', startX)
      .attr('y1', yStart)
      .attr('x2', endXStart)
      .attr('y2', yStart)
      .attr('stroke', `url(#${gradientIdStart})`)
      .attr('stroke-width', tunnel.type === 'single' ? 6 : 4)
      .attr('stroke-dasharray', StatusColorService.getTrackStyle(tunnel.status));
    loopElements.push(startLine);
    
    // Draw the end indicator line (from first station outward)
    const endLine = elementPool.acquire('line', container);
    endLine
      .attr('x1', endXEnd)
      .attr('y1', yEnd)
      .attr('x2', endX)
      .attr('y2', yEnd)
      .attr('stroke', `url(#${gradientIdEnd})`)
      .attr('stroke-width', tunnel.type === 'single' ? 6 : 4)
      .attr('stroke-dasharray', StatusColorService.getTrackStyle(tunnel.status));
    loopElements.push(endLine);
    
    // Add "环线" text labels
    const textOffsetY = isUp ? -20 : 20; // Position text above or below the line
    
    // Text at start (last station end)
    const startText = elementPool.acquire('text', container);
    startText
      .attr('x', endXStart)
      .attr('y', yStart + textOffsetY)
      .attr('text-anchor', 'middle')
      .style('font-size', '14px')
      .style('fill', StatusColorService.getStatusColor(tunnel.status))
      .style('font-weight', 'bold')
      .text('环线');
    loopElements.push(startText);
    
    // Text at end (first station end)
    const endText = elementPool.acquire('text', container);
    endText
      .attr('x', endXEnd)
      .attr('y', yEnd + textOffsetY)
      .attr('text-anchor', 'middle')
      .style('font-size', '14px')
      .style('fill', StatusColorService.getStatusColor(tunnel.status))
      .style('font-weight', 'bold')
      .text('环线');
    loopElements.push(endText);
    
    // 记录创建的渐变ID
    gradientsCreated.add(gradientIdStart);
    gradientsCreated.add(gradientIdEnd);
    
    // 保存创建的元素以便复用
    createdElements.push(...loopElements);
  });
};

const cleanup = () => {
  // 清理创建的元素
  if (createdElements.length > 0) {
    // 按类型分组释放元素
    const lines = createdElements.filter(el => el.node().tagName === 'line');
    const texts = createdElements.filter(el => el.node().tagName === 'text');
    
    if (lines.length > 0) elementPool.releaseAll(lines, 'line');
    if (texts.length > 0) elementPool.releaseAll(texts, 'text');
    
    createdElements = [];
  }
  
  // 清理创建的渐变
  if (gradientsCreated.size > 0 && container) {
    const svg = container.select(function() { return this.closest('svg'); });
    const defs = svg.select('defs');
    
    gradientsCreated.forEach(gradientId => {
      defs.select(`#${gradientId}`).remove();
    });
    
    gradientsCreated.clear();
  }
};

onMounted(renderLoopIndicators);
watch(() => props.data, renderLoopIndicators, { deep: true });
watch(() => props.stationPositions, renderLoopIndicators, { deep: true });
onBeforeUnmount(cleanup);

// 暴露方法给父组件
defineExpose({
  render: renderLoopIndicators,
  cleanup
});
</script>

<style scoped>
/* 循环线路指示器渲染器的样式 */
</style>