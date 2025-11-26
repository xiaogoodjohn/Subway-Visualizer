<template>
  <g ref="sidingContainer" class="sidings-container"></g>
</template>

<script setup>
import { ref, onMounted, watch, onBeforeUnmount } from 'vue';
import * as d3 from 'd3';
import { elementPool } from './ElementPool.js';
import { InteractionService } from './services/InteractionService.js';
import { TooltipService } from './services/TooltipService.js';

const props = defineProps({
  sidings: {
    type: Array,
    default: () => []
  },
  stationPositions: {
    type: Object,
    required: true
  },
  layoutConfig: {
    type: Object,
    required: true
  },
  tooltip: {
    type: Object,
    required: true
  },
  allStations: {
    type: Array,
    default: () => []
  }
});

const sidingContainer = ref(null);
let createdElements = [];
let container = null;

const renderSidings = () => {
  if (!sidingContainer.value || !props.sidings) return;
  
  container = d3.select(sidingContainer.value);
  container.selectAll('*').remove();
  
  // 清理之前创建的元素
  cleanup();
  
  props.sidings.forEach(s => {
    const sPos = props.stationPositions[s.stationId];
    if (!sPos) return;
    
    // 创建交互组
    const sidingGroup = InteractionService.createInteractiveGroup(container, 'siding-group');
    
    // 保存原始数据到元素上
    sidingGroup.datum(s);
    
    // 按照备份文件的简单逻辑
    const isWest = s.location === 'west';
    const dir = isWest ? -1 : 1;
    const startX = sPos.x + (s.offset || (isWest ? -40 : 40));
    const length = s.length || 40;
    const endX = startX + (length * dir);
    
    const ySource = s.fromTrack === 'up' ? (sPos.y - props.layoutConfig.trackSpacing) : (sPos.y + props.layoutConfig.trackSpacing);
    const yTargetOffset = s.direction === 'out-up' ? -20 : 20;
    const yTarget = ySource + yTargetOffset;
    
    const turnoutX = startX + (15 * dir);
    
    const sidingElements = [];
    
    // Turnout
    const turnoutLine = elementPool.acquire('line', sidingGroup);
    turnoutLine
      .attr('x1', startX).attr('y1', ySource)
      .attr('x2', turnoutX).attr('y2', yTarget)
      .attr('stroke', '#888')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', s.style === 'dashed' ? '4,2' : 'none');
    sidingElements.push(turnoutLine);
      
    // Siding body
    const bodyLine = elementPool.acquire('line', sidingGroup);
    bodyLine
      .attr('x1', turnoutX).attr('y1', yTarget)
      .attr('x2', endX).attr('y2', yTarget)
      .attr('stroke', '#888')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', s.style === 'dashed' ? '4,2' : 'none');
    sidingElements.push(bodyLine);
    
    if (s.label) {
      // 使用自定义文本偏移量或默认值，增加默认的垂直偏移量避免与站名重合
      const textOffsetX = s.textOffsetX !== undefined ? s.textOffsetX : 5;
      const textOffsetY = s.textOffsetY !== undefined ? s.textOffsetY : 35; // 增加垂直偏移量
      
      const textElement = elementPool.acquire('text', sidingGroup);
      textElement
        .attr('x', endX + (textOffsetX * dir))
        .attr('y', yTarget + textOffsetY)
        .attr('text-anchor', isWest ? 'end' : 'start')
        .style('font-size', '10px')
        .text(s.label);
      sidingElements.push(textElement);
    }
    
    // 保存创建的元素以便复用
    createdElements.push(...sidingElements);
  });
  
  // 设置交互事件
  setupInteractions();
};

const setupInteractions = () => {
  if (!container) return;
  
  // 使用交互服务设置事件委托
  InteractionService.setupEventDelegation(container, props.tooltip, { stations: props.allStations }, {
    elementType: 'siding',
    highlightCallback: (element, data) => {
      // 高亮侧线线条
      element.selectAll('line')
        .attr('stroke-width', 3);
    },
    unhighlightCallback: (element, data) => {
      // 重置侧线线条
      element.selectAll('line')
        .attr('stroke-width', 2);
    }
  });
};

const cleanup = () => {
  if (createdElements.length > 0) {
    // 按类型分组释放元素
    const lines = createdElements.filter(el => el.node().tagName === 'line');
    const texts = createdElements.filter(el => el.node().tagName === 'text');
    
    if (lines.length > 0) elementPool.releaseAll(lines, 'line');
    if (texts.length > 0) elementPool.releaseAll(texts, 'text');
    
    createdElements = [];
  }
};

onMounted(renderSidings);
watch(() => props.sidings, renderSidings, { deep: true });
watch(() => props.stationPositions, renderSidings, { deep: true });
onBeforeUnmount(cleanup);

// 暴露方法给父组件
defineExpose({
  render: renderSidings,
  cleanup
});
</script>

<style scoped>
/* 侧线渲染器的样式 */
</style>