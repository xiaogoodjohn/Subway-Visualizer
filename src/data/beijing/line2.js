export default {
  stations: [
    // --- Line 2 (Loop Line: Clockwise / Outer Loop Direction) ---
    { id: 'xizhimen', name: '西直门', status: '运营中', hide: false, column: 1, yOffset: 0, note: '换乘 4号线 13号线' },
    { id: 'jishuitan', name: '积水潭', status: '运营中', hide: false, column: 2, yOffset: 0, note: '连接太平湖车辆段' },
    { id: 'guloudajie', name: '鼓楼大街', status: '运营中', hide: false, column: 3, yOffset: 0, note: '换乘 8号线' },
    { id: 'andingmen', name: '安定门', status: '运营中', hide: false, column: 4, yOffset: 0 },
    { id: 'yonghegong', name: '雍和宫', status: '运营中', hide: false, column: 5, yOffset: 0, note: '换乘 5号线' },
    { id: 'dongzhimen', name: '东直门', status: '运营中', hide: false, column: 6, yOffset: 0, note: '换乘 13号线 首都机场线' },
    { id: 'dongsishitiao', name: '东四十条', status: '运营中', hide: false, column: 7, yOffset: 0 },
    { id: 'chaoyangmen', name: '朝阳门', status: '运营中', hide: false, column: 8, yOffset: 0, note: '换乘 6号线' },
    { id: 'jianguomen', name: '建国门', status: '运营中', hide: false, column: 9, yOffset: 0, note: '换乘 1号线' },
    { id: 'beijingzhan', name: '北京站', status: '运营中', hide: false, column: 10, yOffset: 0, note: '连接国铁' },
    { id: 'chongwenmen', name: '崇文门', status: '运营中', hide: false, column: 11, yOffset: 0, note: '换乘 5号线' },
    { id: 'qianmen', name: '前门', status: '运营中', hide: false, column: 12, yOffset: 0, note: '换乘 8号线' },
    { id: 'hepingmen', name: '和平门', status: '运营中', hide: false, column: 13, yOffset: 0 },
    { id: 'xuanwumen', name: '宣武门', status: '运营中', hide: false, column: 14, yOffset: 0, note: '换乘 4号线' },
    { id: 'changchunjie', name: '长椿街', status: '运营中', hide: false, column: 15, yOffset: 0 },
    { id: 'fuxingmen', name: '复兴门', status: '运营中', hide: false, column: 16, yOffset: 0, note: '换乘 1号线' },
    { id: 'fuchengmen', name: '阜成门', status: '运营中', hide: false, column: 17, yOffset: 0 },
    { id: 'chegongzhuang', name: '车公庄', status: '运营中', hide: false, column: 18, yOffset: 0, note: '换乘 6号线' },
  ],
  tunnels: [
    // --- Main Loop Tunnels (Clockwise / Outer Loop) ---
    // Xizhimen -> Jishuitan - Single track maintenance section example
    { id: 't_xizhimen_jishuitan_up', source: 'xizhimen', target: 'jishuitan', status: '运营中', progress: 100, direction: 'up' }, // Outer Loop
    { id: 't_xizhimen_jishuitan_down', source: 'xizhimen', target: 'jishuitan', status: '运营中', progress: 100, direction: 'up&down', type: 'single' }, // Inner Loop - Single track for maintenance

    // Jishuitan -> Guloudajie
    { id: 't_jishuitan_guloudajie_up', source: 'jishuitan', target: 'guloudajie', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_jishuitan_guloudajie_down', source: 'jishuitan', target: 'guloudajie', status: '运营中', progress: 100, direction: 'down' },

    // Guloudajie -> Andingmen
    { id: 't_guloudajie_andingmen_up', source: 'guloudajie', target: 'andingmen', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_guloudajie_andingmen_down', source: 'guloudajie', target: 'andingmen', status: '运营中', progress: 100, direction: 'down' },

    // Andingmen -> Yonghegong
    { id: 't_andingmen_yonghegong_up', source: 'andingmen', target: 'yonghegong', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_andingmen_yonghegong_down', source: 'andingmen', target: 'yonghegong', status: '运营中', progress: 100, direction: 'down' },

    // Yonghegong -> Dongzhimen - Single track section example
    { id: 't_yonghegong_dongzhimen_up', source: 'yonghegong', target: 'dongzhimen', status: '运营中', progress: 100, direction: 'up&down', type: 'single' },
    { id: 't_yonghegong_dongzhimen_down', source: 'yonghegong', target: 'dongzhimen', status: '运营中', progress: 100, direction: 'down' },

    // Dongzhimen -> Dongsishitiao
    { id: 't_dongzhimen_dongsishitiao_up', source: 'dongzhimen', target: 'dongsishitiao', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_dongzhimen_dongsishitiao_down', source: 'dongzhimen', target: 'dongsishitiao', status: '运营中', progress: 100, direction: 'down' },

    // Dongsishitiao -> Chaoyangmen
    { id: 't_dongsishitiao_chaoyangmen_up', source: 'dongsishitiao', target: 'chaoyangmen', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_dongsishitiao_chaoyangmen_down', source: 'dongsishitiao', target: 'chaoyangmen', status: '运营中', progress: 100, direction: 'down' },

    // Chaoyangmen -> Jianguomen
    { id: 't_chaoyangmen_jianguomen_up', source: 'chaoyangmen', target: 'jianguomen', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_chaoyangmen_jianguomen_down', source: 'chaoyangmen', target: 'jianguomen', status: '运营中', progress: 100, direction: 'down' },

    // Jianguomen -> Beijingzhan
    { id: 't_jianguomen_beijingzhan_up', source: 'jianguomen', target: 'beijingzhan', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_jianguomen_beijingzhan_down', source: 'jianguomen', target: 'beijingzhan', status: '运营中', progress: 100, direction: 'down' },

    // Beijingzhan -> Chongwenmen
    { id: 't_beijingzhan_chongwenmen_up', source: 'beijingzhan', target: 'chongwenmen', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_beijingzhan_chongwenmen_down', source: 'beijingzhan', target: 'chongwenmen', status: '运营中', progress: 100, direction: 'down' },

    // Chongwenmen -> Qianmen
    { id: 't_chongwenmen_qianmen_up', source: 'chongwenmen', target: 'qianmen', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_chongwenmen_qianmen_down', source: 'chongwenmen', target: 'qianmen', status: '运营中', progress: 100, direction: 'down' },

    // Qianmen -> Hepingmen
    { id: 't_qianmen_hepingmen_up', source: 'qianmen', target: 'hepingmen', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_qianmen_hepingmen_down', source: 'qianmen', target: 'hepingmen', status: '运营中', progress: 100, direction: 'down' },

    // Hepingmen -> Xuanwumen
    { id: 't_hepingmen_xuanwumen_up', source: 'hepingmen', target: 'xuanwumen', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_hepingmen_xuanwumen_down', source: 'hepingmen', target: 'xuanwumen', status: '运营中', progress: 100, direction: 'down' },

    // Xuanwumen -> Changchunjie
    { id: 't_xuanwumen_changchunjie_up', source: 'xuanwumen', target: 'changchunjie', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_xuanwumen_changchunjie_down', source: 'xuanwumen', target: 'changchunjie', status: '运营中', progress: 100, direction: 'down' },

    // Changchunjie -> Fuxingmen
    { id: 't_changchunjie_fuxingmen_up', source: 'changchunjie', target: 'fuxingmen', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_changchunjie_fuxingmen_down', source: 'changchunjie', target: 'fuxingmen', status: '运营中', progress: 100, direction: 'down' },

    // Fuxingmen -> Fuchengmen
    { id: 't_fuxingmen_fuchengmen_up', source: 'fuxingmen', target: 'fuchengmen', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_fuxingmen_fuchengmen_down', source: 'fuxingmen', target: 'fuchengmen', status: '运营中', progress: 100, direction: 'down' },

    // Fuchengmen -> Chegongzhuang
    { id: 't_fuchengmen_chegongzhuang_up', source: 'fuchengmen', target: 'chegongzhuang', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_fuchengmen_chegongzhuang_down', source: 'fuchengmen', target: 'chegongzhuang', status: '运营中', progress: 100, direction: 'down' },

    // Chegongzhuang -> Xizhimen (Closing the Loop)
    { id: 't_chegongzhuang_xizhimen_up', source: 'chegongzhuang', target: 'xizhimen', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_chegongzhuang_xizhimen_down', source: 'chegongzhuang', target: 'xizhimen', status: '运营中', progress: 100, direction: 'down' },
  ],
  depots: [
    { id: 'd_taipinghu', name: '太平湖车辆段', status: '运营中', connectionType: 'station', connectionTargetId: 'jishuitan', offset: 0, yOffset: -100 },
  ],
  crossovers: [
    { id: 'c_jishuitan', stationId: 'jishuitan', type: 'double', location: 'west' }, // Depot access & crossover
    { id: 'c_andingmen', stationId: 'andingmen', type: 'single', location: 'east' }, // Siding
    { id: 'c_yonghegong', stationId: 'yonghegong', type: 'single', location: 'west', note: '5号线联络线' },
    { id: 'c_jianguomen', stationId: 'jianguomen', type: 'single', location: 'north', note: '1号线联络线 (北永)' },
    { id: 'c_beijingzhan', stationId: 'beijingzhan', type: 'double', location: 'both', note: '国铁联络线及折返' },
    { id: 'c_hepingmen', stationId: 'hepingmen', type: 'single', location: 'west' }, // Siding
    { id: 'c_fuxingmen', stationId: 'fuxingmen', type: 'single', location: 'south', note: '1号线联络线 (长礼)' },
    { id: 'c_xizhimen', stationId: 'xizhimen', type: 'double', location: 'north' }, // Near depot access
  ],
};