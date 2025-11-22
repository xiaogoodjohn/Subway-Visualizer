export default {
  stations: [
    // 天津地铁3号线（南站-天津站）
    { id: 'nanzhan', name: '南站', status: '运营中', hide: false, column: 1, yOffset: 0 },
    { id: 'yangliuqing', name: '杨柳青', status: '运营中', hide: false, column: 2, yOffset: 0 },
    { id: 'caizhuang', name: '菜卓', status: '运营中', hide: false, column: 3, yOffset: 0 },
    { id: 'zhangguizhuang', name: '张贵庄', status: '运营中', hide: false, column: 4, yOffset: 0 },
    { id: 'waihuanxilu', name: '外环西路', status: '运营中', hide: false, column: 5, yOffset: 0 },
    { id: 'zhongbeizhen', name: '中北镇', status: '运营中', hide: false, column: 6, yOffset: 0 },
    { id: 'tiyuan', name: '体育中心', status: '运营中', hide: false, column: 7, yOffset: 0 },
    { id: 'wangdingdi', name: '王顶堤', status: '运营中', hide: false, column: 8, yOffset: 0 },
    { id: 'huaqiang', name: '华强', status: '运营中', hide: false, column: 9, yOffset: 0 },
    { id: 'xigu', name: '西沽', status: '运营中', hide: false, column: 10, yOffset: 0 },
    { id: 'tieling', name: '铁铃', status: '运营中', hide: false, column: 11, yOffset: 0 },
    { id: 'changhong', name: '长虹', status: '运营中', hide: false, column: 12, yOffset: 0 },
    { id: 'dingzigu', name: '丁字沽', status: '运营中', hide: false, column: 13, yOffset: 0 },
    { id: 'tienu', name: '铁怒', status: '运营中', hide: false, column: 14, yOffset: 0 },
    { id: 'beijiao', name: '北郊', status: '运营中', hide: false, column: 15, yOffset: 0 },
    { id: 'tianjinzhan', name: '天津站', status: '运营中', hide: false, column: 16, yOffset: 0, note: '换乘 2号线 9号线' },
  ],
  tunnels: [
    // 天津地铁3号线区间隧道
    { id: 't_nanzhan_yangliuqing_up', source: 'nanzhan', target: 'yangliuqing', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_nanzhan_yangliuqing_down', source: 'nanzhan', target: 'yangliuqing', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_yangliuqing_caizhuang_up', source: 'yangliuqing', target: 'caizhuang', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_yangliuqing_caizhuang_down', source: 'yangliuqing', target: 'caizhuang', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_caizhuang_zhangguizhuang_up', source: 'caizhuang', target: 'zhangguizhuang', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_caizhuang_zhangguizhuang_down', source: 'caizhuang', target: 'zhangguizhuang', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_zhangguizhuang_waihuanxilu_up', source: 'zhangguizhuang', target: 'waihuanxilu', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_zhangguizhuang_waihuanxilu_down', source: 'zhangguizhuang', target: 'waihuanxilu', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_waihuanxilu_zhongbeizhen_up', source: 'waihuanxilu', target: 'zhongbeizhen', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_waihuanxilu_zhongbeizhen_down', source: 'waihuanxilu', target: 'zhongbeizhen', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_zhongbeizhen_tiyuan_up', source: 'zhongbeizhen', target: 'tiyuan', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_zhongbeizhen_tiyuan_down', source: 'zhongbeizhen', target: 'tiyuan', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_tiyuan_wangdingdi_up', source: 'tiyuan', target: 'wangdingdi', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_tiyuan_wangdingdi_down', source: 'tiyuan', target: 'wangdingdi', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_wangdingdi_huaqiang_up', source: 'wangdingdi', target: 'huaqiang', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_wangdingdi_huaqiang_down', source: 'wangdingdi', target: 'huaqiang', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_huaqiang_xigu_up', source: 'huaqiang', target: 'xigu', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_huaqiang_xigu_down', source: 'huaqiang', target: 'xigu', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_xigu_tieling_up', source: 'xigu', target: 'tieling', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_xigu_tieling_down', source: 'xigu', target: 'tieling', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_tieling_changhong_up', source: 'tieling', target: 'changhong', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_tieling_changhong_down', source: 'tieling', target: 'changhong', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_changhong_dingzigu_up', source: 'changhong', target: 'dingzigu', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_changhong_dingzigu_down', source: 'changhong', target: 'dingzigu', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_dingzigu_tienu_up', source: 'dingzigu', target: 'tienu', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_dingzigu_tienu_down', source: 'dingzigu', target: 'tienu', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_tienu_beijiao_up', source: 'tienu', target: 'beijiao', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_tienu_beijiao_down', source: 'tienu', target: 'beijiao', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_beijiao_tianjinzhan_up', source: 'beijiao', target: 'tianjinzhan', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_beijiao_tianjinzhan_down', source: 'beijiao', target: 'tianjinzhan', status: '运营中', progress: 100, direction: 'down' },
  ],
  depots: [
    { id: 'd_nanzhan', name: '南城车辆段', status: '运营中', connectionType: 'station', connectionTargetId: 'nanzhan', offset: -60, yOffset: -80 },
  ],
  crossovers: [
    { id: 't_zhongbeizhen', stationId: 'zhongbeizhen', type: 'double', location: 'west' },
    { id: 't_wangdingdi', stationId: 'wangdingdi', type: 'single', location: 'east' },
    { id: 't_tianjinzhan', stationId: 'tianjinzhan', type: 'double', location: 'west' },
  ],
};