// 工具提示服务 - 统一管理所有工具提示逻辑
export class TooltipService {
  // 显示工具提示
  static show(event, data, type, tooltip, allStations = []) {
    const tooltipEl = tooltip ? tooltip.value : null;
    if (!tooltipEl) return;

    let content = `<div class="tooltip-header">${type}信息</div><div class="tooltip-content">`;
    
    // 获取车站名称的辅助函数
    const getStationName = (stationId) => {
      const station = allStations.find(s => s.id === stationId);
      return station ? station.name : stationId;
    };
    
    // 根据不同类型生成内容
    switch (type) {
      case '区间':
        content += this.getTunnelContent(data, getStationName);
        break;
      case '车站':
      case '区间风井':
        content += this.getStationContent(data);
        break;
      case '渡线/折返线':
        content += this.getCrossoverContent(data, getStationName, allStations);
        break;
      case '停车线':
        content += this.getCenterTrackContent(data, getStationName, allStations);
        break;
      case '侧线':
        content += this.getSidingContent(data, getStationName, allStations);
        break;
      case '车辆基地':
        content += this.getDepotContent(data, getStationName);
        break;
      default:
        content += `<div><span class="label">类型:</span> ${type}</div>`;
        if (data.name) content += `<div><span class="label">名称:</span> ${data.name}</div>`;
        if (data.status) content += `<div><span class="label">状态:</span> ${data.status}</div>`;
    }
    
    content += '</div>';
    
    tooltipEl.style('opacity', 1)
      .html(content)
      .style('left', `${event.pageX + 15}px`)
      .style('top', `${event.pageY - 28}px`);
  }

  // 隐藏工具提示
  static hide(tooltip) {
    const tooltipEl = tooltip ? tooltip.value : null;
    if (tooltipEl) {
      tooltipEl.style('opacity', 0);
    }
  }

  // 隧道内容
  static getTunnelContent(data, getStationName) {
    const directionText = data.direction === 'up&down' ? '上下行' : 
                         (data.direction === 'up' ? '上行' : '下行');
    const sourceName = getStationName(data.source);
    const targetName = getStationName(data.target);
    
    let content = `<div><span class="label">区间:</span> ${sourceName} - ${targetName}</div>`;
    content += `<div><span class="label">类型:</span> ${data.type === 'single' ? '单线' : '双线'}</div>`;
    content += `<div><span class="label">方向:</span> ${directionText}</div>`;
    content += `<div><span class="label">状态:</span> ${data.status}</div>`;
    
    return content;
  }

  // 车站内容
  static getStationContent(data) {
    let content = `<div><span class="label">名称:</span> ${data.name}</div>`;
    content += `<div><span class="label">状态:</span> ${data.status}</div>`;
    if (data.note) content += `<div><span class="label">备注:</span> ${data.note}</div>`;
    
    return content;
  }

  // 渡线内容
  static getCrossoverContent(data, getStationName, allStations) {
    const stationName = getStationName(data.stationId);
    const locationText = this.getLocationText(data.location, data.stationId, allStations);
    const typeText = this.getCrossoverTypeText(data.type);
    
    let content = `<div><span class="label">位置:</span> ${stationName}${locationText}</div>`;
    content += `<div><span class="label">类型:</span> ${typeText}</div>`;
    
    return content;
  }

  // 中心轨道内容
  static getCenterTrackContent(data, getStationName, allStations) {
    const stationName = getStationName(data.stationId);
    const locationText = this.getLocationText(data.location, data.stationId, allStations);
    const typeText = this.getCenterTrackTypeText(data.type);
    
    let content = `<div><span class="label">位置:</span> ${stationName}${locationText}</div>`;
    content += `<div><span class="label">类型:</span> ${typeText}</div>`;
    
    return content;
  }

  // 侧线内容
  static getSidingContent(data, getStationName, allStations) {
    const directionText = data.direction === 'out-up' ? '上行引出线' : '下行引出线';
    const styleText = data.style === 'dashed' ? ' (虚线)' : '';
    const lengthText = data.length ? `长度: ${data.length}px` : '';
    
    let content = `<div><span class="label">标签:</span> ${data.label || '未命名'}</div>`;
    content += `<div><span class="label">方向:</span> ${directionText}${styleText}</div>`;
    
    if (data.stationId) {
      const locationText = this.getLocationText(data.location, data.stationId, allStations);
      content += `<div><span class="label">位置:</span> ${getStationName(data.stationId)}${locationText}</div>`;
    }
    
    if (lengthText) content += `<div><span class="label">${lengthText}</span></div>`;
    
    return content;
  }

  // 车辆基地内容
  static getDepotContent(data, getStationName) {
    let content = `<div><span class="label">名称:</span> ${data.name}</div>`;
    content += `<div><span class="label">状态:</span> ${data.status}</div>`;
    
    if (data.connectionStationName) {
      content += `<div><span class="label">连接车站:</span> ${data.connectionStationName}</div>`;
    }
    
    return content;
  }

  // 获取位置文本（站前/站后）
  static getLocationText(location, stationId, allStations) {
    if (!allStations || allStations.length === 0) return location;
    
    const station = allStations.find(s => s.id === stationId);
    if (!station) return location;
    
    const visibleStations = allStations.filter(s => !s.hide).sort((a, b) => a.column - b.column);
    const stationIndex = visibleStations.findIndex(s => s.id === stationId);
    
    if (location === 'west' || location === 'entry') {
      return stationIndex === 0 ? '站前' : '站后';
    } else {
      return stationIndex === visibleStations.length - 1 ? '站后' : '站前';
    }
  }

  // 获取渡线类型文本
  static getCrossoverTypeText(type) {
    if (type === 'up-down' || type === 'down-up') return '单渡线';
    if (type === 'double' || type === 1) return '交叉渡线';
    return '渡线';
  }

  // 获取中心轨道类型文本
  static getCenterTrackTypeText(type) {
    switch (type) {
      case 'double-stub-return': return '双停车线（折返）';
      case 'double-stub': return '双停车线';
      case 'through': return '通过式停车线';
      default: return '停车线';
    }
  }
}