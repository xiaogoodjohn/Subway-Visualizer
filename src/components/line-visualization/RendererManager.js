import * as d3 from 'd3';
import { getTrackYAtStation } from './layout.js';
import { elementPool } from './ElementPool.js';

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
    
    // 存储创建的元素以便复用
    this.createdElements = {
      tunnels: [],
      stations: [],
      crossovers: [],
      centerTracks: [],
      sidings: [],
      depots: []
    };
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

  // 清理之前创建的元素
  cleanup() {
    Object.keys(this.createdElements).forEach(type => {
      if (this.createdElements[type] && this.createdElements[type].length > 0) {
        elementPool.releaseAll(this.createdElements[type], type);
        this.createdElements[type] = [];
      }
    });
  }

  renderAll() {
    // 清理之前的元素
    this.cleanup();
    
    // 使用 requestAnimationFrame 优化渲染性能
    requestAnimationFrame(() => {
      this.renderTunnels();
      this.renderStations();
      this.renderCrossovers();
      this.renderCenterTracks();
      this.renderSidings();
      this.renderDepots();
      this.renderLoopIndicators();
      this.renderTailTracks();
      
      // 输出元素池统计信息
      elementPool.logStats();
    });
  }

  renderTunnels() {
    const container = this.containers.tunnels;
    const tunnels = this.data.tunnels || [];
    
    // 使用事件委托减少事件监听器数量
    container.on('mouseover', (event) => {
      const target = event.target.closest('.interactive-element');
      if (target) {
        const d = d3.select(target).datum();
        d3.select(target).select('.main-track').attr('stroke-width', d.type === 'single' ? 10 : 6);
        this.showTooltip(event, d, '区间');
      }
    }).on('mouseout', (event) => {
      const target = event.target.closest('.interactive-element');
      if (target) {
        const d = d3.select(target).datum();
        d3.select(target).select('.main-track').attr('stroke-width', d.type === 'single' ? 8 : 4);
        this.hideTooltip();
      }
    });
    
    const tunnelGroup = container.selectAll('g')
      .data(tunnels)
      .enter()
      .append('g')
      .attr('class', 'interactive-element')
      .style('cursor', 'pointer');

    tunnelGroup.each((d, i, nodes) => {
      const el = d3.select(nodes[i]);
      const sPos = this.stationPositions[d.source];
      const tPos = this.stationPositions[d.target];
      
      if (!sPos || !tPos) return;
      
      const y1 = getTrackYAtStation(d.source, d.direction, d.type, this.stationPositions, this.layoutConfig.trackSpacing);
      const y2 = getTrackYAtStation(d.target, d.direction, d.type, this.stationPositions, this.layoutConfig.trackSpacing);
      
      const tunnelElements = [];

      // 背景轨道
      const bgLine = elementPool.acquire('line', el);
      bgLine
        .attr('x1', sPos.x).attr('y1', y1)
        .attr('x2', tPos.x).attr('y2', y2)
        .attr('stroke', '#e0e0e0')
        .attr('stroke-width', 4);
      tunnelElements.push(bgLine);

      // 主轨道
      const mainLine = elementPool.acquire('line', el);
      mainLine
        .attr('class', 'main-track')
        .attr('x1', sPos.x).attr('y1', y1)
        .attr('x2', tPos.x).attr('y2', y2)
        .attr('stroke', this.getStatusColor(d.status))
        .attr('stroke-width', d.type === 'single' ? 8 : 4)
        .attr('stroke-dasharray', this.getTrackStyle(d.status));
      tunnelElements.push(mainLine);
      
      // 保存创建的元素以便复用
      this.createdElements.tunnels.push(...tunnelElements);
    });
  }

  renderStations() {
    const container = this.containers.stations;
    const stations = this.data.stations?.filter(s => !s.hide) || [];
    
    // 使用事件委托减少事件监听器数量
    container.on('mouseover', (event) => {
      const target = event.target.closest('.interactive-element');
      if (target) {
        const d = d3.select(target).datum();
        if (d.type === 'ventilation_shaft') {
          d3.select(target).select('rect')
            .attr('x', -this.layoutConfig.stationRadius - 3)
            .attr('y', -this.layoutConfig.stationRadius - 3)
            .attr('width', (this.layoutConfig.stationRadius + 3) * 2)
            .attr('height', (this.layoutConfig.stationRadius + 3) * 2);
        } else {
          d3.select(target).select('circle').attr('r', this.layoutConfig.stationRadius + 3);
        }
        this.showTooltip(event, d, d.type === 'ventilation_shaft' ? '区间风井' : '车站');
      }
    }).on('mouseout', (event) => {
      const target = event.target.closest('.interactive-element');
      if (target) {
        const d = d3.select(target).datum();
        if (d.type === 'ventilation_shaft') {
          d3.select(target).select('rect')
            .attr('x', -this.layoutConfig.stationRadius)
            .attr('y', -this.layoutConfig.stationRadius)
            .attr('width', this.layoutConfig.stationRadius * 2)
            .attr('height', this.layoutConfig.stationRadius * 2);
        } else {
          d3.select(target).select('circle').attr('r', this.layoutConfig.stationRadius);
        }
        this.hideTooltip();
      }
    });
    
    const stationGroup = container.selectAll('g')
      .data(stations)
      .enter()
      .append('g')
      .attr('class', 'interactive-element')
      .style('cursor', 'pointer')
      .attr('transform', d => `translate(${this.stationPositions[d.id].x}, ${this.stationPositions[d.id].y})`);

    stationGroup.each((d, i, nodes) => {
      const el = d3.select(nodes[i]);
      const stationElements = [];
      
      if (d.type === 'ventilation_shaft') {
        const rect = elementPool.acquire('rect', el);
        rect
          .attr('x', -this.layoutConfig.stationRadius)
          .attr('y', -this.layoutConfig.stationRadius)
          .attr('width', this.layoutConfig.stationRadius * 2)
          .attr('height', this.layoutConfig.stationRadius * 2)
          .attr('fill', this.getStatusColor(d.status))
          .attr('stroke', '#fff')
          .attr('stroke-width', 2)
          .attr('rx', 2);
        stationElements.push(rect);
      } else {
        const circle = elementPool.acquire('circle', el);
        circle
          .attr('r', this.layoutConfig.stationRadius)
          .attr('fill', this.getStatusColor(d.status))
          .attr('stroke', '#fff')
          .attr('stroke-width', 2);
        stationElements.push(circle);
      }
      
      // 添加车站名称文本
      const text = elementPool.acquire('text', el);
      text
        .attr('y', 30)
        .attr('text-anchor', 'middle')
        .style('font-size', '12px')
        .style('fill', 'var(--fluent-text-primary)')
        .text(d.name);
      stationElements.push(text);
      
      // 保存创建的元素以便复用
      this.createdElements.stations.push(...stationElements);
    });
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
          path.moveTo(xCenter - 6, yUp);
          path.lineTo(xCenter + 6, yDown);
      }

      // 按照备份文件的逻辑：Down to Up (/) - "下行至上行"  
      if (c.type === 'down-up' || c.type === 'double' || c.type === 1) {
          path.moveTo(xCenter - 6, yDown);
          path.lineTo(xCenter + 6, yUp);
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

      // 为停车线创建交互组，添加悬浮提示
      const centerTrackGroup = container.append('g')
        .attr('class', 'interactive-element')
        .style('cursor', 'pointer')
        .on('mouseover', (event) => {
          // 高亮中心轨道线条
          centerTrackGroup.selectAll('line').attr('stroke-width', 3);
          
          // 获取车站名称和位置描述
          const getStationName = (stationId) => {
            const station = this.data.stations.find(s => s.id === stationId);
            return station ? station.name : stationId;
          };
          
          // 将位置转换为站前/站后描述
          const getLocationText = (location, stationId) => {
            // 获取车站信息以确定在线路中的位置
            const station = this.data.stations.find(s => s.id === stationId);
            if (!station) return location;
            
            // 获取所有车站的列号，判断当前位置
            const allStations = this.data.stations.filter(s => !s.hide).sort((a, b) => a.column - b.column);
            const stationIndex = allStations.findIndex(s => s.id === stationId);
            
            // 根据location和车站在线路中的位置判断站前/站后
            if (location === 'west' || location === 'entry') {
              // 如果是起点站或者西边是站前，否则是站后
              return stationIndex === 0 ? '站前' : '站后';
            } else {
              // 如果是终点站或者东边是站后，否则是站前
              return stationIndex === allStations.length - 1 ? '站后' : '站前';
            }
          };
          
          // 获取停车线类型描述
          const getTypeText = (type) => {
            switch (type) {
              case 'double-stub-return': return '双停车线（折返）';
              case 'double-stub': return '双停车线';
              case 'through': return '通过式停车线';
              default: return '停车线';
            }
          };
          
          const tooltipEl = d3.select(this.tooltip.value);
          tooltipEl.style('opacity', 1)
            .html(`
              <div class="tooltip-header">停车线信息</div>
              <div class="tooltip-content">
                <div><span class="label">位置:</span> ${getStationName(ct.stationId)}${getLocationText(ct.location, ct.stationId)}</div>
                <div><span class="label">类型:</span> ${getTypeText(ct.type)}</div>
              </div>
            `)
            .style('left', `${event.pageX + 15}px`)
            .style('top', `${event.pageY - 28}px`);
        })
        .on('mouseout', () => {
          // 重置线条宽度
          centerTrackGroup.selectAll('line').attr('stroke-width', (d, i, nodes) => {
            // 恢复原始宽度
            const originalWidth = d3.select(nodes[i]).attr('data-original-width') || 2;
            return originalWidth;
          });
          d3.select(this.tooltip.value).style('opacity', 0);
        });

      if (ct.type === 'double-stub-return') {
          // 新类型：在double-stub基础上，两条引出线再斜45度向东引回各自的正线
          const yCenterUp = yCenter - 3;
          const yCenterDown = yCenter + 3;
          
          // Up track branch to center-up
          centerTrackGroup.append('line')
            .attr('data-original-width', 2)
            .attr('x1', startX).attr('y1', yUp)
            .attr('x2', connectionX).attr('y2', yCenterUp)
            .attr('stroke', this.getStatusColor('运营中')).attr('stroke-width', 2);
            
          // Down track branch to center-down
          centerTrackGroup.append('line')
            .attr('data-original-width', 2)
            .attr('x1', startX).attr('y1', yDown)
            .attr('x2', connectionX).attr('y2', yCenterDown)
            .attr('stroke', this.getStatusColor('运营中')).attr('stroke-width', 2);
            
          // Center Bodies
          centerTrackGroup.append('line')
            .attr('data-original-width', 2)
            .attr('x1', connectionX).attr('y1', yCenterUp)
            .attr('x2', endX).attr('y2', yCenterUp)
            .attr('stroke', this.getStatusColor('运营中')).attr('stroke-width', 2);
            
          centerTrackGroup.append('line')
            .attr('data-original-width', 2)
            .attr('x1', connectionX).attr('y1', yCenterDown)
            .attr('x2', endX).attr('y2', yCenterDown)
            .attr('stroke', this.getStatusColor('运营中')).attr('stroke-width', 2);
            
          // Scissors crossover between center tracks
          const xXStart = connectionX + (5 * dir);
          const xXEnd = connectionX + (25 * dir);
          
          centerTrackGroup.append('line')
            .attr('data-original-width', 1)
            .attr('x1', xXStart).attr('y1', yCenterUp)
            .attr('x2', xXEnd).attr('y2', yCenterDown)
            .attr('stroke', this.getStatusColor('运营中')).attr('stroke-width', 1);
            
          centerTrackGroup.append('line')
            .attr('data-original-width', 1)
            .attr('x1', xXStart).attr('y1', yCenterDown)
            .attr('x2', xXEnd).attr('y2', yCenterUp)
            .attr('stroke', this.getStatusColor('运营中')).attr('stroke-width', 1);
            
          // 新增：从中心轨道末端斜45度向东引回各自的正线
          const returnStartX = endX;
          const returnEndX = endX + (30 * dir); // 向东延伸30像素
          
          // 从上中心轨道斜45度引回上行正线
          centerTrackGroup.append('line')
            .attr('data-original-width', 2)
            .attr('x1', returnStartX).attr('y1', yCenterUp)
            .attr('x2', returnEndX).attr('y2', yUp)
            .attr('stroke', this.getStatusColor('运营中')).attr('stroke-width', 2);
            
          // 从下中心轨道斜45度引回下行正线
          centerTrackGroup.append('line')
            .attr('data-original-width', 2)
            .attr('x1', returnStartX).attr('y1', yCenterDown)
            .attr('x2', returnEndX).attr('y2', yDown)
            .attr('stroke', this.getStatusColor('运营中')).attr('stroke-width', 2);
            
      } else if (ct.type === 'double-stub') {
          // 按照备份文件：Double stub: Two center tracks branching from up/down respectively
          const yCenterUp = yCenter - 3;
          const yCenterDown = yCenter + 3;
          
          // Up track branch to center-up
          centerTrackGroup.append('line')
            .attr('data-original-width', 2)
            .attr('x1', startX).attr('y1', yUp)
            .attr('x2', connectionX).attr('y2', yCenterUp)
            .attr('stroke', this.getStatusColor('运营中')).attr('stroke-width', 2);
            
          // Down track branch to center-down
          centerTrackGroup.append('line')
            .attr('data-original-width', 2)
            .attr('x1', startX).attr('y1', yDown)
            .attr('x2', connectionX).attr('y2', yCenterDown)
            .attr('stroke', this.getStatusColor('运营中')).attr('stroke-width', 2);
            
          // Center Bodies
          centerTrackGroup.append('line')
            .attr('data-original-width', 2)
            .attr('x1', connectionX).attr('y1', yCenterUp)
            .attr('x2', endX).attr('y2', yCenterUp)
            .attr('stroke', this.getStatusColor('运营中')).attr('stroke-width', 2);
            
          centerTrackGroup.append('line')
            .attr('data-original-width', 2)
            .attr('x1', connectionX).attr('y1', yCenterDown)
            .attr('x2', endX).attr('y2', yCenterDown)
            .attr('stroke', this.getStatusColor('运营中')).attr('stroke-width', 2);
            
          // 按照备份文件：Scissors crossover between center tracks
          const xXStart = connectionX + (5 * dir);
          const xXEnd = connectionX + (25 * dir);
          
          centerTrackGroup.append('line')
            .attr('data-original-width', 1)
            .attr('x1', xXStart).attr('y1', yCenterUp)
            .attr('x2', xXEnd).attr('y2', yCenterDown)
            .attr('stroke', this.getStatusColor('运营中')).attr('stroke-width', 1);
            
          centerTrackGroup.append('line')
            .attr('data-original-width', 1)
            .attr('x1', xXStart).attr('y1', yCenterDown)
            .attr('x2', xXEnd).attr('y2', yCenterUp)
            .attr('stroke', this.getStatusColor('运营中')).attr('stroke-width', 1);

      } else {
          // 按照备份文件：Standard Single Center Track (Parking/Turnback)
          // Connection from Up
          centerTrackGroup.append('line')
            .attr('data-original-width', 2)
            .attr('x1', startX)
            .attr('y1', yUp)
            .attr('x2', connectionX)
            .attr('y2', yCenter)
            .attr('stroke', this.getStatusColor('运营中'))
            .attr('stroke-width', 2);

          // Connection from Down
          centerTrackGroup.append('line')
            .attr('data-original-width', 2)
            .attr('x1', startX)
            .attr('y1', yDown)
            .attr('x2', connectionX)
            .attr('y2', yCenter)
            .attr('stroke', this.getStatusColor('运营中'))
            .attr('stroke-width', 2);
            
          // Center Track Body
          centerTrackGroup.append('line')
            .attr('data-original-width', 2)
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
              
              centerTrackGroup.append('line')
                .attr('data-original-width', 2)
                .attr('x1', returnStart).attr('y1', yCenter)
                .attr('x2', returnEnd).attr('y2', yUp)
                .attr('stroke', this.getStatusColor('运营中')).attr('stroke-width', 2);
                
              centerTrackGroup.append('line')
                .attr('data-original-width', 2)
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
       const startX = sPos.x + (s.offset || (isWest ? -40 : 40));
       const length = s.length || 40;
       const endX = startX + (length * dir);
       
       const ySource = s.fromTrack === 'up' ? (sPos.y - this.layoutConfig.trackSpacing) : (sPos.y + this.layoutConfig.trackSpacing);
       const yTargetOffset = s.direction === 'out-up' ? -20 : 20;
       const yTarget = ySource + yTargetOffset;
       
       const turnoutX = startX + (15 * dir);
       
       // Create a group for each siding to handle interactions
       const sidingGroup = container.append('g')
         .attr('class', 'interactive-element')
         .style('cursor', 'pointer')
         .on('mouseover', (event) => {
           // Highlight the siding lines
           sidingGroup.selectAll('line')
             .attr('stroke-width', 3);
           
           // Show tooltip with siding information
           const directionText = s.direction === 'out-up' ? '上行引出线' : '下行引出线';
           const styleText = s.style === 'dashed' ? ' (虚线)' : '';
           const lengthText = s.length ? `长度: ${s.length}px` : '';
           
           // 获取车站名称
           const getStationName = (stationId) => {
             const station = this.data.stations.find(s => s.id === stationId);
             return station ? station.name : stationId;
           };
           
           const tooltipEl = d3.select(this.tooltip.value);
           tooltipEl.style('opacity', 1)
             .html(`
               <div class="tooltip-header">侧线信息</div>
               <div class="tooltip-content">
                 <div><span class="label">标签:</span> ${s.label || '未命名'}</div>
                 <div><span class="label">方向:</span> ${directionText}${styleText}</div>
                 ${s.stationId ? `
                   <div>
                     <span class="label">位置:</span>
                     ${(() => {
                       // 获取车站信息以确定在线路中的位置
                       const station = this.data.stations.find(st => st.id === s.stationId);
                       if (!station) return s.stationId;
                       
                       // 获取所有车站的列号，判断当前位置
                       const allStations = this.data.stations.filter(st => !st.hide).sort((a, b) => a.column - b.column);
                       const stationIndex = allStations.findIndex(st => st.id === s.stationId);
                       
                       // 根据location和车站在线路中的位置判断站前/站后
                       if (s.location === 'west' || s.location === 'entry') {
                         // 如果是起点站或者西边是站前，否则是站后
                         return stationIndex === 0 ?
                           `${getStationName(s.stationId)}站前` :
                           `${getStationName(s.stationId)}站后`;
                       } else {
                         // 如果是终点站或者东边是站后，否则是站前
                         return stationIndex === allStations.length - 1 ?
                           `${getStationName(s.stationId)}站后` :
                           `${getStationName(s.stationId)}站前`;
                       }
                     })()}
                   </div>
                 ` : ''}
               </div>
             `)
             .style('left', `${event.pageX + 15}px`)
             .style('top', `${event.pageY - 28}px`);
         })
         .on('mouseout', () => {
           // Reset the siding lines
           sidingGroup.selectAll('line')
             .attr('stroke-width', 2);
           d3.select(this.tooltip.value).style('opacity', 0);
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
            // 获取车站名称
            const getStationName = (stationId) => {
                const station = this.data.stations.find(s => s.id === stationId);
                return station ? station.name : stationId;
            };
            
            // 为车辆基地数据添加车站名称
            const depotData = {
                ...d,
                connectionStationName: d.connectionTargetId ? getStationName(d.connectionTargetId) : null
            };
            
            this.showTooltip(event, depotData, '车辆基地');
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
    
    // 只为特定车站（线路终点）渲染尾轨
    const tailTrackStations = ['liuyuan', 'shuangqiaohe'];
    
    crossovers.forEach(c => {
        // 检查是否为线路终点车站
        if (!tailTrackStations.includes(c.stationId)) return;
        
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
      '已下井': '#CA5010', '已进场': '#DA3B01', '改造中': '#5b5b5bff',
      '停运改造': '#5b5b5bff', '暂缓开通': '#5b5b5bff', '未施工': '#888888', '规划中': '#888888',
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
    
    // 获取车站名称的辅助函数
    const getStationName = (stationId) => {
      const station = this.data.stations.find(s => s.id === stationId);
      return station ? station.name : stationId;
    };
    
    if (type === '区间') {
      const directionText = data.direction === 'up&down' ? '上下行' : (data.direction === 'up' ? '上行' : '下行');
      const sourceName = getStationName(data.source);
      const targetName = getStationName(data.target);
      content += `<div><span class="label">区间:</span> ${sourceName} - ${targetName}</div>`;
      content += `<div><span class="label">类型:</span> ${data.type === 'single' ? '单线' : '双线'}</div>`;
      content += `<div><span class="label">方向:</span> ${directionText}</div>`;
      content += `<div><span class="label">状态:</span> ${data.status}</div>`;
    } else if (type === '车站' || type === '区间风井') {
      content += `<div><span class="label">名称:</span> ${data.name}</div>`;
      content += `<div><span class="label">状态:</span> ${data.status}</div>`;
      if (data.note) content += `<div><span class="label">备注:</span> ${data.note}</div>`;
    } else if (type === '渡线/折返线') {
      const stationName = getStationName(data.stationId);
      
      // 将位置转换为站前/站后描述
      const getLocationText = (location, stationId) => {
        // 获取车站信息以确定在线路中的位置
        const station = this.data.stations.find(s => s.id === stationId);
        if (!station) return location;
        
        // 获取所有车站的列号，判断当前位置
        const allStations = this.data.stations.filter(s => !s.hide).sort((a, b) => a.column - b.column);
        const stationIndex = allStations.findIndex(s => s.id === stationId);
        
        // 根据location和车站在线路中的位置判断站前/站后
        if (location === 'west' || location === 'entry') {
          // 如果是起点站或者西边是站前，否则是站后
          return stationIndex === 0 ? '站前' : '站后';
        } else {
          // 如果是终点站或者东边是站后，否则是站前
          return stationIndex === allStations.length - 1 ? '站后' : '站前';
        }
      };
      
      const locationText = getLocationText(data.location, data.stationId);
      
      // 获取渡线类型描述
      const getCrossoverTypeText = (type) => {
        if (type === 'up-down' || type === 'down-up') return '单渡线';
        if (type === 'double' || type === 1) return '交叉渡线';
        return '渡线';
      };
      
      content += `<div><span class="label">位置:</span> ${stationName}${locationText}</div>`;
      content += `<div><span class="label">类型:</span> ${getCrossoverTypeText(data.type)}</div>`;
    } else if (type === '车辆基地') {
      content += `<div><span class="label">名称:</span> ${data.name}</div>`;
      content += `<div><span class="label">状态:</span> ${data.status}</div>`;
      if (data.connectionStationName) {
        content += `<div><span class="label">连接车站:</span> ${data.connectionStationName}</div>`;
      }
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