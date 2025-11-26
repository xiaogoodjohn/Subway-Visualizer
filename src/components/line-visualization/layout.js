// 布局计算工具函数
import * as d3 from 'd3';

export const calculateLayout = (data) => {
  if (!data) return {};

  const stationRadius = 15;
  const stationSpacing = 100;
  const yPosition = 150;
  const trackSpacing = 8;
  const width = (data.stations.filter(s => !s.hide).length * stationSpacing) + 200;
  const height = 300;

  const layoutConfig = { stationRadius, stationSpacing, yPosition, trackSpacing, width, height };

  const stationPositions = {};
  let visibleStationIndex = 0;
  
  data.stations.forEach((station) => {
    const col = station.column !== undefined ? station.column : visibleStationIndex;
    
    stationPositions[station.id] = {
      x: 100 + col * stationSpacing,
      y: yPosition + (station.yOffset || 0),
    };

    if (!station.hide) {
        if (station.column === undefined) visibleStationIndex++;
        else visibleStationIndex = Math.max(visibleStationIndex, col + 1);
    }
  });

  return { layoutConfig, stationPositions };
};

// 获取轨道在站点的 Y 轴位置
export const getTrackYAtStation = (stationId, direction, type, stationPositions, trackSpacing) => {
  const baseY = stationPositions[stationId]?.y || 0;
  if (type === 'single') return baseY;
  return direction === 'up' ? baseY - trackSpacing : baseY + trackSpacing;
};

// 获取视图状态键值
const getViewStateKey = (cityCode, lineCode) => {
  // 使用城市和线路信息生成唯一键值
  if (cityCode && lineCode) {
    return `subway_visualization_view_state_${cityCode}_${lineCode}`;
  }
  return 'subway_visualization_view_state';
};

// 恢复视图状态
const restoreViewState = (cityCode, lineCode) => {
  try {
    const savedState = sessionStorage.getItem(getViewStateKey(cityCode, lineCode));
    if (savedState) {
      const viewState = JSON.parse(savedState);
      
      // 检查状态是否过期（可选，比如超过1小时就不再恢复）
      const oneHour = 60 * 60 * 1000;
      if (Date.now() - viewState.timestamp < oneHour) {
        return {
          x: viewState.x,
          y: viewState.y,
          k: viewState.k
        };
      } else {
        // 状态过期，清除存储
        sessionStorage.removeItem(getViewStateKey(cityCode, lineCode));
      }
    }
  } catch (e) {
    console.warn('Failed to restore view state from sessionStorage:', e);
  }
  return null;
};

// 初始化 SVG 和缩放功能
export const initializeSVG = (svgContainer, layoutConfig, currentZoom, cityCode, lineCode) => {
  if (!svgContainer) return null;

  // 清除现有的 SVG
  d3.select(svgContainer).select('svg').remove();

  const svg = d3.select(svgContainer)
    .append('svg')
    .attr('width', '100%')
    .attr('height', '100%')
    .style('cursor', 'grab')
    // 性能优化：强制 GPU 加速并减少重绘
    .style('will-change', 'transform')
    .style('transform', 'translateZ(0)')
    .style('contain', 'layout style paint');

  // 添加定义元素，用于性能优化
  const defs = svg.append('defs');
  
  // 添加阴影滤镜定义，减少重复计算
  defs.append('filter')
    .attr('id', 'drop-shadow')
    .attr('height', '130%')
    .html(`
      <feGaussianBlur in="SourceAlpha" stdDeviation="3"/>
      <feOffset dx="0" dy="2" result="offsetblur"/>
      <feComponentTransfer>
        <feFuncA type="linear" slope="0.2"/>
      </feComponentTransfer>
      <feMerge>
        <feMergeNode/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    `);

  const mainGroup = svg.append('g')
    // 性能优化：减少重绘区域
    .style('contain', 'layout style paint');

  const zoom = d3.zoom()
    .scaleExtent([0.1, 4])
    .on('zoom', (event) => {
      mainGroup.attr('transform', event.transform);
      currentZoom.value = event.transform.k;
    });

  svg.call(zoom);

  // 尝试恢复保存的视图状态
  const savedViewState = restoreViewState(cityCode, lineCode);
  
  if (savedViewState) {
    // 如果有保存的视图状态，使用它
    const transform = d3.zoomIdentity.translate(savedViewState.x, savedViewState.y).scale(savedViewState.k);
    svg.call(zoom.transform, transform);
    currentZoom.value = savedViewState.k;
  } else {
    // 否则设置初始缩放和位置
    const containerWidth = svgContainer.clientWidth;
    const containerHeight = svgContainer.clientHeight;
    let targetScale = Math.min(containerWidth / layoutConfig.width, containerHeight / layoutConfig.height) * 0.9;
    const minReadableScale = 0.8;
    
    if (targetScale < minReadableScale) {
      targetScale = minReadableScale;
    }

    const initialX = (containerWidth - layoutConfig.width * targetScale) / 2;
    const initialY = (containerHeight - layoutConfig.height * targetScale) / 2;

    svg.call(zoom.transform, d3.zoomIdentity.translate(initialX, initialY).scale(targetScale));
    currentZoom.value = targetScale;
  }

  return { svg, mainGroup, zoom };
};