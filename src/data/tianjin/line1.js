export default {
  stations: [
    // 天津地铁1号线 (刘园 - 双桥河)
    // Start with column 6 to allow space for Liuyuan West infrastructure
    
    // Hidden Tail Station (West of Liuyuan) for tail track rendering
    { id: 'liuyuan_west', name: '尽头', status: '运营中', hide: true, column: 5, yOffset: 0 },

    // Part 1: Northwest Start
    { id: 'liuyuan', name: '刘园', status: '运营中', column: 7, yOffset: 0, note: '起点站' },
    
    // Part 2: North Section
    { id: 'ruijingxinyuan', name: '瑞景新苑', status: '运营中', column: 8, yOffset: 0 },
    { id: 'jiayuanli', name: '佳园里', status: '运营中', column: 9, yOffset: 0 },
    { id: 'benxilu', name: '本溪路', status: '运营中', column: 10, yOffset: 0 },
    { id: 'qinjian', name: '勤俭道', status: '运营中', column: 12, yOffset: 0 },
    
    // Part 3: West Station Area
    { id: 'honghuli', name: '洪湖里', status: '运营中', column: 13, yOffset: 0 },
    { id: 'xizhan', name: '西站', status: '运营中', column: 15, yOffset: 0, note: '换乘 6号线、4号线' },
    { id: 'xibeijiao', name: '西北角', status: '运营中', column: 16, yOffset: 0 },
    { id: 'xinanjiao', name: '西南角', status: '运营中', column: 17, yOffset: 0, note: '换乘 2号线' },
    
    // Part 4: Center
    { id: 'erweilu', name: '二纬路', status: '运营中', column: 18, yOffset: 0 },
    { id: 'haiguangsi', name: '海光寺', status: '运营中', column: 19, yOffset: 0 },
    { id: 'anshandao', name: '鞍山道', status: '运营中', column: 20, yOffset: 0 },
    { id: 'yingkoudao', name: '营口道', status: '运营中', column: 21, yOffset: 0, note: '换乘 3号线' },
    { id: 'xinhualu', name: '新华路', status: '改造中', column: 22, yOffset: 0, note: '暂缓开通' },
    { id: 'xiaobailou', name: '小白楼', status: '运营中', column: 23, yOffset: 0 },
    
    // Part 5: South
    { id: 'xiawafang', name: '下瓦房', status: '运营中', column: 24, yOffset: 0, note: '换乘 5号线' },
    { id: 'nanlou', name: '南楼', status: '运营中', column: 25, yOffset: 0 },
    { id: 'tucheng', name: '土城', status: '运营中', column: 26, yOffset: 0, note: '换乘 8号线' },
    { id: 'chentangzhuang', name: '陈塘庄', status: '运营中', column: 28, yOffset: 0 },
    { id: 'fuxingmen', name: '复兴门', status: '运营中', column: 29, yOffset: 0 },
    
    // Part 6: Shuanglin Area
    { id: 'huashanli', name: '华山里', status: '运营中', column: 30, yOffset: 0 },
    { id: 'caijingdaxue', name: '财经大学', status: '运营中', column: 31, yOffset: 0, note: '换乘 10号线' },
    { id: 'shuanglin', name: '双林', status: '运营中', column: 32, yOffset: 0 },
    
    // Part 7: East Extension
    { id: 'lilou', name: '李楼', status: '运营中', column: 33, yOffset: 0 },
    { id: 'lishuanglubei', name: '梨双路北', status: '暂缓开通', column: 35, yOffset: 0 },
    { id: 'hongnihedong', name: '洪泥河东', status: '运营中', column: 36, yOffset: 0 },
    { id: 'gaozhuangzi', name: '高庄子', status: '运营中', column: 37, yOffset: 0 },
    { id: 'shangguozhuang', name: '上郭庄', status: '暂缓开通', column: 38, yOffset: 0 },
    { id: 'guojiahuizhanzhongxin', name: '国家会展中心', status: '运营中', column: 39, yOffset: 0 },
    { id: 'guoruilu', name: '国瑞路', status: '运营中', column: 41, yOffset: 0 },
    { id: 'donggulu', name: '东沽路', status: '运营中', column: 42, yOffset: 0 },
    { id: 'xianshuigubei', name: '咸水沽北', status: '暂缓开通', column: 43, yOffset: 0 },
    { id: 'shuangqiaohe', name: '双桥河', status: '运营中', column: 45, yOffset: 0, note: '终点站' },
    
    // Hidden Tail Station (East of Shuangqiaohe) for tail track rendering
    { id: 'shuangqiaohe_east', name: '尽头', status: '运营中', hide: true, column: 46, yOffset: 0 },
  ],
  tunnels: [
    // Tail Tracks (West)
    { id: 't_liuyuan_west_liuyuan_up', source: 'liuyuan_west', target: 'liuyuan', status: '运营中', direction: 'up' },
    { id: 't_liuyuan_west_liuyuan_down', source: 'liuyuan_west', target: 'liuyuan', status: '运营中', direction: 'down' },

    // Main Line
    { id: 't_liuyuan_ruijingxinyuan_up', source: 'liuyuan', target: 'ruijingxinyuan', status: '运营中', direction: 'up' },
    { id: 't_liuyuan_ruijingxinyuan_down', source: 'liuyuan', target: 'ruijingxinyuan', status: '运营中', direction: 'down' },
    
    { id: 't_ruijingxinyuan_jiayuanli_up', source: 'ruijingxinyuan', target: 'jiayuanli', status: '运营中', direction: 'up' },
    { id: 't_ruijingxinyuan_jiayuanli_down', source: 'ruijingxinyuan', target: 'jiayuanli', status: '运营中', direction: 'down' },
    
    { id: 't_jiayuanli_benxilu_up', source: 'jiayuanli', target: 'benxilu', status: '运营中', direction: 'up' },
    { id: 't_jiayuanli_benxilu_down', source: 'jiayuanli', target: 'benxilu', status: '运营中', direction: 'down' },
    
    { id: 't_benxilu_qinjian_up', source: 'benxilu', target: 'qinjian', status: '运营中', direction: 'up' },
    { id: 't_benxilu_qinjian_down', source: 'benxilu', target: 'qinjian', status: '运营中', direction: 'down' },
    
    { id: 't_qinjian_honghuli_up', source: 'qinjian', target: 'honghuli', status: '运营中', direction: 'up' },
    { id: 't_qinjian_honghuli_down', source: 'qinjian', target: 'honghuli', status: '运营中', direction: 'down' },
    
    { id: 't_honghuli_xizhan_up', source: 'honghuli', target: 'xizhan', status: '运营中', direction: 'up' },
    { id: 't_honghuli_xizhan_down', source: 'honghuli', target: 'xizhan', status: '运营中', direction: 'down' },
    
    { id: 't_xizhan_xibeijiao_up', source: 'xizhan', target: 'xibeijiao', status: '运营中', direction: 'up' },
    { id: 't_xizhan_xibeijiao_down', source: 'xizhan', target: 'xibeijiao', status: '运营中', direction: 'down' },
    
    { id: 't_xibeijiao_xinanjiao_up', source: 'xibeijiao', target: 'xinanjiao', status: '运营中', direction: 'up' },
    { id: 't_xibeijiao_xinanjiao_down', source: 'xibeijiao', target: 'xinanjiao', status: '运营中', direction: 'down' },
    
    { id: 't_xinanjiao_erweilu_up', source: 'xinanjiao', target: 'erweilu', status: '运营中', direction: 'up' },
    { id: 't_xinanjiao_erweilu_down', source: 'xinanjiao', target: 'erweilu', status: '运营中', direction: 'down' },
    
    { id: 't_erweilu_haiguangsi_up', source: 'erweilu', target: 'haiguangsi', status: '运营中', direction: 'up' },
    { id: 't_erweilu_haiguangsi_down', source: 'erweilu', target: 'haiguangsi', status: '运营中', direction: 'down' },
    
    { id: 't_haiguangsi_anshandao_up', source: 'haiguangsi', target: 'anshandao', status: '运营中', direction: 'up' },
    { id: 't_haiguangsi_anshandao_down', source: 'haiguangsi', target: 'anshandao', status: '运营中', direction: 'down' },
    
    { id: 't_anshandao_yingkoudao_up', source: 'anshandao', target: 'yingkoudao', status: '运营中', direction: 'up' },
    { id: 't_anshandao_yingkoudao_down', source: 'anshandao', target: 'yingkoudao', status: '运营中', direction: 'down' },
    
    { id: 't_yingkoudao_xinhualu_up', source: 'yingkoudao', target: 'xinhualu', status: '运营中', direction: 'up' },
    { id: 't_yingkoudao_xinhualu_down', source: 'yingkoudao', target: 'xinhualu', status: '运营中', direction: 'down' },
    
    { id: 't_xinhualu_xiaobailou_up', source: 'xinhualu', target: 'xiaobailou', status: '运营中', direction: 'up' },
    { id: 't_xinhualu_xiaobailou_down', source: 'xinhualu', target: 'xiaobailou', status: '运营中', direction: 'down' },
    
    { id: 't_xiaobailou_xiawafang_up', source: 'xiaobailou', target: 'xiawafang', status: '运营中', direction: 'up' },
    { id: 't_xiaobailou_xiawafang_down', source: 'xiaobailou', target: 'xiawafang', status: '运营中', direction: 'down' },
    
    { id: 't_xiawafang_nanlou_up', source: 'xiawafang', target: 'nanlou', status: '运营中', direction: 'up' },
    { id: 't_xiawafang_nanlou_down', source: 'xiawafang', target: 'nanlou', status: '运营中', direction: 'down' },
    
    { id: 't_nanlou_tucheng_up', source: 'nanlou', target: 'tucheng', status: '运营中', direction: 'up' },
    { id: 't_nanlou_tucheng_down', source: 'nanlou', target: 'tucheng', status: '运营中', direction: 'down' },
    
    { id: 't_tucheng_chentangzhuang_up', source: 'tucheng', target: 'chentangzhuang', status: '运营中', direction: 'up' },
    { id: 't_tucheng_chentangzhuang_down', source: 'tucheng', target: 'chentangzhuang', status: '运营中', direction: 'down' },
    
    { id: 't_chentangzhuang_fuxingmen_up', source: 'chentangzhuang', target: 'fuxingmen', status: '运营中', direction: 'up' },
    { id: 't_chentangzhuang_fuxingmen_down', source: 'chentangzhuang', target: 'fuxingmen', status: '运营中', direction: 'down' },
    
    { id: 't_fuxingmen_huashanli_up', source: 'fuxingmen', target: 'huashanli', status: '运营中', direction: 'up' },
    { id: 't_fuxingmen_huashanli_down', source: 'fuxingmen', target: 'huashanli', status: '运营中', direction: 'down' },
    
    { id: 't_huashanli_caijingdaxue_up', source: 'huashanli', target: 'caijingdaxue', status: '运营中', direction: 'up' },
    { id: 't_huashanli_caijingdaxue_down', source: 'huashanli', target: 'caijingdaxue', status: '运营中', direction: 'down' },
    
    { id: 't_caijingdaxue_shuanglin_up', source: 'caijingdaxue', target: 'shuanglin', status: '运营中', direction: 'up' },
    { id: 't_caijingdaxue_shuanglin_down', source: 'caijingdaxue', target: 'shuanglin', status: '运营中', direction: 'down' },
    
    { id: 't_shuanglin_lilou_up', source: 'shuanglin', target: 'lilou', status: '运营中', direction: 'up' },
    { id: 't_shuanglin_lilou_down', source: 'shuanglin', target: 'lilou', status: '运营中', direction: 'down' },
    
    { id: 't_lilou_lishuanglubei_up', source: 'lilou', target: 'lishuanglubei', status: '运营中', direction: 'up' },
    { id: 't_lilou_lishuanglubei_down', source: 'lilou', target: 'lishuanglubei', status: '运营中', direction: 'down' },
    
    { id: 't_lishuanglubei_hongnihedong_up', source: 'lishuanglubei', target: 'hongnihedong', status: '运营中', direction: 'up' },
    { id: 't_lishuanglubei_hongnihedong_down', source: 'lishuanglubei', target: 'hongnihedong', status: '运营中', direction: 'down' },
    
    { id: 't_hongnihedong_gaozhuangzi_up', source: 'hongnihedong', target: 'gaozhuangzi', status: '运营中', direction: 'up' },
    { id: 't_hongnihedong_gaozhuangzi_down', source: 'hongnihedong', target: 'gaozhuangzi', status: '运营中', direction: 'down' },
    
    { id: 't_gaozhuangzi_shangguozhuang_up', source: 'gaozhuangzi', target: 'shangguozhuang', status: '运营中', direction: 'up' },
    { id: 't_gaozhuangzi_shangguozhuang_down', source: 'gaozhuangzi', target: 'shangguozhuang', status: '运营中', direction: 'down' },
    
    { id: 't_shangguozhuang_guojiahuizhanzhongxin_up', source: 'shangguozhuang', target: 'guojiahuizhanzhongxin', status: '运营中', direction: 'up' },
    { id: 't_shangguozhuang_guojiahuizhanzhongxin_down', source: 'shangguozhuang', target: 'guojiahuizhanzhongxin', status: '运营中', direction: 'down' },
    
    { id: 't_guojiahuizhanzhongxin_guoruilu_up', source: 'guojiahuizhanzhongxin', target: 'guoruilu', status: '运营中', direction: 'up' },
    { id: 't_guojiahuizhanzhongxin_guoruilu_down', source: 'guojiahuizhanzhongxin', target: 'guoruilu', status: '运营中', direction: 'down' },
    
    { id: 't_guoruilu_donggulu_up', source: 'guoruilu', target: 'donggulu', status: '运营中', direction: 'up' },
    { id: 't_guoruilu_donggulu_down', source: 'guoruilu', target: 'donggulu', status: '运营中', direction: 'down' },
    
    { id: 't_donggulu_xianshuigubei_up', source: 'donggulu', target: 'xianshuigubei', status: '运营中', direction: 'up' },
    { id: 't_donggulu_xianshuigubei_down', source: 'donggulu', target: 'xianshuigubei', status: '运营中', direction: 'down' },
    
    { id: 't_xianshuigubei_shuangqiaohe_up', source: 'xianshuigubei', target: 'shuangqiaohe', status: '运营中', direction: 'up' },
    { id: 't_xianshuigubei_shuangqiaohe_down', source: 'xianshuigubei', target: 'shuangqiaohe', status: '运营中', direction: 'down' },

    // Tail Tracks (East)
    { id: 't_shuangqiaohe_shuangqiaohe_east_up', source: 'shuangqiaohe', target: 'shuangqiaohe_east', status: '运营中', direction: 'up' },
    { id: 't_shuangqiaohe_shuangqiaohe_east_down', source: 'shuangqiaohe', target: 'shuangqiaohe_east', status: '运营中', direction: 'down' },
  ],
  crossovers: [
    // 刘园 (Liuyuan)
    { id: 'c_liuyuan_1', stationId: 'liuyuan', location: 'west', offset: -120, type: 'down-up' },
    { id: 'c_liuyuan_2', stationId: 'liuyuan', location: 'west', offset: -70, type: 'up-down' },
    
    // 西站 (Xizhan)
    { id: 'c_xizhan', stationId: 'xizhan', location: 'east', type: 'down-up', offset:-15 },
    
    // 海光寺 (Haiguangsi)
    { id: 'c_haiguangsi', stationId: 'haiguangsi', location: 'west', type: 'down-up', offset:15},
    
    // 新华路 (Xinhualu)
    { id: 'c_xinhualu', stationId: 'xinhualu', location: 'east', type: 'up-down', offset:-15 },
    
    // 财经大学 (Caijingdaxue)
    { id: 'c_caijing', stationId: 'caijingdaxue', location: 'east', type: 'down-up' },
    
    // 双林 (Shuanglin)
    { id: 'c_shuanglin', stationId: 'shuanglin', location: 'east', type: 'up-down', offset: -15 },
    
    // 高庄子 (Gaozhuangzi)
    { id: 'c_gaozhuangzi', stationId: 'gaozhuangzi', location: 'east', type: 'up-down', offset: -15 },
    
    // 东沽路 (Donggulu)
    //{ id: 'c_donggulu', stationId: 'donggulu', location: 'west', type: 'double',offset: -15 },
    
    // 双桥河 (Shuangqiaohe)
    { id: 'c_shuangqiaohe', stationId: 'shuangqiaohe', location: 'west', type: 'down-up' },
  ],
  centerTracks: [
    // 勤俭道 (Qinjian)
    { stationId: 'qinjian', location: 'west', type: 'through', length: 60, offset: -15 },
    
    // 土城 (Tucheng)
    { stationId: 'tucheng', location: 'east', type: 'double-stub', length: 100 },
    
    // 李楼 (Lilou) - 改为新的double-stub-return类型
    { stationId: 'lilou', location: 'east', type: 'double-stub-return', length: 60, offset: 20 },
    
    // 国家会展中心 (Guojiahuizhanzhongxin) - 改为新的double-stub-return类型
    { stationId: 'guojiahuizhanzhongxin', location: 'east', type: 'double-stub-return', length: 80 },
    
    // 咸水沽北 (Xianshuigubei)
    { stationId: 'xianshuigubei', location: 'east', type: 'double-stub', length: 100, offset: 12 },
    
    // 双桥河 (Shuangqiaohe)
    { stationId: 'shuangqiaohe', location: 'east', type: 'double-stub', length: 80, offset: 12 },
  ],
  sidings: [
    // 海光寺 (Haiguangsi)
    { stationId: 'haiguangsi', location: 'west', direction: 'out-down', label: '海光寺存车线', length: 30, offset: -31, yOffset: 0, textOffsetX: -35, textOffsetY: 20},
    
    // 复兴门 (Fuxingmen)
    { stationId: 'fuxingmen', location: 'east', direction: 'out-up', fromTrack: 'up', style: 'dashed', label: '国铁联络线-废弃', length: 60, textOffsetX: 5, textOffsetY: 4, offset: 20 },
    
    // 财经大学 (Caijingdaxue)
    { stationId: 'caijingdaxue', location: 'east', direction: 'out-up', fromTrack: 'up', style: 'dashed', label: '双林车辆段线-废弃', length: 60, textOffsetX: 5, textOffsetY: 4, offset: 46 },
  ],
  depots: [
    // 刘园停车场
    { 
      id: 'd_liuyuan', 
      name: '刘园停车场', 
      status: '运营中', 
      connectionTargetId: 'liuyuan', 
      offset: -320, 
      yOffset: -100,
      path: 'M -260,-90 L -180,-10 M -220,-90 L -140,-10' 
    },
    
    // 双桥河车辆段
    // 从咸水沽北站前渡线的两条引出线的最东边引出，随后旋转45度、再旋转45度引到双桥河车辆段
    {
      id: 'd_shuangqiaohe',
      name: '双桥河车辆段',
      status: '运营中',
      connectionTargetId: 'xianshuigubei',
      offset: 65,
      yOffset: 75,
      // 从双平行中心轨道末端开始：上轨道(150,-3)，下轨道(150,3)
      // 第一次45度旋转：向右上方和右下方
      // 第二次45度旋转：再次转向，汇聚到车辆段入口
      path: 'M 112,-3 L 148,33 L 148,63  M 112,3 L 142,33 L 142,63'
    },
  ]
};