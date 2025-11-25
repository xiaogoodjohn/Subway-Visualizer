import * as d3 from 'd3';
import { getTrackYAtStation } from './layout.js';

// 渲染器类，负责管理所有子组件的渲染
export class RendererManager {
  constructor(mainGroup, data, layoutConfig, stationPositions, tooltip) {
    this.mainGroup = mainGroup;
    this.data = data;
    this.layoutConfig = layoutConfig;
    this.stationPositions = stationPositions;
    this.tooltip = tooltip;
    
    // 创建渲染容器
    this.containers = this.createContainers();
  }

  createContainers() {
    return {
      tunnels: this.mainGroup.append('g').attr('class', 'tunnels-container'),
      loopIndicators: this.mainGroup.append('g').attr('class', 'loop-indicators-container'),
      tailTracks: this.mainGroup.append('g').attr('class', 'tails-container'),
      crossovers: this.mainGroup.append('g').attr('class', 'crossovers-container'),
      centerTracks: this.mainGroup.append('g').attr('class', 'center-tracks-container'),
      sidings: this.mainGroup.append('g').attr('class', 'sidings-container'),
      depots: this.mainGroup.append('g').attr('class', 'depots-container'),
      stations: this.mainGroup.append('g').attr('class', 'stations-container'),
    };
  }

  renderAll() {
    this.renderTunnels();
    this.renderStations();
    this.renderCrossovers();
    this.renderCenterTracks();
    this.renderSidings();
    this.renderDepots();
    this.renderLoopIndicators();
    this.renderTailTracks();
  }

  renderTunnels() {
    const container = this.containers.tunnels;
    const tunnels = this.data.tunnels || [];
    
    const tunnelGroup = container.selectAll('g')
      .data(tunnels)
      .enter()
      .append('g')
      .attr('class', 'interactive-element')
      .style('cursor', 'pointer')
      .on('mouseover', (event, d) => {
        d3.select(event.currentTarget).select('.main-track').attr('stroke-width', d.type === 'single' ? 10 : 6);
        this.showTooltip(event, d, '区间');
      })
      .on('mouseout', (event) => {
        const d = d3.select(event.currentTarget).datum();
        d3.select(event.currentTarget).select('.main-track').attr('stroke-width', d.type === 'single' ? 8 : 4);
        this.hideTooltip();
      });

    tunnelGroup.each((d, i, nodes) => {
      const el = d3.select(nodes[i]);
      const sPos = this.stationPositions[d.source];
      const tPos = this.stationPositions[d.target];
      
      if (!sPos || !tPos) return;
      
      const y1 = getTrackYAtStation(d.source, d.direction, d.type, this.stationPositions, this.layoutConfig.trackSpacing);
      const y2 = getTrackYAtStation(d.target, d.direction, d.type, this.stationPositions, this.layoutConfig.trackSpacing);

      // 背景轨道
      el.append('line')
        .attr('x1', sPos.x).attr('y1', y1)
        .attr('x2', tPos.x).attr('y2', y2)
        .attr('stroke', '#e0e0e0')
        .attr('stroke-width', 4);

      // 主轨道
      el.append('line')
        .attr('class', 'main-track')
        .attr('x1', sPos.x).attr('y1', y1)
        .attr('x2', tPos.x).attr('y2', y2)
        .attr('stroke', this.getStatusColor(d.status))
        .attr('stroke-width', d.type === 'single' ? 8 : 4)
        .attr('stroke-dasharray', this.getTrackStyle(d.status));
    });
  }

  renderStations() {
    const container = this.containers.stations;
    const stations = this.data.stations?.filter(s => !s.hide) || [];
    
    const stationGroup = container.selectAll('g')
      .data(stations)
      .enter()
      .append('g')
      .attr('class', 'interactive-element')
      .style('cursor', 'pointer')
      .attr('transform', d => `translate(${this.stationPositions[d.id].x}, ${this.stationPositions[d.id].y})`)
      .on('mouseover', (event, d) => {
        if (d.type === 'ventilation_shaft') {
          d3.select(event.currentTarget).select('rect')
            .attr('x', -this.layoutConfig.stationRadius - 3)
            .attr('y', -this.layoutConfig.stationRadius - 3)
            .attr('width', (this.layoutConfig.stationRadius + 3) * 2)
            .attr('height', (this.layoutConfig.stationRadius + 3) * 2);
        } else {
          d3.select(event.currentTarget).select('circle').attr('r', this.layoutConfig.stationRadius + 3);
        }
        this.showTooltip(event, d, d.type === 'ventilation_shaft' ? '区间风井' : '车站');
      })
      .on('mouseout', (event, d) => {
        if (d.type === 'ventilation_shaft') {
          d3.select(event.currentTarget).select('rect')
            .attr('x', -this.layoutConfig.stationRadius)
            .attr('y', -this.layoutConfig.stationRadius)
            .attr('width', this.layoutConfig.stationRadius * 2)
            .attr('height', this.layoutConfig.stationRadius * 2);
        } else {
          d3.select(event.currentTarget).select('circle').attr('r', this.layoutConfig.stationRadius);
        }
        this.hideTooltip();
      });

    stationGroup.each((d, i, nodes) => {
      const el = d3.select(nodes[i]);
      
      if (d.type === 'ventilation_shaft') {
        el.append('rect')
          .attr('x', -this.layoutConfig.stationRadius)
          .attr('y', -this.layoutConfig.stationRadius)
          .attr('width', this.layoutConfig.stationRadius * 2)
          .attr('height', this.layoutConfig.stationRadius * 2)
          .attr('fill', this.getStatusColor(d.status))
          .attr('stroke', '#fff')
          .attr('stroke-width', 2)
          .attr('rx', 2);
      } else {
        el.append('circle')
          .attr('r', this.layoutConfig.stationRadius)
          .attr('fill', this.getStatusColor(d.status))
          .attr('stroke', '#fff')
          .attr('stroke-width', 2);
      }
    });

    stationGroup.append('text')
      .attr('y', 30)
      .attr('text-anchor', 'middle')
      .style('font-size', '12px')
      .style('fill', 'var(--fluent-text-primary)')
      .text(d => d.name);
  }

  renderCrossovers() {
    const container = this.containers.crossovers;
    const crossovers = this.data.crossovers || [];
    
    crossovers.forEach(c => {
      const sPos = this.stationPositions[c.stationId];
      if (!sPos) return;

      // 根据备份文件的逻辑：使用location确定位置，offset进行微调
      const xOffset = c.location === 'west' || c.location === 'entry' ? -40 : 40;
      const xCenter = sPos.x + xOffset + (c.offset || 0);
      
      const yUp = sPos.y - this.layoutConfig.trackSpacing;
      const yDown = sPos.y + this.layoutConfig.trackSpacing;

      const path = d3.path();
      
      // 按照备份文件的逻辑：Up to Down (\) - "上行至下行"
      if (c.type === 'up-down' || c.type === 'double' || c.type === 1) {
          path.moveTo(xCenter - 10, yUp);
          path.lineTo(xCenter + 10, yDown);
      }

      // 按照备份文件的逻辑：Down to Up (/) - "下行至上行"  
      if (c.type === 'down-up' || c.type === 'double' || c.type === 1) {
          path.moveTo(xCenter - 10, yDown);
          path.lineTo(xCenter + 10, yUp);
      }

      container.append('path')
        .attr('d', path.toString())
        .attr('stroke', '#666')
        .attr('stroke-width', 2)
        .attr('fill', 'none')
        .attr('class', 'interactive-element')
        .style('cursor', 'pointer')
        .on('mouseover', (event) => {
           this.showTooltip(event, c, '渡线/折返线');
        })
        .on('mouseout', () => this.hideTooltip());
    });
  }

  renderCenterTracks() {
    const container = this.containers.centerTracks;
    const centerTracks = this.data.centerTracks || [];
    
    centerTracks.forEach(ct => {
      const sPos = this.stationPositions[ct.stationId];
      if (!sPos) return;
      
      const isWest = ct.location === 'west';
      const dir = isWest ? -1 : 1;
      const startX = sPos.x + (ct.offset || (isWest ? -50 : 50));
      const length = ct.length || 60;
      const endX = startX + (length * dir);
      
      const yUp = sPos.y - this.layoutConfig.trackSpacing;
      const yDown = sPos.y + this.layoutConfig.trackSpacing;
      const yCenter = sPos.y;

      // 按照备份文件的逻辑：Draw connections (Turnouts)
      const turnoutLength = 20;
      const connectionX = startX + (turnoutLength * dir);

      if (ct.type === 'double-stub-return') {
          // 新类型：在double-stub基础上，两条引出线再斜45度向东引回各自的正线
          const yCenterUp = yCenter - 3;
          const yCenterDown = yCenter + 3;
          
          // Up track branch to center-up
          container.append('line')
            .attr('x1', startX).attr('y1', yUp)
            .attr('x2', connectionX).attr('y2', yCenterUp)
            .attr('stroke', this.getStatusColor('运营中')).attr('stroke-width', 2);
            
          // Down track branch to center-down
          container.append('line')
            .attr('x1', startX).attr('y1', yDown)
            .attr('x2', connectionX).attr('y2', yCenterDown)
            .attr('stroke', this.getStatusColor('运营中')).attr('stroke-width', 2);
            
          // Center Bodies
          container.append('line')
            .attr('x1', connectionX).attr('y1', yCenterUp)
            .attr('x2', endX).attr('y2', yCenterUp)
            .attr('stroke', this.getStatusColor('运营中')).attr('stroke-width', 2);
            
          container.append('line')
            .attr('x1', connectionX).attr('y1', yCenterDown)
            .attr('x2', endX).attr('y2', yCenterDown)
            .attr('stroke', this.getStatusColor('运营中')).attr('stroke-width', 2);
            
          // Scissors crossover between center tracks
          const xXStart = connectionX + (5 * dir);
          const xXEnd = connectionX + (25 * dir);
          
          container.append('line')
            .attr('x1', xXStart).attr('y1', yCenterUp)
            .attr('x2', xXEnd).attr('y2', yCenterDown)
            .attr('stroke', this.getStatusColor('运营中')).attr('stroke-width', 1);
            
          container.append('line')
            .attr('x1', xXStart).attr('y1', yCenterDown)
            .attr('x2', xXEnd).attr('y2', yCenterUp)
            .attr('stroke', this.getStatusColor('运营中')).attr('stroke-width', 1);
            
          // 新增：从中心轨道末端斜45度向东引回各自的正线
          const returnStartX = endX;
          const returnEndX = endX + (30 * dir); // 向东延伸30像素
          
          // 从上中心轨道斜45度引回上行正线
          container.append('line')
            .attr('x1', returnStartX).attr('y1', yCenterUp)
            .attr('x2', returnEndX).attr('y2', yUp)
            .attr('stroke', this.getStatusColor('运营中')).attr('stroke-width', 2);
            
          // 从下中心轨道斜45度引回下行正线
          container.append('line')
            .attr('x1', returnStartX).attr('y1', yCenterDown)
            .attr('x2', returnEndX).attr('y2', yDown)
            .attr('stroke', this.getStatusColor('运营中')).attr('stroke-width', 2);
            
      } else if (ct.type === 'double-stub') {
          // 按照备份文件：Double stub: Two center tracks branching from up/down respectively
          const yCenterUp = yCenter - 3;
          const yCenterDown = yCenter + 3;
          
          // Up track branch to center-up
          container.append('line')
            .attr('x1', startX).attr('y1', yUp)
            .attr('x2', connectionX).attr('y2', yCenterUp)
            .attr('stroke', this.getStatusColor('运营中')).attr('stroke-width', 2);
            
          // Down track branch to center-down
          container.append('line')
            .attr('x1', startX).attr('y1', yDown)
            .attr('x2', connectionX).attr('y2', yCenterDown)
            .attr('stroke', this.getStatusColor('运营中')).attr('stroke-width', 2);
            
          // Center Bodies
          container.append('line')
            .attr('x1', connectionX).attr('y1', yCenterUp)
            .attr('x2', endX).attr('y2', yCenterUp)
            .attr('stroke', this.getStatusColor('运营中')).attr('stroke-width', 2);
            
          container.append('line')
            .attr('x1', connectionX).attr('y1', yCenterDown)
            .attr('x2', endX).attr('y2', yCenterDown)
            .attr('stroke', this.getStatusColor('运营中')).attr('stroke-width', 2);
            
          // 按照备份文件：Scissors crossover between center tracks
          const xXStart = connectionX + (5 * dir);
          const xXEnd = connectionX + (25 * dir);
          
          container.append('line')
            .attr('x1', xXStart).attr('y1', yCenterUp)
            .attr('x2', xXEnd).attr('y2', yCenterDown)
            .attr('stroke', this.getStatusColor('运营中')).attr('stroke-width', 1);
            
          container.append('line')
            .attr('x1', xXStart).attr('y1', yCenterDown)
            .attr('x2', xXEnd).attr('y2', yCenterUp)
            .attr('stroke', this.getStatusColor('运营中')).attr('stroke-width', 1);

      } else {
          // 按照备份文件：Standard Single Center Track (Parking/Turnback)
          // Connection from Up
          container.append('line')
            .attr('x1', startX)
            .attr('y1', yUp)
            .attr('x2', connectionX)
            .attr('y2', yCenter)
            .attr('stroke', this.getStatusColor('运营中'))
            .attr('stroke-width', 2);

          // Connection from Down
          container.append('line')
            .attr('x1', startX)
            .attr('y1', yDown)
            .attr('x2', connectionX)
            .attr('y2', yCenter)
            .attr('stroke', this.getStatusColor('运营中'))
            .attr('stroke-width', 2);
            
          // Center Track Body
          container.append('line')
            .attr('x1', connectionX)
            .attr('y1', yCenter)
            .attr('x2', endX)
            .attr('y2', yCenter)
            .attr('stroke', this.getStatusColor('运营中'))
            .attr('stroke-width', 2);

          // 按照备份文件：If it's a "through" track (returns to main lines), draw the return connections
          if (ct.type === 'through') {
              const returnStart = endX;
              const returnEnd = endX + (turnoutLength * dir);
              
              container.append('line')
                .attr('x1', returnStart).attr('y1', yCenter)
                .attr('x2', returnEnd).attr('y2', yUp)
                .attr('stroke', this.getStatusColor('运营中')).attr('stroke-width', 2);
                
              container.append('line')
                .attr('x1', returnStart).attr('y1', yCenter)
                .attr('x2', returnEnd).attr('y2', yDown)
                .attr('stroke', this.getStatusColor('运营中')).attr('stroke-width', 2);
          }
      }
    });
  }

  renderSidings() {
    const container = this.containers.sidings;
    const sidings = this.data.sidings || [];
    
    sidings.forEach(s => {
       const sPos = this.stationPositions[s.stationId];
       if (!sPos) return;
       
       // 按照备份文件的简单逻辑
       const isWest = s.location === 'west';
       const dir = isWest ? -1 : 1;
       const startX = sPos.x + (s.offset || (isWest ? -30 : 30));
       const length = s.length || 40;
       const endX = startX + (length * dir);
       
       const ySource = s.fromTrack === 'up' ? (sPos.y - this.layoutConfig.trackSpacing) : (sPos.y + this.layoutConfig.trackSpacing);
       const yTargetOffset = s.direction === 'out-up' ? -20 : 20;
       const yTarget = ySource + yTargetOffset;
       
       const turnoutX = startX + (15 * dir);
       
       // Turnout
       container.append('line')
         .attr('x1', startX).attr('y1', ySource)
         .attr('x2', turnoutX).attr('y2', yTarget)
         .attr('stroke', '#888')
         .attr('stroke-width', 2)
         .attr('stroke-dasharray', s.style === 'dashed' ? '4,2' : 'none');
         
       // Siding body
       container.append('line')
         .attr('x1', turnoutX).attr('y1', yTarget)
         .attr('x2', endX).attr('y2', yTarget)
         .attr('stroke', '#888')
         .attr('stroke-width', 2)
         .attr('stroke-dasharray', s.style === 'dashed' ? '4,2' : 'none');
      
      if (s.label) {
         container.append('text')
           .attr('x', endX + (5 * dir))
           .attr('y', yTarget + 4)
           .attr('text-anchor', isWest ? 'end' : 'start')
           .style('font-size', '10px')
           .text(s.label);
      }
    });
  }

  renderDepots() {
    const container = this.containers.depots;
    const depots = this.data.depots || [];
    
    depots.forEach(d => {
      const sPos = this.stationPositions[d.connectionTargetId];
      if (!sPos) return;
      
      // 按照备份文件：Create a group for this specific depot, translated to the station position
      const singleDepotGroup = container.append('g')
        .attr('transform', `translate(${sPos.x}, ${sPos.y})`);

      // Calculate relative coordinates for default paths
      const branchX = d.offset || 60;
      const branchY = 0;
      const depotY = d.yOffset || 60;
      const depotX = branchX + 40;

      // 按照备份文件：Connection Line
      const pathStr = d.path || `M${branchX},${branchY + this.layoutConfig.trackSpacing} L${branchX},${depotY} L${depotX},${depotY}`;
      
      singleDepotGroup.append('path')
        .attr('d', pathStr)
        .attr('stroke', '#888')
        .attr('stroke-width', 2)
        .attr('fill', 'none')
        .attr('stroke-dasharray', '4,2');

      // 按照备份文件：Depot Box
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
            this.showTooltip(event, d, '车辆基地');
        })
        .on('mouseout', () => this.hideTooltip());

      // 按照备份文件：Depot Text
      singleDepotGroup.append('text')
        .attr('x', depotX + 40)
        .attr('y', depotY + 5)
        .attr('text-anchor', 'middle')
        .style('font-size', '10px')
        .style('pointer-events', 'none')
        .text(d.name);
    });
  }

  renderLoopIndicators() {
    // 简化的环线指示器渲染逻辑
    // 实际实现中会添加完整的环线逻辑
  }

  renderTailTracks() {
    const container = this.containers.tailTracks;
    const crossovers = this.data.crossovers || [];
    
    crossovers.forEach(c => {
        const sPos = this.stationPositions[c.stationId];
        if (!sPos) return;
        
        const isWest = c.location === 'west' || c.location === 'entry';
        const offset = isWest ? -60 : 60;
        const xEnd = sPos.x + offset;
        
        const yUp = sPos.y - this.layoutConfig.trackSpacing;
        const yDown = sPos.y + this.layoutConfig.trackSpacing;

        container.append('line')
            .attr('x1', sPos.x).attr('y1', yUp)
            .attr('x2', xEnd).attr('y2', yUp)
            .attr('stroke', '#ccc')
            .attr('stroke-width', 4)
            .attr('stroke-dasharray', '5,5');

        container.append('line')
            .attr('x1', sPos.x).attr('y1', yDown)
            .attr('x2', xEnd).attr('y2', yDown)
            .attr('stroke', '#ccc')
            .attr('stroke-width', 4)
            .attr('stroke-dasharray', '5,5');
    });
  }

  // 工具方法
  getStatusColor(status) {
    const map = {
      '已开通': '#107C10', '运营': '#107C10', '运营中': '#107C10',
      '试运行': '#7CBB00', '设备安装': '#00B7C3', '装修': '#0078D4', '铺轨': '#0078D4',
      '已贯通': '#0078D4', '土方&主体施工': '#FFB900', '盾构施工中': '#FFB900',
      '架梁': '#FFB900', '隧道施工': '#FFB900', '建设中': '#FFB900',
      '附属结构施工': '#FF8C00', '围护施工': '#F7630C', '桩基施工': '#F7630C',
      '已下井': '#CA5010', '已进场': '#DA3B01', '改造中': '#D13438',
      '停运改造': '#D13438', '暂缓开通': '#D13438', '未施工': '#888888', '规划中': '#888888',
    };
    return map[status] || '#888888';
  }

  getTrackStyle(status) {
    const solidStatuses = ['已开通', '运营', '运营中', '试运行', '铺轨', '已贯通', '装修', '设备安装', '停运改造', '暂缓开通'];
    return solidStatuses.includes(status) ? 'none' : '5,5';
  }

  showTooltip(event, data, type) {
    const tooltipEl = d3.select(this.tooltip.value);
    let content = `<div class="tooltip-header">${type}信息</div><div class="tooltip-content">`;
    
    if (type === '区间') {
      const directionText = data.direction === 'up&down' ? '上下行' : (data.direction === 'up' ? '上行' : '下行');
      content += `<div><span class="label">区间:</span> ${data.source} - ${data.target}</div>`;
      content += `<div><span class="label">类型:</span> ${data.type === 'single' ? '单线' : '双线'}</div>`;
      content += `<div><span class="label">方向:</span> ${directionText}</div>`;
      content += `<div><span class="label">状态:</span> ${data.status}</div>`;
    } else if (type === '车站' || type === '区间风井') {
      content += `<div><span class="label">名称:</span> ${data.name}</div>`;
      content += `<div><span class="label">状态:</span> ${data.status}</div>`;
      if (data.note) content += `<div><span class="label">备注:</span> ${data.note}</div>`;
    } else if (type === '渡线/折返线') {
      content += `<div>${data.stationId} ${data.location === 'exit' ? '东侧' : '西侧'}</div>`;
    } else if (type === '车辆基地') {
      content += `<div><span class="label">名称:</span> ${data.name}</div>`;
      content += `<div><span class="label">状态:</span> ${data.status}</div>`;
    }
    
    content += '</div>';
    
    tooltipEl.style('opacity', 1)
      .html(content)
      .style('left', `${event.pageX + 15}px`)
      .style('top', `${event.pageY - 28}px`);
  }

  hideTooltip() {
    d3.select(this.tooltip.value).style('opacity', 0);
  }
}