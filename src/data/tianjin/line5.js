export default {
  stations: [
    // 天津地铁5号线（北辰科技园北站-中医附属医院站）
    { id: 'beichuankejiyuan', name: '北辰科技园北', status: '运营中', hide: false, column: 1, yOffset: 0 },
    { id: 'beichuankejiyuannan', name: '北辰科技园南', status: '运营中', hide: false, column: 2, yOffset: 0 },
    { id: 'dannan', name: '丹河南道', status: '运营中', hide: false, column: 3, yOffset: 0 },
    { id: 'jinzhonglu', name: '金钟河大街', status: '运营中', hide: false, column: 4, yOffset: 0, note: '换乘 6号线' },
    { id: 'yixingbu', name: '宜兴埠', status: '运营中', hide: false, column: 5, yOffset: 0 },
    { id: 'zhangjiawozhuang', name: '张兴庄', status: '运营中', hide: false, column: 6, yOffset: 0, note: '换乘 3号线' },
    { id: 'sijingzhai', name: '思治寨', status: '运营中', hide: false, column: 7, yOffset: 0 },
    { id: 'changhonggongyuan', name: '长虹公园', status: '运营中', hide: false, column: 8, yOffset: 0 },
    { id: 'chifengdao', name: '赤峰道', status: '运营中', hide: false, column: 9, yOffset: 0 },
    { id: 'binjiangdao', name: '滨江道', status: '运营中', hide: false, column: 10, yOffset: 0 },
    { id: 'dabaidian', name: '大直沽', status: '运营中', hide: false, column: 11, yOffset: 0 },
    { id: 'xiawangzhuang', name: '下王庄', status: '运营中', hide: false, column: 12, yOffset: 0 },
    { id: 'dazhangzhuang', name: '大张庄', status: '运营中', hide: false, column: 13, yOffset: 0 },
    { id: 'ligongzhuang', name: '李公庄', status: '运营中', hide: false, column: 14, yOffset: 0 },
    { id: 'hangu', name: '汉沽', status: '运营中', hide: false, column: 15, yOffset: 0 },
    { id: 'binhaixinqu', name: '滨海新区', status: '运营中', hide: false, column: 16, yOffset: 0 },
    { id: 'zhongyifushuyiyuan', name: '中医附属医院', status: '运营中', hide: false, column: 17, yOffset: 0 },
  ],
  tunnels: [
    // 天津地铁5号线区间隧道
    { id: 't_beichuankejiyuan_beichuankejiyuannan_up', source: 'beichuankejiyuan', target: 'beichuankejiyuannan', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_beichuankejiyuan_beichuankejiyuannan_down', source: 'beichuankejiyuan', target: 'beichuankejiyuannan', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_beichuankejiyuannan_dannan_up', source: 'beichuankejiyuannan', target: 'dannan', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_beichuankejiyuannan_dannan_down', source: 'beichuankejiyuannan', target: 'dannan', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_dannan_jinzhonglu_up', source: 'dannan', target: 'jinzhonglu', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_dannan_jinzhonglu_down', source: 'dannan', target: 'jinzhonglu', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_jinzhonglu_yixingbu_up', source: 'jinzhonglu', target: 'yixingbu', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_jinzhonglu_yixingbu_down', source: 'jinzhonglu', target: 'yixingbu', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_yixingbu_zhangjiawozhuang_up', source: 'yixingbu', target: 'zhangjiawozhuang', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_yixingbu_zhangjiawozhuang_down', source: 'yixingbu', target: 'zhangjiawozhuang', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_zhangjiawozhuang_sijingzhai_up', source: 'zhangjiawozhuang', target: 'sijingzhai', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_zhangjiawozhuang_sijingzhai_down', source: 'zhangjiawozhuang', target: 'sijingzhai', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_sijingzhai_changhonggongyuan_up', source: 'sijingzhai', target: 'changhonggongyuan', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_sijingzhai_changhonggongyuan_down', source: 'sijingzhai', target: 'changhonggongyuan', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_changhonggongyuan_chifengdao_up', source: 'changhonggongyuan', target: 'chifengdao', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_changhonggongyuan_chifengdao_down', source: 'changhonggongyuan', target: 'chifengdao', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_chifengdao_binjiangdao_up', source: 'chifengdao', target: 'binjiangdao', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_chifengdao_binjiangdao_down', source: 'chifengdao', target: 'binjiangdao', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_binjiangdao_dabaidian_up', source: 'binjiangdao', target: 'dabaidian', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_binjiangdao_dabaidian_down', source: 'binjiangdao', target: 'dabaidian', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_dabaidian_xiawangzhuang_up', source: 'dabaidian', target: 'xiawangzhuang', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_dabaidian_xiawangzhuang_down', source: 'dabaidian', target: 'xiawangzhuang', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_xiawangzhuang_dazhangzhuang_up', source: 'xiawangzhuang', target: 'dazhangzhuang', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_xiawangzhuang_dazhangzhuang_down', source: 'xiawangzhuang', target: 'dazhangzhuang', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_dazhangzhuang_ligongzhuang_up', source: 'dazhangzhuang', target: 'ligongzhuang', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_dazhangzhuang_ligongzhuang_down', source: 'dazhangzhuang', target: 'ligongzhuang', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_ligongzhuang_hangu_up', source: 'ligongzhuang', target: 'hangu', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_ligongzhuang_hangu_down', source: 'ligongzhuang', target: 'hangu', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_hangu_binhaixinqu_up', source: 'hangu', target: 'binhaixinqu', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_hangu_binhaixinqu_down', source: 'hangu', target: 'binhaixinqu', status: '运营中', progress: 100, direction: 'down' },
    
    { id: 't_binhaixinqu_zhongyifushuyiyuan_up', source: 'binhaixinqu', target: 'zhongyifushuyiyuan', status: '运营中', progress: 100, direction: 'up' },
    { id: 't_binhaixinqu_zhongyifushuyiyuan_down', source: 'binhaixinqu', target: 'zhongyifushuyiyuan', status: '运营中', progress: 100, direction: 'down' },
  ],
  depots: [
    { id: 'd_beichuankejiyuan', name: '北辰科技园车辆段', status: '运营中', connectionType: 'station', connectionTargetId: 'beichuankejiyuan', offset: -60, yOffset: -80 },
  ],
  crossovers: [
    { id: 'c_jinzhonglu', stationId: 'jinzhonglu', type: 'double', location: 'west' },
    { id: 'c_zhangjiawozhuang', stationId: 'zhangjiawozhuang', type: 'single', location: 'east' },
    { id: 'c_changhonggongyuan', stationId: 'changhonggongyuan', type: 'double', location: 'west' },
  ],
};