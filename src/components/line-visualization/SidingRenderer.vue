<template>
  <g ref="sidingGroup" class="sidings"></g>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import * as d3 from 'd3';

const props = defineProps({
  sidings: {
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

const sidingGroup = ref(null);

const getStationPos = (id) => props.stationPositions[id] || { x: 0, y: 0 };

onMounted(() => {
  if (!sidingGroup.value || !props.sidings.length) return;

  const group = d3.select(sidingGroup.value);
  
  // --- Render Sidings/Spurs ---
  props.sidings.forEach(s => {
     const sPos = getStationPos(s.stationId);
     if (!sPos.x) return;
     
     const isWest = s.location === 'west';
     const dir = isWest ? -1 : 1;
     const startX = sPos.x + (s.offset || (isWest ? -30 : 30));
     const length = s.length || 40;
     const endX = startX + (length * dir);
     
     const ySource = s.fromTrack === 'up' ? (sPos.y - props.trackSpacing) : (sPos.y + props.trackSpacing);
     const yTargetOffset = s.direction === 'out-up' ? -20 : 20;
     const yTarget = ySource + yTargetOffset;
     
     const turnoutX = startX + (15 * dir);
     
     // Turnout
     group.append('line')
       .attr('x1', startX).attr('y1', ySource)
       .attr('x2', turnoutX).attr('y2', yTarget)
       .attr('stroke', '#888')
       .attr('stroke-width', 2)
       .attr('stroke-dasharray', s.style === 'dashed' ? '4,2' : 'none');
       
     // Siding body
     group.append('line')
       .attr('x1', turnoutX).attr('y1', yTarget)
       .attr('x2', endX).attr('y2', yTarget)
       .attr('stroke', '#888')
       .attr('stroke-width', 2)
       .attr('stroke-dasharray', s.style === 'dashed' ? '4,2' : 'none');
    
    if (s.label) {
       group.append('text')
         .attr('x', endX + (5 * dir))
         .attr('y', yTarget + 4)
         .attr('text-anchor', isWest ? 'end' : 'start')
         .style('font-size', '10px')
         .text(s.label);
    }
  });
});
</script>

<style scoped>
/* 侧线渲染器的样式 */
</style>