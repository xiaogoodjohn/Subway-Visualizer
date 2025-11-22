export default {
  stations: [
    // 天津地铁9号线（天津站-东海路站）
    { id: 'tianjinzhan', name: '天津站', status: '运营中', hide: false, column: 1, yOffset: 0, note: '换乘 2号线 3号线' },
    { id: 'sanweilu', name: '三纬路', status: '运营中', hide: false, column: 2, yOffset: 0 },
    { id: 'dasanwei', name: '大纬', status: '运营中', hide: false, column: 3, yOffset: 0 },
    { id: 'tidong', name: '天津东', status: '运营中', hide: false, column: 4, yOffset: 0 },
    { id: 'zhangguizhuang', name: '张贵庄', status: '运营中', hide: false, column: 5, yOffset: 0 },
    { id: 'cuihuang', name: '翠黄', status: '运营中', hide: false, column: 6, yOffset: 0 },
    { id: 'waihuanxilu', name: '外环西路', status: '运营中', hide: false, column: 7, yOffset: 0 },
    { id: 'waihuandonglu', name: '外环东路', status: '运营中', hide: false, column: 8, yOffset: 0 },
    { id: 'donglidao', name: '东丽', status: '运营中', hide: false, column: 9, yOffset: 0 },
    { id: 'junzi', name: '军粮城', status: '运营中', hide: false, column: 10, yOffset: 0 },
    { id: 'xinqu', name: '新立', status: '运营中', hide: false, column: 11, yOffset: 0 },
    { id: 'xinyang', name: '新阳', status: '运营中', hide: false, column: 12, yOffset: 0 },
    { id: 'xinzhong', name: '新中', status: '运营中', hide: false, column: 13, yOffset: 0 },
    { id: 'tingtao', name: '蜚蠊', status: '运营中', hide: false, column: 14, yOffset: 0 },
    { id: 'donghai', name: '东海', status: '运营中', hide: false, column: 15, yOffset: 0 },
    { id: 'donghailu', name: '东海路', status: '运营中', hide: false, column: 16, yOffset: 0 },
  ],
  tunnels: [
    // 天津地铁9号线区间隧道
    { id: 't_tianjinzhan_sanweilu_up', source: 'tianjinzhan', target: 'sanweilu', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_tianjinzhan_sanweilu_down', source: 'tianjinzhan', target: 'sanweilu', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_sanweilu_dasanwei_up', source: 'sanweilu', target: 'dasanwei', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_sanweilu_dasanwei_down', source: 'sanweilu', target: 'dasanwei', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_dasanwei_tidong_up', source: 'dasanwei', target: 'tidong', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_dasanwei_tidong_down', source: 'dasanwei', target: 'tidong', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_tidong_zhangguizhuang_up', source: 'tidong', target: 'zhangguizhuang', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_tidong_zhangguizhuang_down', source: 'tidong', target: 'zhangguizhuang', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_zhangguizhuang_cuihuang_up', source: 'zhangguizhuang', target: 'cuihuang', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_zhangguizhuang_cuihuang_down', source: 'zhangguizhuang', target: 'cuihuang', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_cuihuang_waihuanxilu_up', source: 'cuihuang', target: 'waihuanxilu', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_cuihuang_waihuanxilu_down', source: 'cuihuang', target: 'waihuanxilu', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_waihuanxilu_waihuandonglu_up', source: 'waihuanxilu', target: 'waihuandonglu', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_waihuanxilu_waihuandonglu_down', source: 'waihuanxilu', target: 'waihuandonglu', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_waihuandonglu_donglidao_up', source: 'waihuandonglu', target: 'donglidao', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_waihuandonglu_donglidao_down', source: 'waihuandonglu', target: 'donglidao', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_donglidao_junzi_up', source: 'donglidao', target: 'junzi', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_donglidao_junzi_down', source: 'donglidao', target: 'junzi', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_junzi_xinqu_up', source: 'junzi', target: 'xinqu', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_junzi_xinqu_down', source: 'junzi', target: 'xinqu', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_xinqu_xinyang_up', source: 'xinqu', target: 'xinyang', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_xinqu_xinyang_down', source: 'xinqu', target: 'xinyang', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_xinyang_xinzhong_up', source: 'xinyang', target: 'xinzhong', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_xinyang_xinzhong_down', source: 'xinyang', target: 'xinzhong', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_xinzhong_tingtao_up', source: 'xinzhong', target: 'tingtao', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_xinzhong_tingtao_down', source: 'xinzhong', target: 'tingtao', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_tingtao_donghai_up', source: 'tingtao', target: 'donghai', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_tingtao_donghai_down', source: 'tingtao', target: 'donghai', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_donghai_donghailu_up', source: 'donghai', target: 'donghailu', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_donghai_donghailu_down', source: 'donghai', target: 'donghailu', status: '运营中', progress: 100, direction: 'down' },
  ],
  depots: [
    { id: 'd_tianjinzhan', name: '天津站车辆段', status: '运营中', connectionType: 'station', connectionTargetId: 'tianjinzhan', offset: -60, yOffset: -80 },
    { id: 'd_donghailu', name: '东海路车辆段', status: '运营中', connectionType: 'station', connectionTargetId: 'donghailu', offset: 60, yOffset: 80 },
  ],
  crossovers: [
    { id: 't_tianjinzhan', stationId: 'tianjinzhan', type: 'double', location: 'west' },
    { id: 't_zhangguizhuang', stationId: 'zhangguizhuang', type: 'single', location: 'east' },
    { id: 't_donglidao', stationId: 'donglidao', type: 'double', location: 'west' },
  ],
};