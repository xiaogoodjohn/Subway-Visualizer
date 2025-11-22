export default {
  stations: [
    // 天津地铁6号线（南孙庄站-梅林路站）
    { id: 'nansunzhuang', name: '南孙庄', status: '运营中', hide: false, column: 1, yOffset: 0 },
    { id: 'xinzhuang', name: '新庄', status: '运营中', hide: false, column: 2, yOffset: 0 },
    { id: 'nancang', name: '南仓', status: '运营中', hide: false, column: 3, yOffset: 0 },
    { id: 'tianmu', name: '天穆', status: '运营中', hide: false, column: 4, yOffset: 0 },
    { id: 'beiyang', name: '北洋', status: '运营中', hide: false, column: 5, yOffset: 0 },
    { id: 'hongqili', name: '洪湖里', status: '运营中', hide: false, column: 6, yOffset: 0, note: '换乘 1号线' },
    { id: 'xizhan', name: '西站', status: '运营中', hide: false, column: 7, yOffset: 0, note: '换乘 1号线' },
    { id: 'beijiao', name: '北郊', status: '运营中', hide: false, column: 8, yOffset: 0 },
    { id: 'tianjinbinhaiguangchang', name: '天津滨海广场', status: '运营中', hide: false, column: 9, yOffset: 0 },
    { id: 'yiyuanlu', name: '宜园路', status: '运营中', hide: false, column: 10, yOffset: 0 },
    { id: 'tianjin', name: '天津宾馆', status: '运营中', hide: false, column: 11, yOffset: 0, note: '换乘 2号线' },
    { id: 'yingkoudao', name: '营口道', status: '运营中', hide: false, column: 12, yOffset: 0 },
    { id: 'nanjinglu', name: '南京路', status: '运营中', hide: false, column: 13, yOffset: 0 },
    { id: 'jinzhonglu', name: '金钟河大街', status: '运营中', hide: false, column: 14, yOffset: 0, note: '换乘 5号线' },
    { id: 'waihuandonglu', name: '外环东路', status: '运营中', hide: false, column: 15, yOffset: 0 },
    { id: 'donglidao', name: '东丽', status: '运营中', hide: false, column: 16, yOffset: 0 },
    { id: 'meilin', name: '梅林路', status: '运营中', hide: false, column: 17, yOffset: 0 },
  ],
  tunnels: [
    // 天津地铁6号线区间隧道
    { id: 't_nansunzhuang_xinzhuang_up', source: 'nansunzhuang', target: 'xinzhuang', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_nansunzhuang_xinzhuang_down', source: 'nansunzhuang', target: 'xinzhuang', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_xinzhuang_nancang_up', source: 'xinzhuang', target: 'nancang', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_xinzhuang_nancang_down', source: 'xinzhuang', target: 'nancang', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_nancang_tianmu_up', source: 'nancang', target: 'tianmu', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_nancang_tianmu_down', source: 'nancang', target: 'tianmu', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_tianmu_beiyang_up', source: 'tianmu', target: 'beiyang', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_tianmu_beiyang_down', source: 'tianmu', target: 'beiyang', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_beiyang_hongqili_up', source: 'beiyang', target: 'hongqili', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_beiyang_hongqili_down', source: 'beiyang', target: 'hongqili', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_hongqili_xizhan_up', source: 'hongqili', target: 'xizhan', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_hongqili_xizhan_down', source: 'hongqili', target: 'xizhan', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_xizhan_beijiao_up', source: 'xizhan', target: 'beijiao', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_xizhan_beijiao_down', source: 'xizhan', target: 'beijiao', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_beijiao_tianjinbinhaiguangchang_up', source: 'beijiao', target: 'tianjinbinhaiguangchang', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_beijiao_tianjinbinhaiguangchang_down', source: 'beijiao', target: 'tianjinbinhaiguangchang', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_tianjinbinhaiguangchang_yiyuanlu_up', source: 'tianjinbinhaiguangchang', target: 'yiyuanlu', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_tianjinbinhaiguangchang_yiyuanlu_down', source: 'tianjinbinhaiguangchang', target: 'yiyuanlu', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_yiyuanlu_tianjin_up', source: 'yiyuanlu', target: 'tianjin', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_yiyuanlu_tianjin_down', source: 'yiyuanlu', target: 'tianjin', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_tianjin_yingkoudao_up', source: 'tianjin', target: 'yingkoudao', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_tianjin_yingkoudao_down', source: 'tianjin', target: 'yingkoudao', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_yingkoudao_nanjinglu_up', source: 'yingkoudao', target: 'nanjinglu', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_yingkoudao_nanjinglu_down', source: 'yingkoudao', target: 'nanjinglu', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_nanjinglu_jinzhonglu_up', source: 'nanjinglu', target: 'jinzhonglu', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_nanjinglu_jinzhonglu_down', source: 'nanjinglu', target: 'jinzhonglu', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_jinzhonglu_waihuandonglu_up', source: 'jinzhonglu', target: 'waihuandonglu', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_jinzhonglu_waihuandonglu_down', source: 'jinzhonglu', target: 'waihuandonglu', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_waihuandonglu_donglidao_up', source: 'waihuandonglu', target: 'donglidao', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_waihuandonglu_donglidao_down', source: 'waihuandonglu', target: 'donglidao', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_donglidao_meilin_up', source: 'donglidao', target: 'meilin', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_donglidao_meilin_down', source: 'donglidao', target: 'meilin', status: '运营中', progress: 100, direction: 'down' },
  ],
  depots: [
    { id: 'd_nansunzhuang', name: '南孙庄车辆段', status: '运营中', connectionType: 'station', connectionTargetId: 'nansunzhuang', offset: -60, yOffset: -80 },
  ],
  crossovers: [
    { id: 'c_hongqili', stationId: 'hongqili', type: 'double', location: 'west' },
    { id: 'c_xizhan', stationId: 'xizhan', type: 'single', location: 'east' },
    { id: 'c_tianjin', stationId: 'tianjin', type: 'double', location: 'west' },
  ],
};