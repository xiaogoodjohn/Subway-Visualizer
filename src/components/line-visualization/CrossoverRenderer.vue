<template>
  <g ref="crossoverContainer" class="crossovers-container"></g>
</template>

<script setup>
import { ref, onMounted, watch, onBeforeUnmount } from 'vue';
import * as d3 from 'd3';
import { elementPool } from './ElementPool.js';
import { InteractionService } from './services/InteractionService.js';
import { TooltipService } from './services/TooltipService.js';

const props = defineProps({
  crossovers: {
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

const crossoverContainer = ref(null);
let createdElements = [];
let container = null;

const renderCrossovers = () => {
  if (!crossoverContainer.value || !props.crossovers) return;
  
  container = d3.select(crossoverContainer.value);
  container.selectAll('*').remove();
  
  // 清理之前创建的元素
  cleanup();
  
  props.crossovers.forEach(c => {
    const sPos = props.stationPositions[c.stationId];
    if (!sPos) return;

    // 根据备份文件的逻辑：使用location确定位置，offset进行微调
    const xOffset = c.location === 'west' || c.location === 'entry' ? -40 : 40;
    const xCenter = sPos.x + xOffset + (c.offset || 0);
    
    const yUp = sPos.y - props.layoutConfig.trackSpacing;
    const yDown = sPos.y + props.layoutConfig.trackSpacing;

    // 创建交互组
    const crossoverGroup = InteractionService.createInteractiveGroup(container, 'crossover-group');
    
    // 保存原始数据到元素上
    crossoverGroup.datum(c);
    
    const path = d3.path();
    
    // 按照备份文件的逻辑：Up to Down (\) - "上行至下行"
    if (c.type === 'up-down' || c.type === 'double' || c.type === 1) {
        path.moveTo(xCenter - 6, yUp);
        path.lineTo(xCenter + 6, yDown);
    }

    // 按照备份文件的逻辑：Down to Up (/) - "下行至上行"  
    if (c.type === 'down-up' || c.type === 'double' || c.type === 1) {
        path.moveTo(xCenter - 6, yDown);
        path.lineTo(xCenter + 6, yUp);
    }

    const pathElement = elementPool.acquire('path', crossoverGroup);
    pathElement
      .attr('d', path.toString())
      .attr('stroke', '#666')
      .attr('stroke-width', 2)
      .attr('fill', 'none');
    
    createdElements.push(pathElement);
  });
  
  // 设置交互事件
  setupInteractions();
};

const setupInteractions = () => {
  if (!container) return;
  
  // 使用交互服务设置事件委托
  InteractionService.setupEventDelegation(container, props.tooltip, { stations: props.allStations }, {
    elementType: 'crossover',
    highlightCallback: (element, data) => {
      // 渡线的高亮效果：增加线条宽度
      element.select('path').attr('stroke-width', 3);
    },
    unhighlightCallback: (element, data) => {
      // 恢复原始线条宽度
      element.select('path').attr('stroke-width', 2);
    }
  });
};

const cleanup = () => {
  if (createdElements.length > 0) {
    elementPool.releaseAll(createdElements, 'path');
    createdElements = [];
  }
};

onMounted(renderCrossovers);
watch(() => props.crossovers, renderCrossovers, { deep: true });
watch(() => props.stationPositions, renderCrossovers, { deep: true });
onBeforeUnmount(cleanup);

// 暴露方法给父组件
defineExpose({
  render: renderCrossovers,
  cleanup
});
</script>

<style scoped>
/* 渡线渲染器的样式 */
</style>