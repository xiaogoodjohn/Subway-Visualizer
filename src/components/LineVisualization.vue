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
import TunnelRenderer from './line-visualization/TunnelRenderer.vue';
import StationRenderer from './line-visualization/StationRenderer.vue';
import CrossoverRenderer from './line-visualization/CrossoverRenderer.vue';
import DepotRenderer from './line-visualization/DepotRenderer.vue';
import LoopIndicatorRenderer from './line-visualization/LoopIndicatorRenderer.vue';
import TailTrackRenderer from './line-visualization/TailTrackRenderer.vue';
import { getStatusColor, getTrackStyle, isLoopLine } from './line-visualization/utils.js';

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

  // --- Layout Engine ---
  const stationPositions = {};
  // Separate index for auto-placement if columns aren't provided
  let visibleStationIndex = 0;
  
  // First pass: Calculate positions for ALL stations, including hidden ones
  // This is crucial for anchoring infrastructure to hidden stations (like tail tracks)
  props.data.stations.forEach((station) => {
    // If column is provided, use it. Otherwise use the counter.
    // Note: For hidden stations without explicit columns, we might need a strategy.
    // Ideally, hidden stations used for anchors should have columns or rely on relative offsets from visible ones.
    const col = station.column !== undefined ? station.column : visibleStationIndex;
    
    stationPositions[station.id] = {
      x: 100 + col * stationSpacing,
      y: yPosition + (station.yOffset || 0),
    };

    // Only increment auto-index for visible stations to keep spacing tight?
    // Or increment for all? Let's increment for visible only to avoid gaps if hidden ones are inserted in between?
    // Actually, if a station is hidden, it shouldn't take up "visual space" in the line sequence usually,
    // unless it's a gap.
    // BUT, if we manually assign columns (which we do for line1), we rely on that.
    
    if (!station.hide) {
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

  // --- Render all visualization components ---
  // Note: In a full implementation, these would be Vue components rendered in the template
  // For now, we'll keep the D3 rendering approach but organize it better
  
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
    // Create a group for loop indicators
    const loopIndicatorGroup = g.append('g').attr('class', 'loop-indicators');
    
    // Get the defs element using D3
    const defs = svg.select('defs');
    
    const stations = props.data.stations.filter(s => !s.hide);
    if (stations.length >= 2) {
      const firstStation = stations[0];
      const lastStation = stations[stations.length - 1];
      const firstPos = stationPositions[firstStation.id];
      const lastPos = stationPositions[lastStation.id];
      
      // Find the loop tunnels connecting last to first station
      const loopTunnels = props.data.tunnels.filter(tunnel =>
        (tunnel.source === lastStation.id && tunnel.target === firstStation.id) ||
        (tunnel.target === lastStation.id && tunnel.source === firstStation.id)
      );
      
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
    }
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
      const xCenter = sPos.x + xOffset + (c.offset || 0);
      
      const yUp = sPos.y - trackSpacing;
      const yDown = sPos.y + trackSpacing;

      const path = d3.path();
      
      // Up to Down (\) - "上行至下行" (Top-Left to Bottom-Right)
      if (c.type === 'up-down' || c.type === 'double' || c.type === 1) {
          path.moveTo(xCenter - 10, yUp);
          path.lineTo(xCenter + 10, yDown);
      }

      // Down to Up (/) - "下行至上行" (Bottom-Left to Top-Right)
      if (c.type === 'down-up' || c.type === 'double' || c.type === 1) {
          path.moveTo(xCenter - 10, yDown);
          path.lineTo(xCenter + 10, yUp);
      }
      
      // Single Slip / Special types could be added here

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

  // --- 2.5 Render Center Tracks (Parking/Turnback) ---
  if (props.data.centerTracks) {
    const centerGroup = g.append('g').attr('class', 'center-tracks');
    props.data.centerTracks.forEach(ct => {
      const sPos = getStationPos(ct.stationId);
      if (!sPos.x) return;
      
      const isWest = ct.location === 'west';
      const dir = isWest ? -1 : 1;
      const startX = sPos.x + (ct.offset || (isWest ? -50 : 50));
      const length = ct.length || 60;
      const endX = startX + (length * dir);
      
      const yUp = sPos.y - trackSpacing;
      const yDown = sPos.y + trackSpacing;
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
          centerGroup.append('line')
            .attr('x1', startX).attr('y1', yUp)
            .attr('x2', connectionX).attr('y2', yCenterUp)
            .attr('stroke', getStatusColor('运营中')).attr('stroke-width', 2);
            
          // Down track branch to center-down
          centerGroup.append('line')
            .attr('x1', startX).attr('y1', yDown)
            .attr('x2', connectionX).attr('y2', yCenterDown)
            .attr('stroke', getStatusColor('运营中')).attr('stroke-width', 2);
            
          // Center Bodies
          centerGroup.append('line')
            .attr('x1', connectionX).attr('y1', yCenterUp)
            .attr('x2', endX).attr('y2', yCenterUp)
            .attr('stroke', getStatusColor('运营中')).attr('stroke-width', 2);
            
          centerGroup.append('line')
            .attr('x1', connectionX).attr('y1', yCenterDown)
            .attr('x2', endX).attr('y2', yCenterDown)
            .attr('stroke', getStatusColor('运营中')).attr('stroke-width', 2);
            
          // Scissors crossover between center tracks
          // User requested: "靠近从正线引出一侧一点" (Closer to the turnout side)
          // connectionX is the end of the turnout (where parallel tracks start).
          // Let's start the X crossover closer to connectionX.
          
          const xXStart = connectionX + (5 * dir);
          const xXEnd = connectionX + (25 * dir);
          
          centerGroup.append('line')
            .attr('x1', xXStart).attr('y1', yCenterUp)
            .attr('x2', xXEnd).attr('y2', yCenterDown)
            .attr('stroke', getStatusColor('运营中')).attr('stroke-width', 1);
            
          centerGroup.append('line')
            .attr('x1', xXStart).attr('y1', yCenterDown)
            .attr('x2', xXEnd).attr('y2', yCenterUp)
            .attr('stroke', getStatusColor('运营中')).attr('stroke-width', 1);

      } else {
          // Standard Single Center Track (Parking/Turnback)
          // Connection from Up
          centerGroup.append('line')
            .attr('x1', startX)
            .attr('y1', yUp)
            .attr('x2', connectionX)
            .attr('y2', yCenter)
            .attr('stroke', getStatusColor('运营中'))
            .attr('stroke-width', 2);

          // Connection from Down
          centerGroup.append('line')
            .attr('x1', startX)
            .attr('y1', yDown)
            .attr('x2', connectionX)
            .attr('y2', yCenter)
            .attr('stroke', getStatusColor('运营中'))
            .attr('stroke-width', 2);
            
          // Center Track Body
          centerGroup.append('line')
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
              
              centerGroup.append('line')
                .attr('x1', returnStart).attr('y1', yCenter)
                .attr('x2', returnEnd).attr('y2', yUp)
                .attr('stroke', getStatusColor('运营中')).attr('stroke-width', 2);
                
              centerGroup.append('line')
                .attr('x1', returnStart).attr('y1', yCenter)
                .attr('x2', returnEnd).attr('y2', yDown)
                .attr('stroke', getStatusColor('运营中')).attr('stroke-width', 2);
          }
      }
    });
  }

  // --- 2.6 Render Sidings/Spurs ---
  if (props.data.sidings) {
    const sidingGroup = g.append('g').attr('class', 'sidings');
    props.data.sidings.forEach(s => {
       const sPos = getStationPos(s.stationId);
       if (!sPos.x) return;
       
       const isWest = s.location === 'west';
       const dir = isWest ? -1 : 1;
       const startX = sPos.x + (s.offset || (isWest ? -30 : 30));
       const length = s.length || 40;
       const endX = startX + (length * dir);
       
       const ySource = s.fromTrack === 'up' ? (sPos.y - trackSpacing) : (sPos.y + trackSpacing);
       const yTargetOffset = s.direction === 'out-up' ? -20 : 20;
       const yTarget = ySource + yTargetOffset;
       
       const turnoutX = startX + (15 * dir);
       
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
           sidingGroup.append('text')
             .attr('x', endX + (5 * dir))
             .attr('y', yTarget + 4)
             .attr('text-anchor', isWest ? 'end' : 'start')
             .style('font-size', '10px')
             .text(s.label);
       }
    });
  }

  // --- 3. Render Depots (车辆段) ---
  if (props.data.depots) {
    const depotGroup = g.append('g').attr('class', 'depots');
    
    props.data.depots.forEach(d => {
      const sPos = getStationPos(d.connectionTargetId);
      if (!sPos.x) return;
      
      // Create a group for this specific depot, translated to the station position
      // This allows paths to be defined relative to the station
      const singleDepotGroup = depotGroup.append('g')
        .attr('transform', `translate(${sPos.x}, ${sPos.y})`);

      // Calculate relative coordinates for default paths
      const branchX = d.offset || 60;
      const branchY = 0;
      const depotY = d.yOffset || 60;
      const depotX = branchX + 40;

      // Connection Line
      // If d.path is provided, it is used as is (relative to station)
      // Otherwise construct default path
      const pathStr = d.path || `M${branchX},${branchY + trackSpacing} L${branchX},${depotY} L${depotX},${depotY}`;
      
      singleDepotGroup.append('path')
        .attr('d', pathStr)
        .attr('stroke', '#888')
        .attr('stroke-width', 2)
        .attr('fill', 'none')
        .attr('stroke-dasharray', '4,2');

      // Depot Box
      // Position is also relative
      // If custom path is used, we might need a custom box position,
      // but for now we'll stick to the calculated depotX/Y or maybe we need a param for box pos?
      // Let's assume for custom paths, the box is at the end of the path or specified by x/yOffset
      
      // If path is custom, we might need to adjust where the box is.
      // For now, let's use depotX/Y based on offset/yOffset even if path is custom,
      // giving the user control via those props.
      
      singleDepotGroup.append('rect')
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
      singleDepotGroup.append('text')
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
  height: 48px; /* Increase height from 32px to 48px */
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