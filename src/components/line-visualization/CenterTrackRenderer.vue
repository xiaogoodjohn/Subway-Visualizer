<template>
  <g ref="centerTrackContainer" class="center-tracks-container"></g>
</template>

<script setup>
import { ref, onMounted, watch, onBeforeUnmount } from 'vue';
import * as d3 from 'd3';
import { elementPool } from './ElementPool.js';
import { InteractionService } from './services/InteractionService.js';
import { TooltipService } from './services/TooltipService.js';
import { StatusColorService } from './services/StatusColorService.js';

const props = defineProps({
  centerTracks: {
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

const centerTrackContainer = ref(null);
let createdElements = [];
let container = null;

const renderCenterTracks = () => {
  if (!centerTrackContainer.value || !props.centerTracks) return;
  
  container = d3.select(centerTrackContainer.value);
  container.selectAll('*').remove();
  
  // 清理之前创建的元素
  cleanup();
  
  props.centerTracks.forEach(ct => {
    const sPos = props.stationPositions[ct.stationId];
    if (!sPos) return;
    
    // 创建交互组
    const centerTrackGroup = InteractionService.createInteractiveGroup(container, 'center-track-group');
    
    // 保存原始数据到元素上
    centerTrackGroup.datum(ct);
    
    const isWest = ct.location === 'west';
    const dir = isWest ? -1 : 1;
    const startX = sPos.x + (ct.offset || (isWest ? -50 : 50));
    const length = ct.length || 60;
    const endX = startX + (length * dir);
    
    const yUp = sPos.y - props.layoutConfig.trackSpacing;
    const yDown = sPos.y + props.layoutConfig.trackSpacing;
    const yCenter = sPos.y;

    // 按照备份文件的逻辑：Draw connections (Turnouts)
    const turnoutLength = 20;
    const connectionX = startX + (turnoutLength * dir);

    const trackElements = [];

    if (ct.type === 'double-stub-return') {
      // 新类型：在double-stub基础上，两条引出线再斜45度向东引回各自的正线
      const yCenterUp = yCenter - 3;
      const yCenterDown = yCenter + 3;
      
      // Up track branch to center-up
      const line1 = elementPool.acquire('line', centerTrackGroup);
      line1
        .attr('data-original-width', 2)
        .attr('x1', startX).attr('y1', yUp)
        .attr('x2', connectionX).attr('y2', yCenterUp)
        .attr('stroke', StatusColorService.getStatusColor('运营中')).attr('stroke-width', 2);
      trackElements.push(line1);
        
      // Down track branch to center-down
      const line2 = elementPool.acquire('line', centerTrackGroup);
      line2
        .attr('data-original-width', 2)
        .attr('x1', startX).attr('y1', yDown)
        .attr('x2', connectionX).attr('y2', yCenterDown)
        .attr('stroke', StatusColorService.getStatusColor('运营中')).attr('stroke-width', 2);
      trackElements.push(line2);
        
      // Center Bodies
      const line3 = elementPool.acquire('line', centerTrackGroup);
      line3
        .attr('data-original-width', 2)
        .attr('x1', connectionX).attr('y1', yCenterUp)
        .attr('x2', endX).attr('y2', yCenterUp)
        .attr('stroke', StatusColorService.getStatusColor('运营中')).attr('stroke-width', 2);
      trackElements.push(line3);
        
      const line4 = elementPool.acquire('line', centerTrackGroup);
      line4
        .attr('data-original-width', 2)
        .attr('x1', connectionX).attr('y1', yCenterDown)
        .attr('x2', endX).attr('y2', yCenterDown)
        .attr('stroke', StatusColorService.getStatusColor('运营中')).attr('stroke-width', 2);
      trackElements.push(line4);
        
      // Scissors crossover between center tracks
      const xXStart = connectionX + (5 * dir);
      const xXEnd = connectionX + (25 * dir);
      
      const line5 = elementPool.acquire('line', centerTrackGroup);
      line5
        .attr('data-original-width', 1)
        .attr('x1', xXStart).attr('y1', yCenterUp)
        .attr('x2', xXEnd).attr('y2', yCenterDown)
        .attr('stroke', StatusColorService.getStatusColor('运营中')).attr('stroke-width', 1);
      trackElements.push(line5);
        
      const line6 = elementPool.acquire('line', centerTrackGroup);
      line6
        .attr('data-original-width', 1)
        .attr('x1', xXStart).attr('y1', yCenterDown)
        .attr('x2', xXEnd).attr('y2', yCenterUp)
        .attr('stroke', StatusColorService.getStatusColor('运营中')).attr('stroke-width', 1);
      trackElements.push(line6);
        
      // 新增：从中心轨道末端斜45度向东引回各自的正线
      const returnStartX = endX;
      const returnEndX = endX + (30 * dir);
      
      const line7 = elementPool.acquire('line', centerTrackGroup);
      line7
        .attr('data-original-width', 2)
        .attr('x1', returnStartX).attr('y1', yCenterUp)
        .attr('x2', returnEndX).attr('y2', yUp)
        .attr('stroke', StatusColorService.getStatusColor('运营中')).attr('stroke-width', 2);
      trackElements.push(line7);
        
      const line8 = elementPool.acquire('line', centerTrackGroup);
      line8
        .attr('data-original-width', 2)
        .attr('x1', returnStartX).attr('y1', yCenterDown)
        .attr('x2', returnEndX).attr('y2', yDown)
        .attr('stroke', StatusColorService.getStatusColor('运营中')).attr('stroke-width', 2);
      trackElements.push(line8);
        
    } else if (ct.type === 'double-stub') {
      // 按照备份文件：Double stub: Two center tracks branching from up/down respectively
      const yCenterUp = yCenter - 3;
      const yCenterDown = yCenter + 3;
      
      // Up track branch to center-up
      const line1 = elementPool.acquire('line', centerTrackGroup);
      line1
        .attr('data-original-width', 2)
        .attr('x1', startX).attr('y1', yUp)
        .attr('x2', connectionX).attr('y2', yCenterUp)
        .attr('stroke', StatusColorService.getStatusColor('运营中')).attr('stroke-width', 2);
      trackElements.push(line1);
        
      // Down track branch to center-down
      const line2 = elementPool.acquire('line', centerTrackGroup);
      line2
        .attr('data-original-width', 2)
        .attr('x1', startX).attr('y1', yDown)
        .attr('x2', connectionX).attr('y2', yCenterDown)
        .attr('stroke', StatusColorService.getStatusColor('运营中')).attr('stroke-width', 2);
      trackElements.push(line2);
        
      // Center Bodies
      const line3 = elementPool.acquire('line', centerTrackGroup);
      line3
        .attr('data-original-width', 2)
        .attr('x1', connectionX).attr('y1', yCenterUp)
        .attr('x2', endX).attr('y2', yCenterUp)
        .attr('stroke', StatusColorService.getStatusColor('运营中')).attr('stroke-width', 2);
      trackElements.push(line3);
        
      const line4 = elementPool.acquire('line', centerTrackGroup);
      line4
        .attr('data-original-width', 2)
        .attr('x1', connectionX).attr('y1', yCenterDown)
        .attr('x2', endX).attr('y2', yCenterDown)
        .attr('stroke', StatusColorService.getStatusColor('运营中')).attr('stroke-width', 2);
      trackElements.push(line4);
        
      // 按照备份文件：Scissors crossover between center tracks
      const xXStart = connectionX + (5 * dir);
      const xXEnd = connectionX + (25 * dir);
      
      const line5 = elementPool.acquire('line', centerTrackGroup);
      line5
        .attr('data-original-width', 1)
        .attr('x1', xXStart).attr('y1', yCenterUp)
        .attr('x2', xXEnd).attr('y2', yCenterDown)
        .attr('stroke', StatusColorService.getStatusColor('运营中')).attr('stroke-width', 1);
      trackElements.push(line5);
        
      const line6 = elementPool.acquire('line', centerTrackGroup);
      line6
        .attr('data-original-width', 1)
        .attr('x1', xXStart).attr('y1', yCenterDown)
        .attr('x2', xXEnd).attr('y2', yCenterUp)
        .attr('stroke', StatusColorService.getStatusColor('运营中')).attr('stroke-width', 1);
      trackElements.push(line6);

    } else {
      // 按照备份文件：Standard Single Center Track (Parking/Turnback)
      // Connection from Up
      const line1 = elementPool.acquire('line', centerTrackGroup);
      line1
        .attr('data-original-width', 2)
        .attr('x1', startX)
        .attr('y1', yUp)
        .attr('x2', connectionX)
        .attr('y2', yCenter)
        .attr('stroke', StatusColorService.getStatusColor('运营中'))
        .attr('stroke-width', 2);
      trackElements.push(line1);

      // Connection from Down
      const line2 = elementPool.acquire('line', centerTrackGroup);
      line2
        .attr('data-original-width', 2)
        .attr('x1', startX)
        .attr('y1', yDown)
        .attr('x2', connectionX)
        .attr('y2', yCenter)
        .attr('stroke', StatusColorService.getStatusColor('运营中'))
        .attr('stroke-width', 2);
      trackElements.push(line2);
        
      // Center Track Body
      const line3 = elementPool.acquire('line', centerTrackGroup);
      line3
        .attr('data-original-width', 2)
        .attr('x1', connectionX)
        .attr('y1', yCenter)
        .attr('x2', endX)
        .attr('y2', yCenter)
        .attr('stroke', StatusColorService.getStatusColor('运营中'))
        .attr('stroke-width', 2);
      trackElements.push(line3);

      // 按照备份文件：If it's a "through" track (returns to main lines), draw the return connections
      if (ct.type === 'through') {
        const returnStart = endX;
        const returnEnd = endX + (turnoutLength * dir);
        
        const line4 = elementPool.acquire('line', centerTrackGroup);
        line4
          .attr('data-original-width', 2)
          .attr('x1', returnStart).attr('y1', yCenter)
          .attr('x2', returnEnd).attr('y2', yUp)
          .attr('stroke', StatusColorService.getStatusColor('运营中')).attr('stroke-width', 2);
        trackElements.push(line4);
          
        const line5 = elementPool.acquire('line', centerTrackGroup);
        line5
          .attr('data-original-width', 2)
          .attr('x1', returnStart).attr('y1', yCenter)
          .attr('x2', returnEnd).attr('y2', yDown)
          .attr('stroke', StatusColorService.getStatusColor('运营中')).attr('stroke-width', 2);
        trackElements.push(line5);
      }
    }
    
    // 保存创建的元素以便复用
    createdElements.push(...trackElements);
  });
  
  // 设置交互事件
  setupInteractions();
};

const setupInteractions = () => {
  if (!container) return;
  
  // 使用交互服务设置事件委托
  InteractionService.setupEventDelegation(container, props.tooltip, { stations: props.allStations }, {
    elementType: 'center-track',
    highlightCallback: (element, data) => {
      // 高亮中心轨道线条
      element.selectAll('line').attr('stroke-width', 3);
    },
    unhighlightCallback: (element, data) => {
      // 重置线条宽度
      element.selectAll('line').attr('stroke-width', (d, i, nodes) => {
        const originalWidth = d3.select(nodes[i]).attr('data-original-width') || 2;
        return originalWidth;
      });
    }
  });
};

const cleanup = () => {
  if (createdElements.length > 0) {
    elementPool.releaseAll(createdElements, 'line');
    createdElements = [];
  }
};

onMounted(renderCenterTracks);
watch(() => props.centerTracks, renderCenterTracks, { deep: true });
watch(() => props.stationPositions, renderCenterTracks, { deep: true });
onBeforeUnmount(cleanup);

// 暴露方法给父组件
defineExpose({
  render: renderCenterTracks,
  cleanup
});
</script>

<style scoped>
/* 中心轨道渲染器的样式 */
</style>