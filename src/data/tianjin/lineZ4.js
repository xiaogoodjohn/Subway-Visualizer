export default {
  // ----------------------------------------------------------------
  // 1. 车站定义 (Stations)
  // 保持不变，颜色映射：蓝色=装修，深绿=运营中，草绿=试运行，黄=盾构，红=暂缓
  // ----------------------------------------------------------------
  stations: [
    // --- 北段：蓝色 (装修) ---
    { id: 'zhaishang', name: '寨上', status: '试运行', column: 1, note: '营城街 | 接汉沽车辆段' },
    { id: 'binhaizongyiyuan', name: '滨海总医院', status: '装修', column: 2 },
    
    { id: 'zhongxinyugang', name: '中心渔港', status: '装修', column: 3 },
    { id: 'yushadao', name: '玉砂道', status: '装修', column: 4, note: '工业园' },
    { id: 'hangmugongyuan', name: '航母公园', status: '装修', column: 5 },
    { id: 'ruanjianyuan', name: '软件园', status: '装修', column: 6, note: '航安道' },
    { id: 'lvchuangyuan', name: '绿创园', status: '装修', column: 7, note: '南开中学' },
    { id: 'heshunlu', name: '和顺路', status: '装修', column: 8, note: '玉林道' },
    { id: 'zhongxinshengtaicheng', name: '中新生态城', status: '装修', column: 9, note: '生态城' },
    { id: 'beitang', name: '北塘', status: '装修', column: 10, note: '换乘Z2线' },

    // --- 中段混合区 ---
    { id: 'kejidaxue', name: '科技大学', status: '运营中', column: 11 }, // 深绿
    { id: 'dungoujing_1', name: '盾构井', status: '盾构施工中', column: 12, type: 'ventilation_shaft' }, // 黄
    { id: 'dijiudajie', name: '第九大街', status: '运营中', column: 13 }, // 深绿
    { id: 'diwudajie', name: '第五大街', status: '盾构施工中', column: 14 }, // 黄
    { id: 'disandajie', name: '第三大街', status: '运营中', column: 15 }, // 深绿
    
    // --- 核心区：深绿 (运营中) ---
    { id: 'taida', name: '泰达', status: '运营中', column: 16, note: '换乘9号线' },
    { id: 'binhaiwenhuazhongxin', name: '滨海文化中心', status: '运营中', column: 17 },
    { id: 'binhaizhan', name: '滨海站', status: '运营中', column: 18, note: '预留' },
    { id: 'rongrenlu', name: '融仁路', status: '运营中', column: 19 },
    { id: 'jinlindao', name: '金临道', status: '运营中', column: 20, note: '换乘B1线' },
    { id: 'daguchuanchang', name: '大沽船厂', status: '运营中', column: 21 },
    { id: 'shiyouxincun', name: '石油新村', status: '运营中', column: 22 },
    { id: 'xinchengsan', name: '新城三', status: '运营中', column: 23 },
    
    // --- 南段特殊状态 ---
    { id: 'xinchengwu', name: '新城五', status: '试运行', column: 24 }, // 草绿
    { id: 'xinchengliu', name: '新城六', status: '运营中', column: 25 }, // 深绿

    // --- 隐藏辅助站 ---
    { id: 'end_west', name: '尽头', status: '装修', hide: true, column: 0 },
    { id: 'end_east', name: '尽头', status: '盾构施工中', hide: true, column: 26 }
  ],

  // ----------------------------------------------------------------
  // 2. 隧道/区间定义 (Tunnels)
  // 全线拆分上下行 (Up/Down)
  // Up = 图片上方轨道 (左线)
  // Down = 图片下方轨道 (右线)
  // ----------------------------------------------------------------
  tunnels: [
    // === 尽头轨 ===
    { id: 't_end_zhaishang_up', source: 'end_west', target: 'zhaishang', status: '装修', direction: 'up' },
    { id: 't_end_zhaishang_down', source: 'end_west', target: 'zhaishang', status: '装修', direction: 'down' },

    // === 北段：全线蓝色 (装修) ===
    { id: 't_zhaishang_binhai_up', source: 'zhaishang', target: 'binhaizongyiyuan', status: '装修', direction: 'up' },
    { id: 't_zhaishang_binhai_down', source: 'zhaishang', target: 'binhaizongyiyuan', status: '装修', direction: 'down' },

    { id: 't_binhai_yugang_up', source: 'binhaizongyiyuan', target: 'zhongxinyugang', status: '装修', direction: 'up' },
    { id: 't_binhai_yugang_down', source: 'binhaizongyiyuan', target: 'zhongxinyugang', status: '装修', direction: 'down' },

    { id: 't_yugang_yushadao_up', source: 'zhongxinyugang', target: 'yushadao', status: '装修', direction: 'up' },
    { id: 't_yugang_yushadao_down', source: 'zhongxinyugang', target: 'yushadao', status: '装修', direction: 'down' },

    { id: 't_yushadao_hangmu_up', source: 'yushadao', target: 'hangmugongyuan', status: '装修', direction: 'up' },
    { id: 't_yushadao_hangmu_down', source: 'yushadao', target: 'hangmugongyuan', status: '装修', direction: 'down' },

    { id: 't_hangmu_ruanjian_up', source: 'hangmugongyuan', target: 'ruanjianyuan', status: '装修', direction: 'up' },
    { id: 't_hangmu_ruanjian_down', source: 'hangmugongyuan', target: 'ruanjianyuan', status: '装修', direction: 'down' },

    { id: 't_ruanjian_lvchuang_up', source: 'ruanjianyuan', target: 'lvchuangyuan', status: '装修', direction: 'up' },
    { id: 't_ruanjian_lvchuang_down', source: 'ruanjianyuan', target: 'lvchuangyuan', status: '装修', direction: 'down' },

    { id: 't_lvchuang_heshun_up', source: 'lvchuangyuan', target: 'heshunlu', status: '装修', direction: 'up' },
    { id: 't_lvchuang_heshun_down', source: 'lvchuangyuan', target: 'heshunlu', status: '装修', direction: 'down' },

    { id: 't_heshun_shengtai_up', source: 'heshunlu', target: 'zhongxinshengtaicheng', status: '装修', direction: 'up' },
    { id: 't_heshun_shengtai_down', source: 'heshunlu', target: 'zhongxinshengtaicheng', status: '装修', direction: 'down' },

    { id: 't_shengtai_beitang_up', source: 'zhongxinshengtaicheng', target: 'beitang', status: '装修', direction: 'up' },
    { id: 't_shengtai_beitang_down', source: 'zhongxinshengtaicheng', target: 'beitang', status: '装修', direction: 'down' },

    { id: 't_beitang_keji_up', source: 'beitang', target: 'kejidaxue', status: '装修', direction: 'up' },
    { id: 't_beitang_keji_down', source: 'beitang', target: 'kejidaxue', status: '装修', direction: 'down' },

    // === 盾构井区间：黄色 (盾构施工) ===
    { id: 't_keji_dungou_up', source: 'kejidaxue', target: 'dungoujing_1', status: '盾构施工中', direction: 'up' },
    { id: 't_keji_dungou_down', source: 'kejidaxue', target: 'dungoujing_1', status: '盾构施工中', direction: 'down' },

    { id: 't_dungou_dijiu_up', source: 'dungoujing_1', target: 'dijiudajie', status: '盾构施工中', direction: 'up' },
    { id: 't_dungou_dijiu_down', source: 'dungoujing_1', target: 'dijiudajie', status: '盾构施工中', direction: 'down' },

    // === 【关键差异区段】 第九大街 -> 泰达 ===
    // 图片显示：上行(左线)为红色(未掘进)，下行(右线)为黄色(掘进中)
    
    // 第九大街 -> 第五大街
    { id: 't_dijiu_diwu_up', source: 'dijiudajie', target: 'diwudajie', status: '暂缓开通', direction: 'up' }, // 红
    { id: 't_dijiu_diwu_down', source: 'dijiudajie', target: 'diwudajie', status: '盾构施工中', direction: 'down' }, // 黄

    // 第五大街 -> 第三大街
    { id: 't_diwu_disan_up', source: 'diwudajie', target: 'disandajie', status: '暂缓开通', direction: 'up' }, // 红
    { id: 't_diwu_disan_down', source: 'diwudajie', target: 'disandajie', status: '盾构施工中', direction: 'down' }, // 黄

    // 第三大街 -> 泰达
    { id: 't_disan_taida_up', source: 'disandajie', target: 'taida', status: '暂缓开通', direction: 'up' }, // 红
    { id: 't_disan_taida_down', source: 'disandajie', target: 'taida', status: '盾构施工中', direction: 'down' }, // 黄

    // === 核心区：深绿色 (运营中/已贯通) ===
    { id: 't_taida_wenhua_up', source: 'taida', target: 'binhaiwenhuazhongxin', status: '运营中', direction: 'up' },
    { id: 't_taida_wenhua_down', source: 'taida', target: 'binhaiwenhuazhongxin', status: '运营中', direction: 'down' },

    { id: 't_wenhua_binhai_up', source: 'binhaiwenhuazhongxin', target: 'binhaizhan', status: '运营中', direction: 'up' },
    { id: 't_wenhua_binhai_down', source: 'binhaiwenhuazhongxin', target: 'binhaizhan', status: '运营中', direction: 'down' },

    { id: 't_binhai_rongren_up', source: 'binhaizhan', target: 'rongrenlu', status: '运营中', direction: 'up' },
    { id: 't_binhai_rongren_down', source: 'binhaizhan', target: 'rongrenlu', status: '运营中', direction: 'down' },

    { id: 't_rongren_jinlin_up', source: 'rongrenlu', target: 'jinlindao', status: '运营中', direction: 'up' },
    { id: 't_rongren_jinlin_down', source: 'rongrenlu', target: 'jinlindao', status: '运营中', direction: 'down' },

    { id: 't_jinlin_dagu_up', source: 'jinlindao', target: 'daguchuanchang', status: '运营中', direction: 'up' },
    { id: 't_jinlin_dagu_down', source: 'jinlindao', target: 'daguchuanchang', status: '运营中', direction: 'down' },

    { id: 't_dagu_shiyou_up', source: 'daguchuanchang', target: 'shiyouxincun', status: '运营中', direction: 'up' },
    { id: 't_dagu_shiyou_down', source: 'daguchuanchang', target: 'shiyouxincun', status: '运营中', direction: 'down' },

    { id: 't_shiyou_xc3_up', source: 'shiyouxincun', target: 'xinchengsan', status: '运营中', direction: 'up' },
    { id: 't_shiyou_xc3_down', source: 'shiyouxincun', target: 'xinchengsan', status: '运营中', direction: 'down' },

    // === 南段：红色区间 (未掘进/施工中) ===
    { id: 't_xc3_xc5_up', source: 'xinchengsan', target: 'xinchengwu', status: '暂缓开通', direction: 'up' },
    { id: 't_xc3_xc5_down', source: 'xinchengsan', target: 'xinchengwu', status: '暂缓开通', direction: 'down' },

    { id: 't_xc5_xc6_up', source: 'xinchengwu', target: 'xinchengliu', status: '暂缓开通', direction: 'up' },
    { id: 't_xc5_xc6_down', source: 'xinchengwu', target: 'xinchengliu', status: '暂缓开通', direction: 'down' },
    
    // === 东端尽头轨 (黄色) ===
    { id: 't_xc6_end_up', source: 'xinchengliu', target: 'end_east', status: '盾构施工中', direction: 'up' },
    { id: 't_xc6_end_down', source: 'xinchengliu', target: 'end_east', status: '盾构施工中', direction: 'down' }
  ],

  // ----------------------------------------------------------------
  // 3. 渡线/道岔 (Crossovers)
  // ----------------------------------------------------------------
  crossovers: [
    { id: 'c_zhaishang', stationId: 'zhaishang', location: 'west', type: 'double', note: '折返线' },
    { id: 'c_binhai_w', stationId: 'binhaizongyiyuan', location: 'west', type: 'single', direction: 'up-down' },
    { id: 'c_binhai_e', stationId: 'binhaizongyiyuan', location: 'east', type: 'single', direction: 'down-up' },
    { id: 'c_yushadao', stationId: 'yushadao', location: 'west', type: 'single' },
    { id: 'c_ruanjianyuan', stationId: 'ruanjianyuan', location: 'east', type: 'single' },
    { id: 'c_beitang', stationId: 'beitang', location: 'east', type: 'single', direction: 'up-down' },
    { id: 'c_keji', stationId: 'kejidaxue', location: 'west', type: 'single' },
    { id: 'c_taida', stationId: 'taida', location: 'west', type: 'single' },
    { id: 'c_binhaizhan', stationId: 'binhaizhan', location: 'west', type: 'single' },
    { id: 'c_jinlindao', stationId: 'jinlindao', location: 'west', type: 'single' },
    { id: 'c_dagu', stationId: 'daguchuanchang', location: 'west', type: 'single' },
    { id: 'c_shiyou', stationId: 'shiyouxincun', location: 'west', type: 'single' },
    { id: 'c_xc5', stationId: 'xinchengwu', location: 'west', type: 'single' }
  ],

  // ----------------------------------------------------------------
  // 4. 侧线/存车线 (Sidings)
  // ----------------------------------------------------------------
  sidings: [
    { stationId: 'zhaishang', location: 'west', direction: 'out-up', length: 20 },
    { stationId: 'beitang', location: 'west', direction: 'out-down', length: 30, type: 'siding' },
    { stationId: 'xinchengliu', location: 'east', direction: 'out-down', length: 30 }
  ],

  // ----------------------------------------------------------------
  // 5. 车辆段 (Depots)
  // ----------------------------------------------------------------
  depots: [
    { 
      id: 'd_hangu', 
      name: '汉沽车辆段', 
      status: '装修', 
      connectionTargetId: 'zhaishang', 
      offset: 0, 
      yOffset: 80, 
      path: 'M 0,0 L 0,40 L -40,40 L -40,80'
    },
    {
      id: 'd_zhongbu',
      name: '中部新城停车场',
      status: '盾构施工中', 
      connectionTargetId: 'xinchengliu',
      offset: 50,
      yOffset: 0
    }
  ]
};