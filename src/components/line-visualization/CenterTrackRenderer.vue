<template>
  <g ref="centerGroup" class="center-tracks"></g>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import * as d3 from 'd3';
import { getStatusColor } from './utils.js';

const props = defineProps({
  centerTracks: {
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

const centerGroup = ref(null);

const getStationPos = (id) => props.stationPositions[id] || { x: 0, y: 0 };

onMounted(() => {
  if (!centerGroup.value || !props.centerTracks.length) return;

  const group = d3.select(centerGroup.value);
  
  props.centerTracks.forEach(ct => {
    const sPos = getStationPos(ct.stationId);
    if (!sPos.x) return;
    
    const isWest = ct.location === 'west';
    const dir = isWest ? -1 : 1;
    const startX = sPos.x + (ct.offset || (isWest ? -50 : 50));
    const length = ct.length || 60;
    const endX = startX + (length * dir);
    
    const yUp = sPos.y - props.trackSpacing;
    const yDown = sPos.y + props.trackSpacing;
    const yCenter = sPos.y;

    // Draw connections (Turnouts)
    const turnoutLength = 20;
    const connectionX = startX + (turnoutLength * dir);

    // Improved Center Track Logic to support Double Center Tracks (complex turnback)
    if (ct.type === 'double-stub') {
        // Double stub: Two center tracks branching from up/down respectively, then crossing or parallel?
        // "上下行同时向两线中间引出线路...交叉渡线...各自有一段延长"
        // This implies TWO parallel center tracks.
        const yCenterUp = yCenter - 3;
        const yCenterDown = yCenter + 3;
        
        // Up track branch to center-up
        group.append('line')
          .attr('x1', startX).attr('y1', yUp)
          .attr('x2', connectionX).attr('y2', yCenterUp)
          .attr('stroke', getStatusColor('运营中')).attr('stroke-width', 2);
          
        // Down track branch to center-down
        group.append('line')
          .attr('x1', startX).attr('y1', yDown)
          .attr('x2', connectionX).attr('y2', yCenterDown)
          .attr('stroke', getStatusColor('运营中')).attr('stroke-width', 2);
          
        // Center Bodies
        group.append('line')
          .attr('x1', connectionX).attr('y1', yCenterUp)
          .attr('x2', endX).attr('y2', yCenterUp)
          .attr('stroke', getStatusColor('运营中')).attr('stroke-width', 2);
          
        group.append('line')
          .attr('x1', connectionX).attr('y1', yCenterDown)
          .attr('x2', endX).attr('y2', yCenterDown)
          .attr('stroke', getStatusColor('运营中')).attr('stroke-width', 2);
          
        // Scissors crossover between center tracks
        // User requested: "靠近从正线引出一侧一点" (Closer to the turnout side)
        // connectionX is the end of the turnout (where parallel tracks start).
        // Let's start the X crossover closer to connectionX.
        
        const xXStart = connectionX + (5 * dir);
        const xXEnd = connectionX + (25 * dir);
        
        group.append('line')
          .attr('x1', xXStart).attr('y1', yCenterUp)
          .attr('x2', xXEnd).attr('y2', yCenterDown)
          .attr('stroke', getStatusColor('运营中')).attr('stroke-width', 1);
          
        group.append('line')
          .attr('x1', xXStart).attr('y1', yCenterDown)
          .attr('x2', xXEnd).attr('y2', yCenterUp)
          .attr('stroke', getStatusColor('运营中')).attr('stroke-width', 1);

    } else {
        // Standard Single Center Track (Parking/Turnback)
        // Connection from Up
        group.append('line')
          .attr('x1', startX)
          .attr('y1', yUp)
          .attr('x2', connectionX)
          .attr('y2', yCenter)
          .attr('stroke', getStatusColor('运营中'))
          .attr('stroke-width', 2);

        // Connection from Down
        group.append('line')
          .attr('x1', startX)
          .attr('y1', yDown)
          .attr('x2', connectionX)
          .attr('y2', yCenter)
          .attr('stroke', getStatusColor('运营中'))
          .attr('stroke-width', 2);
          
        // Center Track Body
        group.append('line')
          .attr('x1', connectionX)
          .attr('y1', yCenter)
          .attr('x2', endX)
          .attr('y2', yCenter)
          .attr('stroke', getStatusColor('运营中'))
          .attr('stroke-width', 2);

        // If it's a "through" track (returns to main lines), draw the return connections
        if (ct.type === 'through') {
            const returnStart = endX;
            const returnEnd = endX + (turnoutLength * dir);
            
            group.append('line')
              .attr('x1', returnStart).attr('y1', yCenter)
              .attr('x2', returnEnd).attr('y2', yUp)
              .attr('stroke', getStatusColor('运营中')).attr('stroke-width', 2);
              
            group.append('line')
              .attr('x1', returnStart).attr('y1', yCenter)
              .attr('x2', returnEnd).attr('y2', yDown)
              .attr('stroke', getStatusColor('运营中')).attr('stroke-width', 2);
        }
    }
  });
});
</script>

<style scoped>
/* 中心轨道渲染器的样式 */
</style>