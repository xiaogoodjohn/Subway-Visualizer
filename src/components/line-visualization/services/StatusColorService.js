// 状态颜色和样式服务 - 统一管理所有状态相关的颜色和样式
export class StatusColorService {
  // 状态颜色映射
  static getStatusColor(status) {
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
  }

  // 轨道样式映射
  static getTrackStyle(status) {
    // Solid for operational or fully physically complete (connected/track laid)
    const solidStatuses = [
      '已开通', '运营', '运营中', '试运行', '铺轨', 
      '已贯通', '装修', '设备安装', '停运改造', '暂缓开通'
    ];
    return solidStatuses.includes(status) ? 'none' : '5,5';
  }

  // 获取元素悬停时的颜色
  static getHoverColor(baseColor) {
    // 将基础颜色调亮作为悬停颜色
    if (baseColor.startsWith('#')) {
      const hex = baseColor.slice(1);
      const r = parseInt(hex.substr(0, 2), 16);
      const g = parseInt(hex.substr(2, 2), 16);
      const b = parseInt(hex.substr(4, 2), 16);
      
      // 增加亮度
      const lighterR = Math.min(255, r + 30);
      const lighterG = Math.min(255, g + 30);
      const lighterB = Math.min(255, b + 30);
      
      return `#${lighterR.toString(16).padStart(2, '0')}${lighterG.toString(16).padStart(2, '0')}${lighterB.toString(16).padStart(2, '0')}`;
    }
    return baseColor;
  }
}