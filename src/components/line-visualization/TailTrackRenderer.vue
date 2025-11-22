<template>
  <g ref="tailGroup" class="tails"></g>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import * as d3 from 'd3';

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
});

const tailGroup = ref(null);

const getStationPos = (id) => props.stationPositions[id] || { x: 0, y: 0 };

onMounted(() => {
  if (!tailGroup.value || !props.crossovers.length) return;

  const group = d3.select(tailGroup.value);
  
  // --- Render Tail Tracks (Stub tracks for crossovers at terminals) ---
  // If a crossover exists but no tunnel connects to it from that direction, draw a stub.
  props.crossovers.forEach(c => {
      const sPos = getStationPos(c.stationId);
      if (!sPos.x) return;
      
      const isWest = c.location === 'west' || c.location === 'entry';
      const offset = isWest ? -60 : 60; // Extend past the crossover point
      const xEnd = sPos.x + offset;
      
      // Check if we need to draw tracks.
      // Simplified logic: Just draw "main tracks" under the crossover area
      // assuming the crossover connects these main tracks.
      
      const yUp = sPos.y - props.trackSpacing;
      const yDown = sPos.y + props.trackSpacing;

      // Draw top track stub
      group.append('line')
          .attr('x1', sPos.x)
          .attr('y1', yUp)
          .attr('x2', xEnd)
          .attr('y2', yUp)
          .attr('stroke', '#ccc') // Default grey for stubs
          .attr('stroke-width', 4)
          .attr('stroke-dasharray', '5,5');

      // Draw bottom track stub
      group.append('line')
          .attr('x1', sPos.x)
          .attr('y1', yDown)
          .attr('x2', xEnd)
          .attr('y2', yDown)
          .attr('stroke', '#ccc')
          .attr('stroke-width', 4)
          .attr('stroke-dasharray', '5,5');
  });
});
</script>

<style scoped>
/* 尾轨渲染器的样式 */
</style>