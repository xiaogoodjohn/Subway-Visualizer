<template>
  <g ref="tunnelGroup" class="tunnels"></g>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import * as d3 from 'd3';
import { getStatusColor, getTrackStyle } from './utils.js';

const props = defineProps({
  tunnels: {
    type: Array,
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
  tooltip: {
    type: Object,
    required: true,
  },
});

const tunnelGroup = ref(null);

const getStationPos = (id) => props.stationPositions[id] || { x: 0, y: 0 };

onMounted(() => {
  if (!tunnelGroup.value || !props.tunnels.length) return;

  const group = d3.select(tunnelGroup.value);

  // --- Render Tunnels (Tracks) ---
  const tunnelGroupSelection = group.selectAll('g')
    .data(props.tunnels)
    .enter()
    .append('g')
    .attr('class', 'interactive-element')
    .style('cursor', 'pointer')
    .on('mouseover', function(event, d) {
      d3.select(this).select('.main-track').attr('stroke-width', d.type === 'single' ? 10 : 6);
      const directionText = d.direction === 'up&down' ? '上下行' : (d.direction === 'up' ? '上行' : '下行');
      d3.select(props.tooltip.value).style('opacity', 1)
        .html(`
          <div class="tooltip-header">区间信息</div>
          <div class="tooltip-content">
            <div><span class="label">区间:</span> ${d.source} - ${d.target}</div>
            <div><span class="label">类型:</span> ${d.type === 'single' ? '单线' : '双线'}</div>
            <div><span class="label">方向:</span> ${directionText}</div>
            <div><span class="label">状态:</span> ${d.status}</div>
          </div>
        `)
        .style('left', `${event.pageX + 15}px`)
        .style('top', `${event.pageY - 28}px`);
    })
    .on('mouseout', function() {
      const d = d3.select(this).datum();
      d3.select(this).select('.main-track').attr('stroke-width', d.type === 'single' ? 8 : 4);
      d3.select(props.tooltip.value).style('opacity', 0);
    });

  // Draw Track Lines
  tunnelGroupSelection.each(function(d) {
    const el = d3.select(this);
    const sPos = getStationPos(d.source);
    const tPos = getStationPos(d.target);
    
    // Calculate Y for both ends to allow diagonal lines (e.g. branch connections)
    const y1 = props.getTrackYAtStation(d.source, d.direction, d.type);
    const y2 = props.getTrackYAtStation(d.target, d.direction, d.type);

    // Background (bed)
    el.append('line')
      .attr('x1', sPos.x).attr('y1', y1)
      .attr('x2', tPos.x).attr('y2', y2)
      .attr('stroke', '#e0e0e0')
      .attr('stroke-width', 4);

    // Actual Track (with status color and dash)
    el.append('line')
      .attr('class', 'main-track')
      .attr('x1', sPos.x).attr('y1', y1)
      .attr('x2', tPos.x).attr('y2', y2)
      .attr('stroke', getStatusColor(d.status))
      .attr('stroke-width', d.type === 'single' ? 8 : 4) // Thicker for single track
      .attr('stroke-dasharray', getTrackStyle(d.status));
  });
});
</script>

<style scoped>
/* 隧道渲染器的样式 */
</style>