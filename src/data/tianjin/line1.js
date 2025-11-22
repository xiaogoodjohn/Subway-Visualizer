export default {
  stations: [
    // 天津地铁1号线（刘园站-双林站）
    { id: 'liuyuan', name: '刘园', status: '运营中', hide: false, column: 1, yOffset: 0 },
    { id: 'xiqu', name: '西沽', status: '运营中', hide: false, column: 2, yOffset: 0 },
    { id: 'hongqili', name: '洪湖里', status: '运营中', hide: false, column: 3, yOffset: 0 },
    { id: 'xizhan', name: '西站', status: '运营中', hide: false, column: 4, yOffset: 0, note: '换乘 6号线' },
    { id: 'tiemenguan', name: '铁锅煽', status: '运营中', hide: false, column: 5, yOffset: 0 },
    { id: 'beizhan', name: '北站', status: '运营中', hide: false, column: 6, yOffset: 0 },
    { id: 'yishilu', name: '怡和路', status: '运营中', hide: false, column: 7, yOffset: 0 },
    { id: 'huayuan', name: '花园', status: '运营中', hide: false, column: 8, yOffset: 0 },
    { id: 'haiguangsi', name: '海光寺', status: '运营中', hide: false, column: 9, yOffset: 0 },
    { id: 'erweilu', name: '二纬路', status: '运营中', hide: false, column: 10, yOffset: 0 },
    { id: 'nanlou', name: '南楼', status: '运营中', hide: false, column: 11, yOffset: 0, note: '换乘 5号线' },
    { id: 'xiaobailou', name: '小白楼', status: '运营中', hide: false, column: 12, yOffset: 0 },
    { id: 'dabailou', name: '大营门', status: '运营中', hide: false, column: 13, yOffset: 0 },
    { id: 'xinhualu', name: '新华路', status: '运营中', hide: false, column: 14, yOffset: 0 },
    { id: 'xiaohaidi', name: '小海地', status: '运营中', hide: false, column: 15, yOffset: 0 },
    { id: 'shuanglin', name: '双林', status: '运营中', hide: false, column: 16, yOffset: 0 },
  ],
  tunnels: [
    // 天津地铁1号线区间隧道
    { id: 't_liuyuan_xiqu_up', source: 'liuyuan', target: 'xiqu', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_liuyuan_xiqu_down', source: 'liuyuan', target: 'xiqu', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_xiqu_hongqili_up', source: 'xiqu', target: 'hongqili', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_xiqu_hongqili_down', source: 'xiqu', target: 'hongqili', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_hongqili_xizhan_up', source: 'hongqili', target: 'xizhan', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_hongqili_xizhan_down', source: 'hongqili', target: 'xizhan', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_xizhan_tiemenguan_up', source: 'xizhan', target: 'tiemenguan', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_xizhan_tiemenguan_down', source: 'xizhan', target: 'tiemenguan', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_tiemenguan_beizhan_up', source: 'tiemenguan', target: 'beizhan', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_tiemenguan_beizhan_down', source: 'tiemenguan', target: 'beizhan', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_beizhan_yishilu_up', source: 'beizhan', target: 'yishilu', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_beizhan_yishilu_down', source: 'beizhan', target: 'yishilu', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_yishilu_huayuan_up', source: 'yishilu', target: 'huayuan', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_yishilu_huayuan_down', source: 'yishilu', target: 'huayuan', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_huayuan_haiguangsi_up', source: 'huayuan', target: 'haiguangsi', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_huayuan_haiguangsi_down', source: 'huayuan', target: 'haiguangsi', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_haiguangsi_erweilu_up', source: 'haiguangsi', target: 'erweilu', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_haiguangsi_erweilu_down', source: 'haiguangsi', target: 'erweilu', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_erweilu_nanlou_up', source: 'erweilu', target: 'nanlou', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_erweilu_nanlou_down', source: 'erweilu', target: 'nanlou', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_nanlou_xiaobailou_up', source: 'nanlou', target: 'xiaobailou', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_nanlou_xiaobailou_down', source: 'nanlou', target: 'xiaobailou', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_xiaobailou_dabailou_up', source: 'xiaobailou', target: 'dabailou', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_xiaobailou_dabailou_down', source: 'xiaobailou', target: 'dabailou', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_dabailou_xinhualu_up', source: 'dabailou', target: 'xinhualu', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_dabailou_xinhualu_down', source: 'dabailou', target: 'xinhualu', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_xinhualu_xiaohaidi_up', source: 'xinhualu', target: 'xiaohaidi', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_xinhualu_xiaohaidi_down', source: 'xinhualu', target: 'xiaohaidi', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_xiaohaidi_shuanglin_up', source: 'xiaohaidi', target: 'shuanglin', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_xiaohaidi_shuanglin_down', source: 'xiaohaidi', target: 'shuanglin', status: '运营中', progress: 100, direction: 'down' },
  ],
  depots: [
    { id: 'd_liuyuan', name: '刘园车辆段', status: '运营中', connectionType: 'station', connectionTargetId: 'liuyuan', offset: -60, yOffset: -80 },
    { id: 'd_shuanglin', name: '双林车辆段', status: '运营中', connectionType: 'station', connectionTargetId: 'shuanglin', offset: 60, yOffset: 80 },
  ],
  crossovers: [
    { id: 'c_xizhan', stationId: 'xizhan', type: 'double', location: 'west' },
    { id: 'c_nanlou', stationId: 'nanlou', type: 'single', location: 'east' },
    { id: 'c_xiaobailou', stationId: 'xiaobailou', type: 'double', location: 'west' },
  ],
};