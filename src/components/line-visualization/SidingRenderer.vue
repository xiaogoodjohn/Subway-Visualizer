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
  tooltip: {
    type: Object,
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
     
     // Create a group for each siding to handle interactions
     const sidingGroup = group.append('g')
       .attr('class', 'interactive-element')
       .style('cursor', 'pointer')
       .on('mouseover', function(event) {
         // Highlight the siding lines
         d3.select(this).selectAll('line')
           .attr('stroke-width', 3);
         
         // Show tooltip with siding information
         const directionText = s.direction === 'out-up' ? '上行引出线' : '下行引出线';
         const styleText = s.style === 'dashed' ? ' (虚线)' : '';
         const lengthText = s.length ? `长度: ${s.length}px` : '';
         
         d3.select(props.tooltip.value)
           .style('opacity', 1)
           .html(`
             <div class="tooltip-header">侧线信息</div>
             <div class="tooltip-content">
               <div><span class="label">标签:</span> ${s.label || '未命名'}</div>
               <div><span class="label">方向:</span> ${directionText}${styleText}</div>
               ${lengthText ? `<div><span class="label">${lengthText}</span></div>` : ''}
               ${s.stationId ? `<div><span class="label">关联车站:</span> ${s.stationId}</div>` : ''}
             </div>
           `)
           .style('left', `${event.pageX + 15}px`)
           .style('top', `${event.pageY - 28}px`);
       })
       .on('mouseout', function() {
         // Reset the siding lines
         d3.select(this).selectAll('line')
           .attr('stroke-width', 2);
         d3.select(props.tooltip.value).style('opacity', 0);
       });
     
     // Turnout
     sidingGroup.append('line')
       .attr('x1', startX).attr('y1', ySource)
       .attr('x2', turnoutX).attr('y2', yTarget)
       .attr('stroke', '#888')
       .attr('stroke-width', 2)
       .attr('stroke-dasharray', s.style === 'dashed' ? '4,2' : 'none');
       
     // Siding body
     sidingGroup.append('line')
       .attr('x1', turnoutX).attr('y1', yTarget)
       .attr('x2', endX).attr('y2', yTarget)
       .attr('stroke', '#888')
       .attr('stroke-width', 2)
       .attr('stroke-dasharray', s.style === 'dashed' ? '4,2' : 'none');
    
    if (s.label) {
      // 使用自定义文本偏移量或默认值，增加默认的垂直偏移量避免与站名重合
      const textOffsetX = s.textOffsetX !== undefined ? s.textOffsetX : 5;
      const textOffsetY = s.textOffsetY !== undefined ? s.textOffsetY : 35; // 增加垂直偏移量
      
      sidingGroup.append('text')
        .attr('x', endX + (textOffsetX * dir))
        .attr('y', yTarget + textOffsetY)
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