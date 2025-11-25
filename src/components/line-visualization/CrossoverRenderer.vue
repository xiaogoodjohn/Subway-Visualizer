<template>
  <g ref="crossoverGroup" class="crossovers"></g>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import * as d3 from 'd3';
import { getTrackStyle } from './utils.js';

const props = defineProps({
  crossovers: {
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

const crossoverGroup = ref(null);

const getStationPos = (id) => props.stationPositions[id] || { x: 0, y: 0 };

onMounted(() => {
  if (!crossoverGroup.value || !props.crossovers.length) return;

  const group = d3.select(crossoverGroup.value);
  
  // --- Render Crossovers (渡线) ---
  props.crossovers.forEach(c => {
    const sPos = getStationPos(c.stationId);
    if (!sPos.x) return;

    // Determine position: left (before station) or right (after station)
    // Default interval length is stationSpacing (150).
    // Let's place crossover at +/- 40px from station center.
    const baseOffset = c.location === 'west' || c.location === 'entry' ? -40 : 40;
    const xCenter = sPos.x + baseOffset + (c.offset || 0);
    
    const yUp = sPos.y - props.trackSpacing;
    const yDown = sPos.y + props.trackSpacing;

    const path = d3.path();
    // Simple X or Slash crossover
    path.moveTo(xCenter - 10, yUp);
    path.lineTo(xCenter + 10, yDown);
    
    // If it's a double crossover (X shape), add the other line
    if (c.type === 'double' || c.type === 1) { // Assuming type 1 is scissors/X for now
       path.moveTo(xCenter + 10, yUp);
       path.lineTo(xCenter - 10, yDown);
    }

    group.append('path')
      .attr('d', path.toString())
      .attr('stroke', '#666')
      .attr('stroke-width', 2)
      .attr('fill', 'none')
      .attr('class', 'interactive-element')
      .style('cursor', 'pointer')
      .on('mouseover', (event) => {
         d3.select(props.tooltip.value).style('opacity', 1)
          .html(`<div class="tooltip-header">渡线/折返线</div><div>${c.stationId} ${c.location === 'exit' ? '东侧' : '西侧'}</div>`)
          .style('left', `${event.pageX + 15}px`).style('top', `${event.pageY - 28}px`);
      })
      .on('mouseout', () => d3.select(props.tooltip.value).style('opacity', 0));
  });
});
</script>

<style scoped>
/* 渡线渲染器的样式 */
</style>