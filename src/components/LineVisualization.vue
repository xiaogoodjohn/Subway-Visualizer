<template>
  <div ref="svgContainer" class="svg-container">
    <div ref="tooltip" class="tooltip" style="opacity: 0;"></div>
    
    <!-- City Logo (Top Right) -->
    <div class="logo-container glass-panel" v-if="logoUrl">
      <img :src="logoUrl" alt="City Logo" class="logo-image" />
    </div>

    <!-- Zoom Controls (Bottom Right) -->
    <div class="zoom-controls glass-panel">
      <button @click="zoomOut" class="zoom-btn">-</button>
      <span class="zoom-level">{{ Math.round(currentZoom * 100) }}%</span>
      <button @click="zoomIn" class="zoom-btn">+</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import * as d3 from 'd3';

const props = defineProps({
  data: {
    type: Object,
    required: true,
  },
  logoUrl: {
    type: String,
    default: '',
  },
});

const svgContainer = ref(null);
const tooltip = ref(null);
const currentZoom = ref(1);
let d3ZoomBehavior = null;
let d3SvgSelection = null;

const zoomIn = () => {
  if (d3SvgSelection && d3ZoomBehavior) {
    d3SvgSelection.transition().duration(300).call(d3ZoomBehavior.scaleBy, 1.2);
  }
};

const zoomOut = () => {
  if (d3SvgSelection && d3ZoomBehavior) {
    d3SvgSelection.transition().duration(300).call(d3ZoomBehavior.scaleBy, 0.8);
  }
};

// Helper function to check if a line is a loop/circle
const isLoopLine = (data) => {
  // A line is considered a loop if:
  // 1. It has at least 3 stations
  // 2. The first and last stations are connected by tunnels
  if (!data.stations || data.stations.length < 3) return false;
  
  const firstStation = data.stations[0];
  const lastStation = data.stations[data.stations.length - 1];
  
  // Check if there are tunnels connecting the last station back to the first
  const hasLoopConnection = data.tunnels.some(tunnel =>
    (tunnel.source === lastStation.id && tunnel.target === firstStation.id) ||
    (tunnel.target === lastStation.id && tunnel.source === firstStation.id)
  );
  
  return hasLoopConnection;
};

  // Function to draw loop indicators at both ends of the line
  const drawLoopIndicators = (g, data, stationPositions, getStatusColor, getTrackYAtStation, getTrackStyle, svg) => {
    if (!isLoopLine(data)) return;
    
    const stations = data.stations.filter(s => !s.hide);
    if (stations.length < 2) return;
    
    const firstStation = stations[0];
    const lastStation = stations[stations.length - 1];
    const firstPos = stationPositions[firstStation.id];
    const lastPos = stationPositions[lastStation.id];
    
    // Find the loop tunnels connecting last to first station
    const loopTunnels = data.tunnels.filter(tunnel =>
      (tunnel.source === lastStation.id && tunnel.target === firstStation.id) ||
      (tunnel.target === lastStation.id && tunnel.source === firstStation.id)
    );
    
    // Create a group for loop indicators
    const loopIndicatorGroup = g.append('g').attr('class', 'loop-indicators');
    
    // Get the defs element using D3
    const defs = svg.select('defs');
    
    // Process each loop tunnel to draw indicators at both ends
    loopTunnels.forEach(tunnel => {
      const isUp = tunnel.direction === 'up' || tunnel.direction === 'up&down';
      const yStart = getTrackYAtStation(tunnel.source, tunnel.direction, tunnel.type);
      const yEnd = getTrackYAtStation(tunnel.target, tunnel.direction, tunnel.type);
      
      // Draw loop indicator at the start (last station end)
      const startX = lastPos.x;
      const endXStart = lastPos.x + (isUp ? 60 : 60); // Extend beyond the last station
      
      // Draw loop indicator at the end (first station end)
      const endX = firstPos.x;
      const endXEnd = firstPos.x - (isUp ? 60 : 60); // Extend beyond the first station
      
      // Create gradients for fade effect
      const gradientIdStart = `loopGradientStart-${tunnel.id}`;
      const gradientIdEnd = `loopGradientEnd-${tunnel.id}`;
      
      // Remove existing gradients if they exist
      defs.select(`#${gradientIdStart}`).remove();
      defs.select(`#${gradientIdEnd}`).remove();
      
      // Gradient for start indicator (last station)
      const gradientStart = defs.append('linearGradient')
        .attr('id', gradientIdStart)
        .attr('gradientUnits', 'userSpaceOnUse')
        .attr('x1', startX)
        .attr('y1', yStart)
        .attr('x2', endXStart)
        .attr('y2', yStart);
      
      // Add color stops for fade effect (start)
      gradientStart.append('stop').attr('offset', '0%').attr('stop-color', getStatusColor(tunnel.status)).attr('stop-opacity', '1');
      gradientStart.append('stop').attr('offset', '70%').attr('stop-color', getStatusColor(tunnel.status)).attr('stop-opacity', '0.6');
      gradientStart.append('stop').attr('offset', '100%').attr('stop-color', getStatusColor(tunnel.status)).attr('stop-opacity', '0');
      
      // Gradient for end indicator (first station)
      const gradientEnd = defs.append('linearGradient')
        .attr('id', gradientIdEnd)
        .attr('gradientUnits', 'userSpaceOnUse')
        .attr('x1', endXEnd)
        .attr('y1', yEnd)
        .attr('x2', endX)
        .attr('y2', yEnd);
      
      // Add color stops for fade effect (end)
      gradientEnd.append('stop').attr('offset', '0%').attr('stop-color', getStatusColor(tunnel.status)).attr('stop-opacity', '0');
      gradientEnd.append('stop').attr('offset', '30%').attr('stop-color', getStatusColor(tunnel.status)).attr('stop-opacity', '0.6');
      gradientEnd.append('stop').attr('offset', '100%').attr('stop-color', getStatusColor(tunnel.status)).attr('stop-opacity', '1');
      
      // Draw the start indicator line (from last station outward)
      loopIndicatorGroup.append('line')
        .attr('x1', startX)
        .attr('y1', yStart)
        .attr('x2', endXStart)
        .attr('y2', yStart)
        .attr('stroke', `url(#${gradientIdStart})`)
        .attr('stroke-width', tunnel.type === 'single' ? 6 : 4)
        .attr('stroke-dasharray', getTrackStyle(tunnel.status));
      
      // Draw the end indicator line (from first station outward)
      loopIndicatorGroup.append('line')
        .attr('x1', endXEnd)
        .attr('y1', yEnd)
        .attr('x2', endX)
        .attr('y2', yEnd)
        .attr('stroke', `url(#${gradientIdEnd})`)
        .attr('stroke-width', tunnel.type === 'single' ? 6 : 4)
        .attr('stroke-dasharray', getTrackStyle(tunnel.status));
      
      // Add "环线" text labels
      const textOffsetY = isUp ? -20 : 20; // Position text above or below the line
      
      // Text at start (last station end)
      loopIndicatorGroup.append('text')
        .attr('x', endXStart)
        .attr('y', yStart + textOffsetY)
        .attr('text-anchor', 'middle')
        .style('font-size', '14px')
        .style('fill', getStatusColor(tunnel.status))
        .style('font-weight', 'bold')
        .text('环线');
      
      // Text at end (first station end)
      loopIndicatorGroup.append('text')
        .attr('x', endXEnd)
        .attr('y', yEnd + textOffsetY)
        .attr('text-anchor', 'middle')
        .style('font-size', '14px')
        .style('fill', getStatusColor(tunnel.status))
        .style('font-weight', 'bold')
        .text('环线');
    });
  };

const drawVisualization = () => {
  if (!svgContainer.value || !props.data) return;

  // Clear previous SVG
  d3.select(svgContainer.value).select('svg').remove();

  // --- Layout Configuration ---
  const stationRadius = 15;
  const stationSpacing = 100; // Horizontal distance between stations
  const yPosition = 150; // Vertical position of the main line
  const trackSpacing = 8; // Vertical distance between up and down tracks
  const width = (props.data.stations.filter(s => !s.hide).length * stationSpacing) + 200;
  const height = 300;

  const svg = d3.select(svgContainer.value)
    .append('svg')
    .attr('width', '100%')
    .attr('height', '100%')
    .style('cursor', 'grab');

  // Add defs for markers (arrowheads etc if needed)
  const defs = svg.append('defs');

  const g = svg.append('g'); // Main container for zoom/pan

  // --- Set up Zoom/Pan ---
  const zoom = d3.zoom()
    .scaleExtent([0.1, 4])
    .on('zoom', (event) => {
      g.attr('transform', event.transform);
      currentZoom.value = event.transform.k;
    });
  
  d3ZoomBehavior = zoom;
  d3SvgSelection = svg;

  svg.call(zoom);

  // Initial Fit
  const containerWidth = svgContainer.value.clientWidth;
  const containerHeight = svgContainer.value.clientHeight;
  // Custom initial fit: Not full width, but a reasonable view
  // Let's aim for a scale that shows a good portion but isn't tiny
  let targetScale = Math.min(containerWidth / width, containerHeight / height) * 0.9;
  
  // If the calculated scale is too small (line is very long), clamp it to a minimum readable size
  // and center on the middle of the line
  const minReadableScale = 0.8;
  
  if (targetScale < minReadableScale) {
    targetScale = minReadableScale;
  }

  const initialX = (containerWidth - width * targetScale) / 2;
  const initialY = (containerHeight - height * targetScale) / 2;

  svg.call(zoom.transform, d3.zoomIdentity.translate(initialX, initialY).scale(targetScale));
  currentZoom.value = targetScale;

  // --- Status & Style Config ---
  const getStatusColor = (status) => {
    const map = {
      // Operational
      '已开通': '#107C10', // Green
      '运营': '#107C10',
      '运营中': '#107C10',
      
      // Construction - Late Stage
      '试运行': '#7CBB00', // Light Green
      '设备安装': '#00B7C3', // Teal
      '装修': '#0078D4', // Blue
      '铺轨': '#0078D4',
      
      // Construction - Mid Stage
      '已贯通': '#0078D4',
      '土方&主体施工': '#FFB900', // Yellow
      '盾构施工中': '#FFB900',
      '架梁': '#FFB900',
      '隧道施工': '#FFB900',
      '建设中': '#FFB900',
      
      // Construction - Early Stage
      '附属结构施工': '#FF8C00', // Orange
      '围护施工': '#F7630C', // Orange-Red
      '桩基施工': '#F7630C',
      '已下井': '#CA5010',
      '已进场': '#DA3B01',

      // Suspended / Planning
      '改造中': '#D13438', // Red
      '停运改造': '#D13438',
      '暂缓开通': '#D13438',
      '未施工': '#888888', // Grey
      '规划中': '#888888',
    };
    return map[status] || '#888888';
  };

  const getTrackStyle = (status) => {
    // Solid for operational or fully physically complete (connected/track laid)
    const solidStatuses = ['已开通', '运营', '运营中', '试运行', '铺轨', '已贯通', '装修', '设备安装', '停运改造', '暂缓开通'];
    if (solidStatuses.includes(status)) {
      return 'none';
    }
    // Dashed for ongoing structural work
    return '5,5';
  };

  // --- Layout Engine ---
  const stationPositions = {};
  // Separate index for auto-placement if columns aren't provided
  let visibleStationIndex = 0;
  
  props.data.stations.forEach((station) => {
    if (!station.hide) {
      const col = station.column !== undefined ? station.column : visibleStationIndex;
      stationPositions[station.id] = {
        x: 100 + col * stationSpacing,
        y: yPosition + (station.yOffset || 0),
      };
      if (station.column === undefined) visibleStationIndex++;
      else visibleStationIndex = Math.max(visibleStationIndex, col + 1);
    }
  });

  // --- Helpers ---
  const getStationPos = (id) => stationPositions[id] || { x: 0, y: 0 };

  // Determine track Y offset based on direction and track type
  const getTrackYAtStation = (stationId, direction, type) => {
    const baseY = getStationPos(stationId).y;
    if (type === 'single') return baseY; // Single track always at center
    return direction === 'up' ? baseY - trackSpacing : baseY + trackSpacing;
  };

  // --- 1. Render Tunnels (Tracks) ---
  const tunnelGroup = g.append('g').attr('class', 'tunnels')
    .selectAll('g')
    .data(props.data.tunnels)
    .enter()
    .append('g')
    .attr('class', 'interactive-element')
    .style('cursor', 'pointer')
    .on('mouseover', function(event, d) {
      d3.select(this).select('.main-track').attr('stroke-width', d.type === 'single' ? 10 : 6);
      const directionText = d.direction === 'up&down' ? '上下行' : (d.direction === 'up' ? '上行' : '下行');
      d3.select(tooltip.value).style('opacity', 1)
        .html(`
          <div class="tooltip-header">区间信息</div>
          <div class="tooltip-content">
            <div><span class="label">区间:</span> ${d.source} - ${d.target}</div>
            <div><span class="label">类型:</span> ${d.type === 'single' ? '单线' : '双线'}</div>
            <div><span class="label">方向:</span> ${directionText}</div>
            <div><span class="label">状态:</span> ${d.status}</div>
          </div>
        `)
        .style('left', `${event.pageX + 15}px`)
        .style('top', `${event.pageY - 28}px`);
    })
    .on('mouseout', function() {
      const d = d3.select(this).datum();
      d3.select(this).select('.main-track').attr('stroke-width', d.type === 'single' ? 8 : 4);
      d3.select(tooltip.value).style('opacity', 0);
    });

  // Draw Track Lines
  tunnelGroup.each(function(d) {
    const el = d3.select(this);
    const sPos = getStationPos(d.source);
    const tPos = getStationPos(d.target);
    
    // Calculate Y for both ends to allow diagonal lines (e.g. branch connections)
    const y1 = getTrackYAtStation(d.source, d.direction, d.type);
    const y2 = getTrackYAtStation(d.target, d.direction, d.type);

    // Background (bed)
    el.append('line')
      .attr('x1', sPos.x).attr('y1', y1)
      .attr('x2', tPos.x).attr('y2', y2)
      .attr('stroke', '#e0e0e0')
      .attr('stroke-width', 4);

    // Actual Track (with status color and dash)
    el.append('line')
      .attr('class', 'main-track')
      .attr('x1', sPos.x).attr('y1', y1)
      .attr('x2', tPos.x).attr('y2', y2)
      .attr('stroke', getStatusColor(d.status))
      .attr('stroke-width', d.type === 'single' ? 8 : 4) // Thicker for single track
      .attr('stroke-dasharray', getTrackStyle(d.status));
  });

  // --- Render Loop Connection (Curved line from last station back to first) ---
  // Check if this is a loop line and render special curved connections
  if (isLoopLine(props.data)) {
    // Draw loop indicators at both ends instead of connecting lines
    drawLoopIndicators(g, props.data, stationPositions, getStatusColor, getTrackYAtStation, getTrackStyle, svg);
  }

  // --- 1.5. Render Tail Tracks (Stub tracks for crossovers at terminals) ---
  // If a crossover exists but no tunnel connects to it from that direction, draw a stub.
  if (props.data.crossovers) {
    const tailGroup = g.append('g').attr('class', 'tails');
    props.data.crossovers.forEach(c => {
        const sPos = getStationPos(c.stationId);
        if (!sPos.x) return;
        
        const isWest = c.location === 'west' || c.location === 'entry';
        const offset = isWest ? -60 : 60; // Extend past the crossover point
        const xEnd = sPos.x + offset;
        
        // Check if we need to draw tracks.
        // Simplified logic: Just draw "main tracks" under the crossover area
        // assuming the crossover connects these main tracks.
        
        const yUp = sPos.y - trackSpacing;
        const yDown = sPos.y + trackSpacing;

        // Draw top track stub
        tailGroup.append('line')
            .attr('x1', sPos.x)
            .attr('y1', yUp)
            .attr('x2', xEnd)
            .attr('y2', yUp)
            .attr('stroke', '#ccc') // Default grey for stubs
            .attr('stroke-width', 4)
            .attr('stroke-dasharray', '5,5');

        // Draw bottom track stub
        tailGroup.append('line')
            .attr('x1', sPos.x)
            .attr('y1', yDown)
            .attr('x2', xEnd)
            .attr('y2', yDown)
            .attr('stroke', '#ccc')
            .attr('stroke-width', 4)
            .attr('stroke-dasharray', '5,5');
    });
  }

  // --- 2. Render Crossovers (渡线) ---
  if (props.data.crossovers) {
    const crossoverGroup = g.append('g').attr('class', 'crossovers');
    
    props.data.crossovers.forEach(c => {
      const sPos = getStationPos(c.stationId);
      if (!sPos.x) return;

      // Determine position: left (before station) or right (after station)
      // Default interval length is stationSpacing (150).
      // Let's place crossover at +/- 40px from station center.
      const xOffset = c.location === 'west' || c.location === 'entry' ? -40 : 40;
      const xCenter = sPos.x + xOffset;
      
      const yUp = sPos.y - trackSpacing;
      const yDown = sPos.y + trackSpacing;

      const path = d3.path();
      // Simple X or Slash crossover
      path.moveTo(xCenter - 10, yUp);
      path.lineTo(xCenter + 10, yDown);
      
      // If it's a double crossover (X shape), add the other line
      if (c.type === 'double' || c.type === 1) { // Assuming type 1 is scissors/X for now
         path.moveTo(xCenter + 10, yUp);
         path.lineTo(xCenter - 10, yDown);
      }

      crossoverGroup.append('path')
        .attr('d', path.toString())
        .attr('stroke', '#666')
        .attr('stroke-width', 2)
        .attr('fill', 'none')
        .attr('class', 'interactive-element')
        .style('cursor', 'pointer')
        .on('mouseover', (event) => {
           d3.select(tooltip.value).style('opacity', 1)
            .html(`<div class="tooltip-header">渡线/折返线</div><div>${c.stationId} ${c.location === 'exit' ? '东侧' : '西侧'}</div>`)
            .style('left', `${event.pageX + 15}px`).style('top', `${event.pageY - 28}px`);
        })
        .on('mouseout', () => d3.select(tooltip.value).style('opacity', 0));
    });
  }

  // --- 3. Render Depots (车辆段) ---
  if (props.data.depots) {
    const depotGroup = g.append('g').attr('class', 'depots');
    
    props.data.depots.forEach(d => {
      const sPos = getStationPos(d.connectionTargetId);
      if (!sPos.x) return;

      // Draw a branch line out
      const branchX = sPos.x + (d.offset || 60); // Connect after the station by default
      const branchY = sPos.y; // Connect from main line level
      const depotY = sPos.y + (d.yOffset || 60); // Depot is usually 'off' the main line
      const depotX = branchX + 40;

      // Connection Line
      depotGroup.append('path')
        .attr('d', `M${branchX},${branchY + trackSpacing} L${branchX},${depotY} L${depotX},${depotY}`)
        .attr('stroke', '#888')
        .attr('stroke-width', 2)
        .attr('fill', 'none')
        .attr('stroke-dasharray', '4,2');

      // Depot Box
      depotGroup.append('rect')
        .attr('x', depotX)
        .attr('y', depotY - 15)
        .attr('width', 80)
        .attr('height', 30)
        .attr('fill', '#eee')
        .attr('stroke', '#666')
        .attr('rx', 4)
        .attr('class', 'interactive-element')
        .style('cursor', 'pointer')
        .on('mouseover', (event) => {
            d3.select(tooltip.value).style('opacity', 1)
            .html(`
                <div class="tooltip-header">车辆基地</div>
                <div class="tooltip-content">
                    <div><span class="label">名称:</span> ${d.name}</div>
                    <div><span class="label">状态:</span> ${d.status}</div>
                </div>
            `)
            .style('left', `${event.pageX + 15}px`).style('top', `${event.pageY - 28}px`);
        })
        .on('mouseout', () => d3.select(tooltip.value).style('opacity', 0));

      // Depot Text
      depotGroup.append('text')
        .attr('x', depotX + 40)
        .attr('y', depotY + 5)
        .attr('text-anchor', 'middle')
        .style('font-size', '10px')
        .style('pointer-events', 'none')
        .text(d.name);
    });
  }

  // --- Render Stations ---
  const stationGroup = g.append('g') // Append to the main 'g'
    .selectAll('g')
    .data(props.data.stations.filter(s => !s.hide))
    .enter()
    .append('g')
    .attr('class', 'interactive-element')
    .style('cursor', 'pointer')
    .attr('transform', d => `translate(${stationPositions[d.id].x}, ${stationPositions[d.id].y})`)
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
      d3.select(tooltip.value)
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
      d3.select(tooltip.value).style('opacity', 0);
    });

  // 根据车站类型渲染不同的形状
  stationGroup.each(function(d) {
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

  stationGroup.append('text')
    .attr('y', 30)
    .attr('text-anchor', 'middle')
    .style('font-size', '12px')
    .style('fill', 'var(--fluent-text-primary)') // Use CSS variable for text color
    .text(d => d.name);
};

onMounted(drawVisualization);
watch(() => props.data, drawVisualization, { deep: true });
</script>

<style scoped>
.svg-container {
  width: 100%;
  height: 100%;
  overflow: hidden;
  position: relative;
  cursor: grab;
}


.svg-container:active {
  cursor: grabbing;
}

.tooltip {
  position: absolute;
  text-align: left;
  padding: 12px;
  font-family: 'Segoe UI Variable', 'Segoe UI', sans-serif;
  font-size: 12px;
  background: var(--fluent-surface); /* Use variable for theme awareness */
  backdrop-filter: blur(20px) saturate(125%);
  -webkit-backdrop-filter: blur(20px) saturate(125%);
  border: 1px solid rgba(255, 255, 255, 0.5);
  box-shadow: var(--depth-shadow-hover);
  border-radius: var(--radius-sm);
  pointer-events: none;
  transition: opacity 0.2s var(--motion-spring);
  z-index: 1000;
  min-width: 120px;
}

/* Deep selectors for tooltip HTML content injected via D3 */
:deep(.tooltip-header) {
  font-weight: 600;
  margin-bottom: 8px;
  color: var(--fluent-text-primary);
  border-bottom: 1px solid var(--fluent-border);
  padding-bottom: 4px;
}

:deep(.tooltip-content) {
  color: var(--fluent-text-secondary);
}

:deep(.label) {
  color: var(--fluent-text-secondary);
  margin-right: 8px;
}

.glass-panel {
  background: var(--fluent-surface);
  backdrop-filter: blur(20px) saturate(125%);
  -webkit-backdrop-filter: blur(20px) saturate(125%);
  border: 1px solid rgba(255, 255, 255, 0.5);
  box-shadow: var(--depth-shadow-rest);
}

.logo-container {
  position: absolute;
  top: 20px;
  right: 20px;
  padding: 8px 16px;
  border-radius: var(--radius-lg);
  pointer-events: none; /* Allow clicking through if needed, or remove to make selectable */
  z-index: 10;
  /* Ensure logo background is always white regardless of theme */
  background: #ffffff !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  border: 1px solid rgba(0, 0, 0, 0.1) !important;
}

.logo-image {
  height: 32px;
  width: auto;
  display: block;
}

.zoom-controls {
  position: absolute;
  bottom: 20px;
  right: 20px;
  display: flex;
  align-items: center;
  padding: 4px;
  border-radius: var(--radius-lg);
  gap: 8px;
  z-index: 10;
}

.zoom-btn {
  background: transparent;
  border: none;
  color: var(--fluent-text-primary);
  width: 32px;
  height: 32px;
  border-radius: var(--radius-sm);
  cursor: pointer;
  font-size: 1.2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s;
}

.zoom-btn:hover {
  background-color: rgba(0, 0, 0, 0.05);
}

.zoom-level {
  font-variant-numeric: tabular-nums;
  min-width: 40px;
  text-align: center;
  font-size: 0.9rem;
  color: var(--fluent-text-secondary);
}
</style>