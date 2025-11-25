<template>
  <g ref="loopIndicatorGroup" class="loop-indicators"></g>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import * as d3 from 'd3';
import { getStatusColor, getTrackStyle, isLoopLine } from './utils.js';

const props = defineProps({
  data: {
    type: Object,
    required: true,
  },
  stationPositions: {
    type: Object,
    required: true,
  },
  getTrackYAtStation: {
    type: Function,
    required: true,
  },
  trackSpacing: {
    type: Number,
    required: true,
  },
});

const loopIndicatorGroup = ref(null);

const getStationPos = (id) => props.stationPositions[id] || { x: 0, y: 0 };

onMounted(() => {
  if (!loopIndicatorGroup.value || !isLoopLine(props.data)) return;

  const group = d3.select(loopIndicatorGroup.value);
  const svg = group.select(function() { return this.closest('svg'); });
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
    const yStart = props.getTrackYAtStation(tunnel.source, tunnel.direction, tunnel.type);
    const yEnd = props.getTrackYAtStation(tunnel.target, tunnel.direction, tunnel.type);
    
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
    gradientStart.append('stop').attr('offset', '0%').attr('stop-color', getStatusColor(tunnel.status)).attr('stop-opacity', '1');
    gradientStart.append('stop').attr('offset', '70%').attr('stop-color', getStatusColor(tunnel.status)).attr('stop-opacity', '0.6');
    gradientStart.append('stop').attr('offset', '100%').attr('stop-color', getStatusColor(tunnel.status)).attr('stop-opacity', '0');
    
    // Gradient for end indicator (first station)
    const gradientEnd = defs.append('linearGradient')
      .attr('id', gradientIdEnd)
      .attr('gradientUnits', 'userSpaceOnUse')
      .attr('x1', endXEnd)
      .attr('y1', yEnd)
      .attr('x2', endX)
      .attr('y2', yEnd);
    
    // Add color stops for fade effect (end)
    gradientEnd.append('stop').attr('offset', '0%').attr('stop-color', getStatusColor(tunnel.status)).attr('stop-opacity', '0');
    gradientEnd.append('stop').attr('offset', '30%').attr('stop-color', getStatusColor(tunnel.status)).attr('stop-opacity', '0.6');
    gradientEnd.append('stop').attr('offset', '100%').attr('stop-color', getStatusColor(tunnel.status)).attr('stop-opacity', '1');
    
    // Draw the start indicator line (from last station outward)
    group.append('line')
      .attr('x1', startX)
      .attr('y1', yStart)
      .attr('x2', endXStart)
      .attr('y2', yStart)
      .attr('stroke', `url(#${gradientIdStart})`)
      .attr('stroke-width', tunnel.type === 'single' ? 6 : 4)
      .attr('stroke-dasharray', getTrackStyle(tunnel.status));
    
    // Draw the end indicator line (from first station outward)
    group.append('line')
      .attr('x1', endXEnd)
      .attr('y1', yEnd)
      .attr('x2', endX)
      .attr('y2', yEnd)
      .attr('stroke', `url(#${gradientIdEnd})`)
      .attr('stroke-width', tunnel.type === 'single' ? 6 : 4)
      .attr('stroke-dasharray', getTrackStyle(tunnel.status));
    
    // Add "环线" text labels
    const textOffsetY = isUp ? -20 : 20; // Position text above or below the line
    
    // Text at start (last station end)
    group.append('text')
      .attr('x', endXStart)
      .attr('y', yStart + textOffsetY)
      .attr('text-anchor', 'middle')
      .style('font-size', '14px')
      .style('fill', getStatusColor(tunnel.status))
      .style('font-weight', 'bold')
      .text('环线');
    
    // Text at end (first station end)
    group.append('text')
      .attr('x', endXEnd)
      .attr('y', yEnd + textOffsetY)
      .attr('text-anchor', 'middle')
      .style('font-size', '14px')
      .style('fill', getStatusColor(tunnel.status))
      .style('font-weight', 'bold')
      .text('环线');
  });
});
</script>

<style scoped>
/* 循环线路指示器渲染器的样式 */
</style>