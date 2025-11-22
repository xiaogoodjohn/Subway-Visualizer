export default {
  stations: [
    // --- 车站类型展示 ---
    // 普通车站 - 不同状态
    { id: 'start_station', name: '起点站', status: '运营中', hide: false, column: 1, yOffset: 0, note: '线路起点' },
    { id: 'construction_station', name: '施工站', status: '土方&主体施工', hide: false, column: 2, yOffset: 0, note: '正在建设中' },
    { id: 'planning_station', name: '规划站', status: '规划中', hide: false, column: 3, yOffset: 0, note: '远期规划' },
    
    // 区间风井
    { id: 'ventilation_shaft_1', name: '风井1号', status: '运营中', hide: false, column: 4, yOffset: 0, type: 'ventilation_shaft', note: '区间风井' },
    
    // 换乘站
    { id: 'transfer_station_1', name: '换乘站东', status: '运营中', hide: false, column: 5, yOffset: 0, note: '换乘2号线' },
    
    // 终点站
    { id: 'terminal_station', name: '终点站', status: '运营中', hide: false, column: 6, yOffset: 0, note: '线路终点' },
    
    // 支线车站
    { id: 'branch_station_1', name: '支线站A', status: '设备安装', hide: false, column: 3, yOffset: 80, note: '支线线路' },
    { id: 'branch_station_2', name: '支线站B', status: '装修', hide: false, column: 4, yOffset: 80, note: '支线终点' },
  ],
  tunnels: [
    // --- 区间类型展示 ---
    // 正线区间 - 不同状态
    { id: 't_start_construction_up', source: 'start_station', target: 'construction_station', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_start_construction_down', source: 'start_station', target: 'construction_station', status: '运营中', progress: 100, direction: 'down' },
    
    // 施工区间
    { id: 't_construction_planning_up', source: 'construction_station', target: 'planning_station', status: '盾构施工中', progress: 45, direction: 'up' },
    { id: 't_construction_planning_down', source: 'construction_station', target: 'planning_station', status: '土方&主体施工', progress: 30, direction: 'down' },
    
    // 单线区间
    { id: 't_planning_vent_single', source: 'planning_station', target: 'ventilation_shaft_1', status: '已贯通', progress: 100, direction: 'up&down', type: 'single' },
    
    // 完工区间
    { id: 't_vent_transfer_up', source: 'ventilation_shaft_1', target: 'transfer_station_1', status: '铺轨', progress: 85, direction: 'up' },
    { id: 't_vent_transfer_down', source: 'ventilation_shaft_1', target: 'transfer_station_1', status: '铺轨', progress: 85, direction: 'down' },
    
    // 试运行区间
    { id: 't_transfer_terminal_up', source: 'transfer_station_1', target: 'terminal_station', status: '试运行', progress: 100, direction: 'up' },
    { id: 't_transfer_terminal_down', source: 'transfer_station_1', target: 'terminal_station', status: '试运行', progress: 100, direction: 'down' },
    
    // 支线区间
    { id: 't_branch_1_up', source: 'construction_station', target: 'branch_station_1', status: '设备安装', progress: 70, direction: 'up' },
    { id: 't_branch_1_down', source: 'construction_station', target: 'branch_station_1', status: '设备安装', progress: 70, direction: 'down' },
    
    { id: 't_branch_2_up', source: 'branch_station_1', target: 'branch_station_2', status: '装修', progress: 90, direction: 'up' },
    { id: 't_branch_2_down', source: 'branch_station_1', target: 'branch_station_2', status: '装修', progress: 90, direction: 'down' },
    
    // 环线连接（从终点回到起点）
    { id: 't_loop_return_up', source: 'terminal_station', target: 'start_station', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_loop_return_down', source: 'terminal_station', target: 'start_station', status: '运营中', progress: 100, direction: 'down' },
  ],
  depots: [
    // --- 车辆段和停车场展示 ---
    // 主车辆段
    { id: 'main_depot', name: '主车辆段', status: '运营中', connectionType: 'station', connectionTargetId: 'start_station', offset: -60, yOffset: -80 },
    
    // 停车场
    { id: 'parking_lot', name: '停车场', status: '设备安装', connectionType: 'station', connectionTargetId: 'transfer_station_1', offset: 60, yOffset: -80 },
    
    // 规划车辆段
    { id: 'planning_depot', name: '规划车辆段', status: '规划中', connectionType: 'station', connectionTargetId: 'branch_station_2', offset: 60, yOffset: 80 },
  ],
  crossovers: [
    // --- 渡线类型展示 ---
    // 双渡线（用于折返）
    { id: 'c_start_station', stationId: 'start_station', type: 'double', location: 'west', note: '起点折返线' },
    
    // 单渡线
    { id: 'c_construction_station', stationId: 'construction_station', type: 'single', location: 'east', note: '侧线' },
    
    // 双渡线（换乘连接）
    { id: 'c_transfer_station_west', stationId: 'transfer_station_1', type: 'double', location: 'west', note: '换乘联络线' },
    
    // 单渡线（支线连接）
    { id: 'c_branch_connection', stationId: 'construction_station', type: 'single', location: 'north', note: '支线连接' },
    
    // 终点站渡线
    { id: 'c_terminal_station', stationId: 'terminal_station', type: 'double', location: 'east', note: '终点折返线' },
    
    // 维修渡线
    { id: 'c_planning_station', stationId: 'planning_station', type: 'single', location: 'east', note: '维修线' },
  ],
};