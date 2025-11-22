export default {
  stations: [
    // 天津地铁2号线（曹庄站-滨海国际机场站）
    { id: 'caozhuang', name: '曹庄', status: '运营中', hide: false, column: 1, yOffset: 0 },
    { id: 'fenghua', name: '丰华', status: '运营中', hide: false, column: 2, yOffset: 0 },
    { id: 'yaowa', name: '瑶洼', status: '运营中', hide: false, column: 3, yOffset: 0 },
    { id: 'waihuan', name: '外环', status: '运营中', hide: false, column: 4, yOffset: 0 },
    { id: 'cuizhuang', name: '翠阜', status: '运营中', hide: false, column: 5, yOffset: 0 },
    { id: 'tianwaitian', name: '天纬路', status: '运营中', hide: false, column: 6, yOffset: 0 },
    { id: 'jinzhong', name: '金钟', status: '运营中', hide: false, column: 7, yOffset: 0 },
    { id: 'beijie', name: '北里', status: '运营中', hide: false, column: 8, yOffset: 0 },
    { id: 'guanghua', name: '广开四马路', status: '运营中', hide: false, column: 9, yOffset: 0 },
    { id: 'haiguangsi', name: '海光寺', status: '运营中', hide: false, column: 10, yOffset: 0, note: '换乘 1号线' },
    { id: 'nanlou', name: '南楼', status: '运营中', hide: false, column: 11, yOffset: 0, note: '换乘 5号线' },
    { id: 'youyibei', name: '友谊路北', status: '运营中', hide: false, column: 12, yOffset: 0 },
    { id: 'youyinan', name: '友谊路南', status: '运营中', hide: false, column: 13, yOffset: 0 },
    { id: 'tianjin', name: '天津宾馆', status: '运营中', hide: false, column: 14, yOffset: 0, note: '换乘 6号线' },
    { id: 'yizhan', name: '一站', status: '运营中', hide: false, column: 15, yOffset: 0 },
    { id: 'limin', name: '礼明', status: '运营中', hide: false, column: 16, yOffset: 0 },
    { id: 'guanghua2', name: '广开', status: '运营中', hide: false, column: 17, yOffset: 0 },
    { id: 'xiawang', name: '夏康', status: '运营中', hide: false, column: 18, yOffset: 0 },
    { id: 'tianjinairport', name: '滨海国际机场', status: '运营中', hide: false, column: 19, yOffset: 0 },
  ],
  tunnels: [
    // 天津地铁2号线区间隧道
    { id: 't_caozhuang_fenghua_up', source: 'caozhuang', target: 'fenghua', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_caozhuang_fenghua_down', source: 'caozhuang', target: 'fenghua', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_fenghua_yaowa_up', source: 'fenghua', target: 'yaowa', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_fenghua_yaowa_down', source: 'fenghua', target: 'yaowa', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_yaowa_waihuan_up', source: 'yaowa', target: 'waihuan', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_yaowa_waihuan_down', source: 'yaowa', target: 'waihuan', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_waihuan_cuizhuang_up', source: 'waihuan', target: 'cuizhuang', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_waihuan_cuizhuang_down', source: 'waihuan', target: 'cuizhuang', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_cuizhuang_tianwaitian_up', source: 'cuizhuang', target: 'tianwaitian', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_cuizhuang_tianwaitian_down', source: 'cuizhuang', target: 'tianwaitian', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_tianwaitian_jinzhong_up', source: 'tianwaitian', target: 'jinzhong', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_tianwaitian_jinzhong_down', source: 'tianwaitian', target: 'jinzhong', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_jinzhong_beijie_up', source: 'jinzhong', target: 'beijie', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_jinzhong_beijie_down', source: 'jinzhong', target: 'beijie', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_beijie_guanghua_up', source: 'beijie', target: 'guanghua', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_beijie_guanghua_down', source: 'beijie', target: 'guanghua', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_guanghua_haiguangsi_up', source: 'guanghua', target: 'haiguangsi', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_guanghua_haiguangsi_down', source: 'guanghua', target: 'haiguangsi', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_haiguangsi_nanlou_up', source: 'haiguangsi', target: 'nanlou', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_haiguangsi_nanlou_down', source: 'haiguangsi', target: 'nanlou', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_nanlou_youyibei_up', source: 'nanlou', target: 'youyibei', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_nanlou_youyibei_down', source: 'nanlou', target: 'youyibei', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_youyibei_youyinan_up', source: 'youyibei', target: 'youyinan', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_youyibei_youyinan_down', source: 'youyibei', target: 'youyinan', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_youyinan_tianjin_up', source: 'youyinan', target: 'tianjin', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_youyinan_tianjin_down', source: 'youyinan', target: 'tianjin', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_tianjin_yizhan_up', source: 'tianjin', target: 'yizhan', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_tianjin_yizhan_down', source: 'tianjin', target: 'yizhan', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_yizhan_limin_up', source: 'yizhan', target: 'limin', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_yizhan_limin_down', source: 'yizhan', target: 'limin', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_limin_guanghua2_up', source: 'limin', target: 'guanghua2', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_limin_guanghua2_down', source: 'limin', target: 'guanghua2', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_guanghua2_xiawang_up', source: 'guanghua2', target: 'xiawang', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_guanghua2_xiawang_down', source: 'guanghua2', target: 'xiawang', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_xiawang_tianjinairport_up', source: 'xiawang', target: 'tianjinairport', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_xiawang_tianjinairport_down', source: 'xiawang', target: 'tianjinairport', status: '运营中', progress: 100, direction: 'down' },
  ],
  depots: [
    { id: 'd_caozhuang', name: '曹庄车辆段', status: '运营中', connectionType: 'station', connectionTargetId: 'caozhuang', offset: -60, yOffset: -80 },
    { id: 'd_tianjinairport', name: '机场车辆段', status: '运营中', connectionType: 'station', connectionTargetId: 'tianjinairport', offset: 60, yOffset: 80 },
  ],
  crossovers: [
    { id: 'c_haiguangsi', stationId: 'haiguangsi', type: 'double', location: 'west' },
    { id: 'c_nanlou', stationId: 'nanlou', type: 'single', location: 'east' },
    { id: 'c_tianjin', stationId: 'tianjin', type: 'double', location: 'west' },
  ],
};