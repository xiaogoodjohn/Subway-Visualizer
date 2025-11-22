<template>
  <g ref="depotGroup" class="depots"></g>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import * as d3 from 'd3';

const props = defineProps({
  depots: {
    type: Array,
    required: true,
  },
  stationPositions: {
    type: Object,
    required: true,
  },
  trackSpacing: {
    type: Number,
    required: true,
  },
  tooltip: {
    type: Object,
    required: true,
  },
});

const depotGroup = ref(null);

const getStationPos = (id) => props.stationPositions[id] || { x: 0, y: 0 };

onMounted(() => {
  if (!depotGroup.value || !props.depots.length) return;

  const group = d3.select(depotGroup.value);
  
  // --- Render Depots (车辆段) ---
  props.depots.forEach(d => {
    const sPos = getStationPos(d.connectionTargetId);
    if (!sPos.x) return;

    // Draw a branch line out
    const branchX = sPos.x + (d.offset || 60); // Connect after the station by default
    const branchY = sPos.y; // Connect from main line level
    const depotY = sPos.y + (d.yOffset || 60); // Depot is usually 'off' the main line
    const depotX = branchX + 40;

    // Connection Line
    group.append('path')
      .attr('d', `M${branchX},${branchY + props.trackSpacing} L${branchX},${depotY} L${depotX},${depotY}`)
      .attr('stroke', '#888')
      .attr('stroke-width', 2)
      .attr('fill', 'none')
      .attr('stroke-dasharray', '4,2');

    // Depot Box
    group.append('rect')
      .attr('x', depotX)
      .attr('y', depotY - 15)
      .attr('width', 80)
      .attr('height', 30)
      .attr('fill', '#eee')
      .attr('stroke', '#666')
      .attr('rx', 4)
      .attr('class', 'interactive-element')
      .style('cursor', 'pointer')
      .on('mouseover', (event) => {
          d3.select(props.tooltip.value).style('opacity', 1)
          .html(`
              <div class="tooltip-header">车辆基地</div>
              <div class="tooltip-content">
                  <div><span class="label">名称:</span> ${d.name}</div>
                  <div><span class="label">状态:</span> ${d.status}</div>
              </div>
          `)
          .style('left', `${event.pageX + 15}px`).style('top', `${event.pageY - 28}px`);
      })
      .on('mouseout', () => d3.select(props.tooltip.value).style('opacity', 0));

    // Depot Text
    group.append('text')
      .attr('x', depotX + 40)
      .attr('y', depotY + 5)
      .attr('text-anchor', 'middle')
      .style('font-size', '10px')
      .style('pointer-events', 'none')
      .text(d.name);
  });
});
</script>

<style scoped>
/* 车辆段渲染器的样式 */
</style>