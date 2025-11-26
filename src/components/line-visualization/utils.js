// 状态颜色映射
export const getStatusColor = (status) => {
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

// 轨道样式映射
export const getTrackStyle = (status) => {
  // Solid for operational or fully physically complete (connected/track laid)
  const solidStatuses = ['已开通', '运营', '运营中', '试运行', '铺轨', '已贯通', '装修', '设备安装', '停运改造', '暂缓开通'];
  if (solidStatuses.includes(status)) {
    return 'none';
  }
  // Dashed for ongoing structural work
  return '5,5';
};

// 检查是否为环线
export const isLoopLine = (data) => {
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

// 毛玻璃效果相关函数已移至 GlassEffectController.vue
// 如需使用毛玻璃效果，请导入 GlassEffectController 组件