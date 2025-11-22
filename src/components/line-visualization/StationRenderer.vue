<template>
  <g ref="stationGroup"></g>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import * as d3 from 'd3';
import { getStatusColor } from './utils.js';

const props = defineProps({
  stations: {
    type: Array,
    required: true,
  },
  stationPositions: {
    type: Object,
    required: true,
  },
  tooltip: {
    type: Object,
    required: true,
  },
});

const stationGroup = ref(null);
const stationRadius = 15;

onMounted(() => {
  if (!stationGroup.value || !props.stations.length) return;

  const group = d3.select(stationGroup.value);
  const visibleStations = props.stations.filter(s => !s.hide);

  // --- Render Stations ---
  const stationGroupSelection = group.selectAll('g')
    .data(visibleStations)
    .enter()
    .append('g')
    .attr('class', 'interactive-element')
    .style('cursor', 'pointer')
    .attr('transform', d => `translate(${props.stationPositions[d.id].x}, ${props.stationPositions[d.id].y})`)
    .on('mouseover', function(event, d) {
      // 根据车站类型调整悬停效果
      if (d.type === 'ventilation_shaft') {
        d3.select(this).select('rect')
          .attr('x', -stationRadius - 3)
          .attr('y', -stationRadius - 3)
          .attr('width', (stationRadius + 3) * 2)
          .attr('height', (stationRadius + 3) * 2);
      } else {
        d3.select(this).select('circle').attr('r', stationRadius + 3); // Scale up
      }
      
      const stationTypeText = d.type === 'ventilation_shaft' ? '区间风井' : '车站';
      d3.select(props.tooltip.value)
        .style('opacity', 1)
        .html(`
          <div class="tooltip-header">${stationTypeText}信息</div>
          <div class="tooltip-content">
            <div><span class="label">名称:</span> ${d.name}</div>
            <div><span class="label">状态:</span> ${d.status}</div>
            ${d.note ? `<div><span class="label">备注:</span> ${d.note}</div>` : ''}
          </div>
        `)
        .style('left', `${event.pageX + 15}px`)
        .style('top', `${event.pageY - 28}px`);
    })
    .on('mouseout', function(d) {
      // 根据车站类型重置悬停效果
      if (d.type === 'ventilation_shaft') {
        d3.select(this).select('rect')
          .attr('x', -stationRadius)
          .attr('y', -stationRadius)
          .attr('width', stationRadius * 2)
          .attr('height', stationRadius * 2);
      } else {
        d3.select(this).select('circle').attr('r', stationRadius); // Reset size
      }
      d3.select(props.tooltip.value).style('opacity', 0);
    });

  // 根据车站类型渲染不同的形状
  stationGroupSelection.each(function(d) {
    const el = d3.select(this);
    
    if (d.type === 'ventilation_shaft') {
      // 区间风井用正方形渲染
      el.append('rect')
        .attr('x', -stationRadius)
        .attr('y', -stationRadius)
        .attr('width', stationRadius * 2)
        .attr('height', stationRadius * 2)
        .attr('fill', getStatusColor(d.status))
        .attr('stroke', '#fff')
        .attr('stroke-width', 2)
        .attr('rx', 2); // 稍微圆角
    } else {
      // 普通车站用圆形渲染
      el.append('circle')
        .attr('r', stationRadius)
        .attr('fill', getStatusColor(d.status))
        .attr('stroke', '#fff')
        .attr('stroke-width', 2);
    }
  });

  stationGroupSelection.append('text')
    .attr('y', 30)
    .attr('text-anchor', 'middle')
    .style('font-size', '12px')
    .style('fill', 'var(--fluent-text-primary)') // Use CSS variable for text color
    .text(d => d.name);
});
</script>

<style scoped>
/* 车站渲染器的样式 */
</style>