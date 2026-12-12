import { LineDataSchema, type LineDataInput } from '@subway/shared';

export interface SeedCity {
  code: string;
  name: string;
  logoUrl: string | null;
  sortOrder: number;
}

export interface SeedMilestone {
  eventDate: string;
  title: string;
  description?: string;
  targetType: 'station' | 'segment' | 'facility' | 'depot' | 'line';
  targetId?: string;
  sourceUrl?: string;
}

export interface SeedLine {
  cityCode: string;
  code: string;
  name: string;
  lineColor: string;
  backgroundUrl: string | null;
  published: boolean;
  data: LineDataInput;
  milestones: SeedMilestone[];
}

function buildDoubleSegments(
  pairs: Array<[string, string, string, number?]>,
): NonNullable<LineDataInput['segments']> {
  const result: NonNullable<LineDataInput['segments']> = [];
  for (const [source, target, status, progress] of pairs) {
    result.push(
      {
        id: `seg_${source}_${target}_up`,
        source,
        target,
        direction: 'up',
        trackType: 'double',
        status,
        progress,
      },
      {
        id: `seg_${source}_${target}_down`,
        source,
        target,
        direction: 'down',
        trackType: 'double',
        status,
        progress,
      },
    );
  }
  return result;
}

export const SEED_CITIES: SeedCity[] = [
  { code: 'tianjin', name: '天津', logoUrl: '/tianjin-logo.png', sortOrder: 1 },
  { code: 'beijing', name: '北京', logoUrl: '/beijing-logo.png', sortOrder: 2 },
  { code: 'demo', name: '演示', logoUrl: null, sortOrder: 99 },
];

const tianjinLine1Data: LineDataInput = {
  topology: 'linear',
  stations: [
    { id: 'liuyuan', name: '刘园', status: '运营中', note: '起点站' },
    { id: 'ruijingxinyuan', name: '瑞景新苑', status: '运营中' },
    { id: 'jiayuanli', name: '佳园里', status: '运营中' },
    { id: 'benxilu', name: '本溪路', status: '运营中' },
    { id: 'qinjian', name: '勤俭道', status: '运营中' },
    { id: 'honghuli', name: '洪湖里', status: '运营中' },
    { id: 'xizhan', name: '西站', status: '运营中', transferLines: ['4号线', '6号线'], note: '换乘 6号线、4号线；老地铁结构' },
    { id: 'xibeijiao', name: '西北角', status: '运营中' },
    { id: 'xinanjiao', name: '西南角', status: '运营中', transferLines: ['2号线'], note: '换乘 2号线' },
    { id: 'erweilu', name: '二纬路', status: '运营中' },
    { id: 'haiguangsi', name: '海光寺', status: '运营中' },
    { id: 'anshandao', name: '鞍山道', status: '运营中' },
    { id: 'yingkoudao', name: '营口道', status: '运营中', transferLines: ['3号线'], note: '换乘 3号线' },
    { id: 'xinhualu', name: '新华路', status: '改造中', note: '暂缓开通，正在研究改造重开' },
    { id: 'xiaobailou', name: '小白楼', status: '运营中' },
    { id: 'xiawafang', name: '下瓦房', status: '运营中', transferLines: ['5号线'], note: '换乘 5号线' },
    { id: 'nanlou', name: '南楼', status: '运营中' },
    { id: 'tucheng', name: '土城', status: '运营中', transferLines: ['8号线'], note: '换乘 8号线' },
    { id: 'chentangzhuang', name: '陈塘庄', status: '运营中' },
    { id: 'fuxingmen', name: '复兴门', status: '运营中' },
    { id: 'huashanli', name: '华山里', status: '运营中' },
    { id: 'caijingdaxue', name: '财经大学', status: '运营中', transferLines: ['10号线'], note: '换乘 10号线' },
    { id: 'shuanglin', name: '双林', status: '运营中', note: '东延工程原地重建新站' },
    { id: 'lilou', name: '李楼', status: '运营中' },
    { id: 'lishuanglubei', name: '梨双路北', status: '暂缓开通', note: '已完工，暂缓开通' },
    { id: 'hongnihedong', name: '洪泥河东', status: '运营中' },
    { id: 'gaozhuangzi', name: '高庄子', status: '运营中' },
    { id: 'shangguozhuang', name: '上郭庄', status: '暂缓开通', note: '已完工，暂缓开通' },
    { id: 'guojiahuizhanzhongxin', name: '国家会展中心', status: '运营中' },
    { id: 'guoruilu', name: '国瑞路', status: '运营中' },
    { id: 'donggulu', name: '东沽路', status: '运营中' },
    { id: 'xianshuigubei', name: '咸水沽北', status: '暂缓开通', note: '已完工，暂缓开通' },
    { id: 'shuangqiaohe', name: '双桥河', status: '运营中', note: '终点站' },
  ],
  segments: buildDoubleSegments([
    ['liuyuan', 'ruijingxinyuan', '运营中', 100],
    ['ruijingxinyuan', 'jiayuanli', '运营中', 100],
    ['jiayuanli', 'benxilu', '运营中', 100],
    ['benxilu', 'qinjian', '运营中', 100],
    ['qinjian', 'honghuli', '运营中', 100],
    ['honghuli', 'xizhan', '运营中', 100],
    ['xizhan', 'xibeijiao', '运营中', 100],
    ['xibeijiao', 'xinanjiao', '运营中', 100],
    ['xinanjiao', 'erweilu', '运营中', 100],
    ['erweilu', 'haiguangsi', '运营中', 100],
    ['haiguangsi', 'anshandao', '运营中', 100],
    ['anshandao', 'yingkoudao', '运营中', 100],
    ['yingkoudao', 'xinhualu', '运营中', 100],
    ['xinhualu', 'xiaobailou', '运营中', 100],
    ['xiaobailou', 'xiawafang', '运营中', 100],
    ['xiawafang', 'nanlou', '运营中', 100],
    ['nanlou', 'tucheng', '运营中', 100],
    ['tucheng', 'chentangzhuang', '运营中', 100],
    ['chentangzhuang', 'fuxingmen', '运营中', 100],
    ['fuxingmen', 'huashanli', '运营中', 100],
    ['huashanli', 'caijingdaxue', '运营中', 100],
    ['caijingdaxue', 'shuanglin', '运营中', 100],
    ['shuanglin', 'lilou', '运营中', 100],
    ['lilou', 'lishuanglubei', '运营中', 100],
    ['lishuanglubei', 'hongnihedong', '运营中', 100],
    ['hongnihedong', 'gaozhuangzi', '运营中', 100],
    ['gaozhuangzi', 'shangguozhuang', '运营中', 100],
    ['shangguozhuang', 'guojiahuizhanzhongxin', '运营中', 100],
    ['guojiahuizhanzhongxin', 'guoruilu', '运营中', 100],
    ['guoruilu', 'donggulu', '运营中', 100],
    ['donggulu', 'xianshuigubei', '运营中', 100],
    ['xianshuigubei', 'shuangqiaohe', '运营中', 100],
  ]),
  facilities: [
    // 刘园站西侧：两副单渡线（从左到右先 down-up 后 up-down）+ 平行尾轨
    { id: 'c_liuyuan_2', kind: 'crossover', stationId: 'liuyuan', side: 'west', order: 0, crossoverType: 'up-down', status: '运营中' },
    { id: 'c_liuyuan_1', kind: 'crossover', stationId: 'liuyuan', side: 'west', order: 1, crossoverType: 'down-up', status: '运营中' },
    { id: 'tail_liuyuan_west', kind: 'tail-track', stationId: 'liuyuan', side: 'west', order: 2, length: 120, trackCount: 2, hasBufferStop: true, status: '运营中', note: '刘园西尽头尾轨' },

    // 勤俭道西侧：通过式单停车线
    { id: 'ct_qinjian', kind: 'center-track', stationId: 'qinjian', side: 'west', order: 0, trackLayout: 'through', length: 58, status: '运营中', note: '通过式停车线' },

    // 西站东侧：下行至上行单渡线
    { id: 'c_xizhan', kind: 'crossover', stationId: 'xizhan', side: 'east', order: 0, crossoverType: 'down-up', status: '运营中' },

    // 海光寺西侧：单渡线 + 下行外侧存车线（原长江道车辆段线）
    { id: 'c_haiguangsi', kind: 'crossover', stationId: 'haiguangsi', side: 'west', order: 0, crossoverType: 'down-up', status: '运营中' },
    { id: 'sid_haiguangsi', kind: 'siding', stationId: 'haiguangsi', side: 'west', order: 1, fromTrack: 'down', direction: 'out-down', sidingType: 'siding', length: 34, label: '海光寺存车线', hasBufferStop: true, status: '运营中', note: '曾引至老地铁长江道车辆段，现用作存车线' },

    // 新华路东侧：上行至下行单渡线
    { id: 'c_xinhualu', kind: 'crossover', stationId: 'xinhualu', side: 'east', order: 0, crossoverType: 'up-down', status: '运营中' },

    // 土城东侧：双停车线+剪刀渡线
    { id: 'ct_tucheng', kind: 'center-track', stationId: 'tucheng', side: 'east', order: 0, trackLayout: 'double-stub', length: 90, status: '运营中', note: '双股存车折返线' },

    // 复兴门东侧：已废弃国铁联络线
    { id: 'sid_fuxingmen', kind: 'siding', stationId: 'fuxingmen', side: 'east', order: 0, fromTrack: 'up', direction: 'out-up', sidingType: 'abandoned', length: 56, label: '国铁联络线-废弃', status: '废弃' },

    // 财经大学东侧：单渡线 + 已废弃双林车辆段联络线
    { id: 'c_caijing', kind: 'crossover', stationId: 'caijingdaxue', side: 'east', order: 0, crossoverType: 'down-up', status: '运营中' },
    { id: 'sid_caijing', kind: 'siding', stationId: 'caijingdaxue', side: 'east', order: 1, fromTrack: 'up', direction: 'out-up', sidingType: 'abandoned', length: 56, label: '双林车辆段线-废弃', status: '废弃' },

    // 双林东侧：单渡线
    { id: 'c_shuanglin', kind: 'crossover', stationId: 'shuanglin', side: 'east', order: 0, crossoverType: 'up-down', status: '运营中' },

    // 李楼东侧：双停车线汇回正线
    { id: 'ct_lilou', kind: 'center-track', stationId: 'lilou', side: 'east', order: 0, trackLayout: 'double-stub-return', length: 64, status: '运营中', note: '双折返线汇回正线' },

    // 高庄子东侧：单渡线
    { id: 'c_gaozhuangzi', kind: 'crossover', stationId: 'gaozhuangzi', side: 'east', order: 0, crossoverType: 'up-down', status: '运营中' },

    // 国家会展中心东侧：双停车线汇回正线
    { id: 'ct_guojiahuizhan', kind: 'center-track', stationId: 'guojiahuizhanzhongxin', side: 'east', order: 0, trackLayout: 'double-stub-return', length: 76, status: '运营中', note: '双折返线汇回正线' },

    // 咸水沽北东侧：双停车线（末端连接双桥河车辆段）
    { id: 'ct_xianshuigubei', kind: 'center-track', stationId: 'xianshuigubei', side: 'east', order: 0, trackLayout: 'double-stub', length: 88, status: '运营中', note: '引出双线连接双桥河车辆段' },

    // 双桥河站：站前单渡线 + 站后双停车线 + 平行双线尾轨
    { id: 'c_shuangqiaohe', kind: 'crossover', stationId: 'shuangqiaohe', side: 'west', order: 0, crossoverType: 'down-up', status: '运营中' },
    { id: 'ct_shuangqiaohe', kind: 'center-track', stationId: 'shuangqiaohe', side: 'east', order: 0, trackLayout: 'double-stub', length: 82, status: '运营中', note: '双桥河折返存车线' },
    { id: 'tail_shuangqiaohe_east', kind: 'tail-track', stationId: 'shuangqiaohe', side: 'east', order: 1, length: 84, trackCount: 2, hasBufferStop: true, status: '运营中', note: '东端尽头延伸轨' },
  ],
  depots: [
    {
      id: 'd_liuyuan',
      name: '刘园停车场',
      status: '运营中',
      note: '双股出入段线接刘园西侧',
      anchor: {
        type: 'station',
        stationId: 'liuyuan',
        side: 'west',
        leadType: 'double',
        ySide: 'up',
        leadLength: 56,
        yDistance: 84,
      },
    },
    {
      id: 'd_shuangqiaohe',
      name: '双桥河车辆段',
      status: '运营中',
      note: '由咸水沽北东侧双停车线末端双线45°引出',
      anchor: {
        type: 'facility-end',
        facilityId: 'ct_xianshuigubei',
        ySide: 'down',
        bendLength: 32,
        yDistance: 76,
      },
    },
  ],
  customTracks: [],
};

const tianjinLineZ4Data: LineDataInput = {
  topology: 'linear',
  stations: [
    { id: 'zhaishang', name: '寨上', status: '试运行' },
    { id: 'binhaizongyiyuan', name: '滨海总医院', status: '试运行' },
    { id: 'zhongxinyugang', name: '中心渔港', status: '试运行' },
    { id: 'yushadao', name: '玉砂道', status: '试运行', note: '工业园' },
    { id: 'hangmugongyuan', name: '航母公园', status: '试运行' },
    { id: 'ruanjianyuan', name: '软件园', status: '试运行', note: '航安道' },
    { id: 'lvchuangyuan', name: '绿创园', status: '试运行', note: '南开中学' },
    { id: 'heshunlu', name: '和顺路', status: '试运行', note: '玉林道' },
    { id: 'zhongxinshengtaicheng', name: '中新生态城', status: '试运行', note: '生态城' },
    { id: 'beitang', name: '北塘', status: '试运行', transferLines: ['Z2线'], note: '换乘Z2线' },
    { id: 'kejidaxue', name: '科技大学', status: '装修' },
    { id: 'dungoujing_1', name: '盾构井', status: '土方&主体施工', type: 'ventilation_shaft', note: '区间盾构风井' },
    { id: 'dijiudajie', name: '第九大街', status: '运营中' },
    { id: 'diwudajie', name: '第五大街', status: '盾构施工中' },
    { id: 'disandajie', name: '第三大街', status: '运营中' },
    { id: 'taida', name: '泰达', status: '运营中', transferLines: ['9号线'], note: '换乘9号线' },
    { id: 'binhaiwenhuazhongxin', name: '滨海文化中心', status: '运营中' },
    { id: 'binhaizhan', name: '滨海站', status: '运营中', note: '预留换乘' },
    { id: 'rongrenlu', name: '融仁路', status: '运营中' },
    { id: 'jinlindao', name: '金临道', status: '运营中', transferLines: ['B1线'], note: '换乘B1线' },
    { id: 'daguchuanchang', name: '大沽船厂', status: '运营中' },
    { id: 'shiyouxincun', name: '石油新村', status: '运营中' },
    { id: 'xinchengsan', name: '新城三', status: '运营中' },
    { id: 'xinchengwu', name: '新城五', status: '试运行' },
    { id: 'xinchengliu', name: '新城六', status: '运营中' },
  ],
  segments: [
    ...buildDoubleSegments([
      ['zhaishang', 'binhaizongyiyuan', '装修', 85],
      ['binhaizongyiyuan', 'zhongxinyugang', '装修', 85],
      ['zhongxinyugang', 'yushadao', '装修', 85],
      ['yushadao', 'hangmugongyuan', '装修', 85],
      ['hangmugongyuan', 'ruanjianyuan', '装修', 85],
      ['ruanjianyuan', 'lvchuangyuan', '装修', 85],
      ['lvchuangyuan', 'heshunlu', '装修', 85],
      ['heshunlu', 'zhongxinshengtaicheng', '装修', 85],
      ['zhongxinshengtaicheng', 'beitang', '装修', 85],
      ['beitang', 'kejidaxue', '装修', 85],
      ['kejidaxue', 'dungoujing_1', '盾构施工中', 50],
      ['dungoujing_1', 'dijiudajie', '盾构施工中', 50],
    ]),
    // 第九大街 -> 泰达：上行暂缓/未掘进，下行盾构施工中
    { id: 't_dijiu_diwu_up', source: 'dijiudajie', target: 'diwudajie', direction: 'up', trackType: 'double', status: '暂缓开通', progress: 10 },
    { id: 't_dijiu_diwu_down', source: 'dijiudajie', target: 'diwudajie', direction: 'down', trackType: 'double', status: '盾构施工中', progress: 55 },
    { id: 't_diwu_disan_up', source: 'diwudajie', target: 'disandajie', direction: 'up', trackType: 'double', status: '暂缓开通', progress: 10 },
    { id: 't_diwu_disan_down', source: 'diwudajie', target: 'disandajie', direction: 'down', trackType: 'double', status: '盾构施工中', progress: 55 },
    { id: 't_disan_taida_up', source: 'disandajie', target: 'taida', direction: 'up', trackType: 'double', status: '暂缓开通', progress: 10 },
    { id: 't_disan_taida_down', source: 'disandajie', target: 'taida', direction: 'down', trackType: 'double', status: '盾构施工中', progress: 55 },
    ...buildDoubleSegments([
      ['taida', 'binhaiwenhuazhongxin', '运营中', 100],
      ['binhaiwenhuazhongxin', 'binhaizhan', '运营中', 100],
      ['binhaizhan', 'rongrenlu', '运营中', 100],
      ['rongrenlu', 'jinlindao', '运营中', 100],
      ['jinlindao', 'daguchuanchang', '运营中', 100],
      ['daguchuanchang', 'shiyouxincun', '运营中', 100],
      ['shiyouxincun', 'xinchengsan', '运营中', 100],
      ['xinchengsan', 'xinchengwu', '暂缓开通', 10],
      ['xinchengwu', 'xinchengliu', '暂缓开通', 10],
    ]),
  ],
  facilities: [
    { id: 'tail_zhaishang', kind: 'tail-track', stationId: 'zhaishang', side: 'west', order: 2, length: 76, trackCount: 2, hasBufferStop: true, status: '装修' },
    { id: 'c_zhaishang', kind: 'crossover', stationId: 'zhaishang', side: 'west', order: 0, crossoverType: 'double', status: '装修', note: '折返线' },
    { id: 'sid_zhaishang', kind: 'siding', stationId: 'zhaishang', side: 'west', order: 1, fromTrack: 'up', direction: 'out-up', sidingType: 'siding', length: 24, status: '装修' },
    { id: 'c_binhai_w', kind: 'crossover', stationId: 'binhaizongyiyuan', side: 'west', order: 0, crossoverType: 'up-down', status: '装修' },
    { id: 'c_binhai_e', kind: 'crossover', stationId: 'binhaizongyiyuan', side: 'east', order: 0, crossoverType: 'down-up', status: '装修' },
    { id: 'c_yushadao', kind: 'crossover', stationId: 'yushadao', side: 'west', order: 0, crossoverType: 'up-down', status: '装修' },
    { id: 'c_ruanjianyuan', kind: 'crossover', stationId: 'ruanjianyuan', side: 'east', order: 0, crossoverType: 'down-up', status: '装修' },
    { id: 'sid_beitang', kind: 'siding', stationId: 'beitang', side: 'west', order: 0, fromTrack: 'down', direction: 'out-down', sidingType: 'siding', length: 30, label: '北塘存车线', status: '装修' },
    { id: 'c_beitang', kind: 'crossover', stationId: 'beitang', side: 'east', order: 0, crossoverType: 'up-down', status: '装修' },
    { id: 'c_keji', kind: 'crossover', stationId: 'kejidaxue', side: 'west', order: 0, crossoverType: 'up-down', status: '装修' },
    { id: 'c_taida', kind: 'crossover', stationId: 'taida', side: 'west', order: 0, crossoverType: 'down-up', status: '运营中' },
    { id: 'c_binhaizhan', kind: 'crossover', stationId: 'binhaizhan', side: 'west', order: 0, crossoverType: 'up-down', status: '运营中' },
    { id: 'c_jinlindao', kind: 'crossover', stationId: 'jinlindao', side: 'west', order: 0, crossoverType: 'down-up', status: '运营中' },
    { id: 'c_dagu', kind: 'crossover', stationId: 'daguchuanchang', side: 'west', order: 0, crossoverType: 'up-down', status: '运营中' },
    { id: 'c_shiyou', kind: 'crossover', stationId: 'shiyouxincun', side: 'west', order: 0, crossoverType: 'down-up', status: '运营中' },
    { id: 'c_xc5', kind: 'crossover', stationId: 'xinchengwu', side: 'west', order: 0, crossoverType: 'up-down', status: '试运行' },
    { id: 'sid_xc6', kind: 'siding', stationId: 'xinchengliu', side: 'east', order: 0, fromTrack: 'down', direction: 'out-down', sidingType: 'siding', length: 32, status: '盾构施工中' },
    { id: 'tail_xc6', kind: 'tail-track', stationId: 'xinchengliu', side: 'east', order: 1, length: 76, trackCount: 2, hasBufferStop: true, status: '盾构施工中' },
  ],
  depots: [
    {
      id: 'd_hangu',
      name: '汉沽车辆段',
      status: '装修',
      anchor: {
        type: 'station',
        stationId: 'zhaishang',
        side: 'west',
        leadType: 'single',
        ySide: 'down',
        leadLength: 52,
        yDistance: 84,
      },
    },
    {
      id: 'd_zhongbu',
      name: '中部新城停车场',
      status: '盾构施工中',
      anchor: {
        type: 'station',
        stationId: 'xinchengliu',
        side: 'east',
        leadType: 'single',
        ySide: 'up',
        leadLength: 52,
        yDistance: 84,
      },
    },
  ],
  customTracks: [],
};

const beijingLine1Data: LineDataInput = {
  topology: 'branch',
  stations: [
    // 1号线支线（yLevel: 1，预计2027年6月具备开通条件）
    { id: 'qinglonghudong', name: '青龙湖东', status: '主体结构封顶', branchId: 'branch-west', yLevel: 1, note: '1号线支线西端起点，预计2027年6月开通' },
    { id: 'weigezhuang', name: '魏各庄', status: '主体结构封顶', branchId: 'branch-west', yLevel: 1, note: '原工程名民族大学站；东侧接轨王佐停车场' },
    { id: 'wangzuo', name: '王佐', status: '盾构施工中', branchId: 'branch-west', yLevel: 1, note: '王佐镇核心站，主体与盾构区间推进中' },
    { id: 'feihangyungang', name: '飞航云岗', status: '盾构施工中', branchId: 'branch-west', yLevel: 1, note: '工程名云岗站；区间采用全封闭钢膜罩棚绿色盾构施工' },
    { id: 'houlucun', name: '后吕村', status: '主体结构封顶', branchId: 'branch-west', yLevel: 1, transferLines: ['城市副中心线'], note: '换乘市郊铁路城市副中心线' },
    { id: 'beigong', name: '北宫', status: '主体结构封顶', branchId: 'branch-west', yLevel: 1, note: '原工程名西二区站；邻近北宫国家森林公园' },
    { id: 'zhangguozhuang', name: '张郭庄', status: '装修', branchId: 'branch-west', yLevel: 1, transferLines: ['14号线'], note: '换乘14号线；下穿永定河盾构关键节点' },
    { id: 'yuanboyuanxi', name: '园博园西', status: '设备安装', branchId: 'branch-west', yLevel: 1, note: '正式批复名园博园西站（原园博园西门）' },
    { id: 'yamenkouxi', name: '衙门口西', status: '设备安装', branchId: 'branch-west', yLevel: 1, transferLines: ['11号线二期(规划)'], note: '原工程名体育场南街站；东侧接轨八角游乐园' },

    // 主线与八通线贯通段（yLevel: 0，共38站）
    { id: 'gaojing', name: '高井', status: '暂缓开通', note: '53号站，历史未对外开放；西侧设著名环形灯泡线' },
    { id: 'fushouling', name: '福寿岭', status: '改造中', note: '52号站；主体改造已完工，2026年推进增设安全出口消防改造' },
    { id: 'pingguoyuan', name: '苹果园', status: '运营中', transferLines: ['6号线', 'S1线'], note: '2026年5月16日恢复运营，实现1号线、6号线与S1线三线换乘' },
    { id: 'gucheng', name: '古城', status: '运营中', note: '西侧接轨古城车辆段；2026年5月完成支线接轨施工恢复运营' },
    { id: 'bajiaoyouleyuan', name: '八角游乐园', status: '停运改造', transferLines: ['1号线支线'], note: '2025年6月起封站改扩建，东侧区间与1号线支线贯通接轨' },
    { id: 'babaoshan', name: '八宝山', status: '运营中', note: '2026年5月完成支线接轨配合施工恢复运营' },
    { id: 'yuquanlu', name: '玉泉路', status: '运营中', note: '具备小交路折返条件，支线接轨封站期间曾作西端临时折返站' },
    { id: 'wukesong', name: '五棵松', status: '运营中' },
    { id: 'wanshoulu', name: '万寿路', status: '运营中' },
    { id: 'gongzhufen', name: '公主坟', status: '运营中', transferLines: ['10号线'], note: '换乘10号线；东侧设公主坟库线' },
    { id: 'junshibowuguan', name: '军事博物馆', status: '运营中', transferLines: ['9号线'], note: '换乘9号线' },
    { id: 'muxidi', name: '木樨地', status: '运营中', transferLines: ['16号线'], note: '换乘16号线' },
    { id: 'nanlishilu', name: '南礼士路', status: '运营中' },
    { id: 'fuxingmen', name: '复兴门', status: '运营中', transferLines: ['2号线'], note: '换乘2号线；西侧设1/2号线长礼联络线，东侧设小交路折返线' },
    { id: 'xidan', name: '西单', status: '运营中', transferLines: ['4号线'], note: '换乘4号线' },
    { id: 'tiananmenxi', name: '天安门西', status: '运营中' },
    { id: 'tiananmendong', name: '天安门东', status: '运营中' },
    { id: 'wangfujing', name: '王府井', status: '运营中', transferLines: ['8号线'], note: '换乘8号线；王府井-东单区间设暗挖折返存车线' },
    { id: 'dongdan', name: '东单', status: '运营中', transferLines: ['5号线'], note: '换乘5号线' },
    { id: 'jianguomen', name: '建国门', status: '运营中', transferLines: ['2号线'], note: '换乘2号线；东侧设1/2号线北永联络线' },
    { id: 'yonganli', name: '永安里', status: '运营中' },
    { id: 'guomao', name: '国贸', status: '运营中', transferLines: ['10号线'], note: '换乘10号线' },
    { id: 'dawanglu', name: '大望路', status: '运营中', transferLines: ['14号线'], note: '换乘14号线' },
    { id: 'sihui', name: '四惠', status: '运营中', note: '原1号线与八通线贯通枢纽；东侧接轨四惠车辆段' },
    { id: 'sihuidong', name: '四惠东', status: '运营中', note: '地下转高架咽喉区，保留贯通折返与过渡配线' },
    { id: 'gaobeidian', name: '高碑店', status: '运营中', note: '京通快速路高架段，东侧设辅助热备存车线' },
    { id: 'chuanmeidaxue', name: '传媒大学', status: '运营中' },
    { id: 'shuangqiao', name: '双桥', status: '运营中' },
    { id: 'guanzhuang', name: '管庄', status: '运营中' },
    { id: 'baliqiao', name: '八里桥', status: '运营中' },
    { id: 'tongzhoubeiyuan', name: '通州北苑', status: '运营中' },
    { id: 'guoyuan', name: '果园', status: '运营中', note: '八通线早晚高峰区间车折返节点' },
    { id: 'jiukeshu', name: '九棵树', status: '运营中' },
    { id: 'liyuan', name: '梨园', status: '运营中' },
    { id: 'linheli', name: '临河里', status: '运营中' },
    { id: 'tuqiao', name: '土桥', status: '运营中', note: '原八通线终点；东侧接轨土桥车辆段' },
    { id: 'huazhuang', name: '花庄', status: '运营中', transferLines: ['7号线'], note: '换乘7号线；东侧设1/7号线联络线及左侧行车立体换边' },
    { id: 'huanqiudujiaqu', name: '环球度假区', status: '运营中', transferLines: ['7号线'], note: '换乘7号线；花庄-环球段采用左侧行车，站后设双股折返存车线' },
  ],
  segments: [
    ...buildDoubleSegments([
      // 支线区段（2026年底形象进度）
      ['qinglonghudong', 'weigezhuang', '土方&主体施工', 40],
      ['weigezhuang', 'wangzuo', '盾构施工中', 55],
      ['wangzuo', 'feihangyungang', '盾构施工中', 60],
      ['feihangyungang', 'houlucun', '已贯通', 100],
      ['houlucun', 'beigong', '已贯通', 100],
      ['beigong', 'zhangguozhuang', '铺轨', 75],
      ['zhangguozhuang', 'yuanboyuanxi', '铺轨', 85],
      ['yuanboyuanxi', 'yamenkouxi', '铺轨', 95],
      ['yamenkouxi', 'bajiaoyouleyuan', '铺轨', 100],
      // 西端预留及主线运营段
      ['gaojing', 'fushouling', '暂缓开通', 10],
      ['fushouling', 'pingguoyuan', '已贯通', 100],
      ['pingguoyuan', 'gucheng', '运营中', 100],
      ['gucheng', 'bajiaoyouleyuan', '运营中', 100],
      ['bajiaoyouleyuan', 'babaoshan', '运营中', 100],
      ['babaoshan', 'yuquanlu', '运营中', 100],
      ['yuquanlu', 'wukesong', '运营中', 100],
      ['wukesong', 'wanshoulu', '运营中', 100],
      ['wanshoulu', 'gongzhufen', '运营中', 100],
      ['gongzhufen', 'junshibowuguan', '运营中', 100],
      ['junshibowuguan', 'muxidi', '运营中', 100],
      ['muxidi', 'nanlishilu', '运营中', 100],
      ['nanlishilu', 'fuxingmen', '运营中', 100],
      ['fuxingmen', 'xidan', '运营中', 100],
      ['xidan', 'tiananmenxi', '运营中', 100],
      ['tiananmenxi', 'tiananmendong', '运营中', 100],
      ['tiananmendong', 'wangfujing', '运营中', 100],
      ['wangfujing', 'dongdan', '运营中', 100],
      ['dongdan', 'jianguomen', '运营中', 100],
      ['jianguomen', 'yonganli', '运营中', 100],
      ['yonganli', 'guomao', '运营中', 100],
      ['guomao', 'dawanglu', '运营中', 100],
      ['dawanglu', 'sihui', '运营中', 100],
      ['sihui', 'sihuidong', '运营中', 100],
      ['sihuidong', 'gaobeidian', '运营中', 100],
      ['gaobeidian', 'chuanmeidaxue', '运营中', 100],
      ['chuanmeidaxue', 'shuangqiao', '运营中', 100],
      ['shuangqiao', 'guanzhuang', '运营中', 100],
      ['guanzhuang', 'baliqiao', '运营中', 100],
      ['baliqiao', 'tongzhoubeiyuan', '运营中', 100],
      ['tongzhoubeiyuan', 'guoyuan', '运营中', 100],
      ['guoyuan', 'jiukeshu', '运营中', 100],
      ['jiukeshu', 'liyuan', '运营中', 100],
      ['liyuan', 'linheli', '运营中', 100],
      ['linheli', 'tuqiao', '运营中', 100],
      ['tuqiao', 'huazhuang', '运营中', 100],
      ['huazhuang', 'huanqiudujiaqu', '运营中', 100],
    ]),
  ],
  facilities: [
    // 西端历史工程：高井灯泡线（含黑石头/491国铁联络线） + 福寿岭区间渡线 + 苹果园/古城咽喉渡线
    {
      id: 'fac_gaojing_loop',
      kind: 'balloon-loop',
      stationId: 'gaojing',
      side: 'west',
      order: 0,
      radius: 30,
      status: '暂缓开通',
      note: '高井53号站环形灯泡线，中间引出地铁专用线连接国铁丰沙线三家店站（黑石头/491线）',
      throughTrack: {
        label: '黑石头/491国铁联络线',
        targetLineName: '国铁丰沙线(三家店)',
        length: 62,
        style: 'dashed',
        status: '废弃',
      },
    },
    { id: 'c_fushouling', kind: 'crossover', stationId: 'fushouling', side: 'east', order: 0, crossoverType: 'down-up', status: '已贯通', note: '福寿岭区间渡线' },
    { id: 'c_pingguoyuan', kind: 'crossover', stationId: 'pingguoyuan', side: 'west', order: 0, crossoverType: 'double', status: '运营中', note: '苹果园西折返交叉渡线' },
    { id: 'c_gucheng', kind: 'crossover', stationId: 'gucheng', side: 'west', order: 0, crossoverType: 'double', status: '运营中', note: '古城车辆段接轨咽喉渡线' },
    { id: 'c_bajiao', kind: 'crossover', stationId: 'bajiaoyouleyuan', side: 'east', order: 0, crossoverType: 'up-down', status: '改造中', note: '支线贯通接轨渡线' },

    // 市区核心折返线与1/2号线联络线
    { id: 'c_yuquanlu', kind: 'crossover', stationId: 'yuquanlu', side: 'east', order: 0, crossoverType: 'double', status: '运营中', note: '玉泉路小交路折返交叉渡线' },
    { id: 'sid_gongzhufen', kind: 'siding', stationId: 'gongzhufen', side: 'east', order: 0, fromTrack: 'down', direction: 'out-down', sidingType: 'siding', length: 44, hasBufferStop: true, label: '公主坟库线', status: '运营中' },
    { id: 'sid_fuxingmen_conn', kind: 'siding', stationId: 'fuxingmen', side: 'west', order: 0, fromTrack: 'up', direction: 'out-up', sidingType: 'connecting', length: 42, label: '1/2号线长礼联络线', targetLineName: '2号线', status: '运营中' },
    { id: 'ct_fuxingmen', kind: 'center-track', stationId: 'fuxingmen', side: 'east', order: 0, trackLayout: 'through', length: 58, status: '运营中', note: '复兴门小交路折返线' },
    { id: 'ct_wangfujing', kind: 'center-track', stationId: 'wangfujing', side: 'east', order: 0, trackLayout: 'single-stub', length: 56, status: '运营中', note: '王府井-东单暗挖折返存车线' },
    { id: 'sid_jianguomen_conn', kind: 'siding', stationId: 'jianguomen', side: 'east', order: 0, fromTrack: 'up', direction: 'out-up', sidingType: 'connecting', length: 42, label: '1/2号线北永联络线', targetLineName: '2号线', status: '运营中' },

    // 东部贯通枢纽与八通线终点折返群
    { id: 'c_sihui', kind: 'crossover', stationId: 'sihui', side: 'east', order: 0, crossoverType: 'double', status: '运营中', note: '四惠贯通及出入段交叉渡线' },
    { id: 'ct_sihuidong', kind: 'center-track', stationId: 'sihuidong', side: 'east', order: 0, trackLayout: 'double-stub-return', length: 68, status: '运营中', note: '四惠东贯通咽喉折返过渡线' },
    { id: 'sid_gaobeidian', kind: 'siding', stationId: 'gaobeidian', side: 'east', order: 0, fromTrack: 'down', direction: 'out-down', sidingType: 'siding', length: 38, hasBufferStop: true, label: '高碑店热备存车线', status: '运营中' },
    { id: 'c_guoyuan', kind: 'crossover', stationId: 'guoyuan', side: 'east', order: 0, crossoverType: 'double', status: '运营中', note: '果园小交路折返交叉渡线' },
    { id: 'c_tuqiao', kind: 'crossover', stationId: 'tuqiao', side: 'east', order: 0, crossoverType: 'double', status: '运营中', note: '土桥车辆段接轨交叉渡线' },
    { id: 'sid_huazhuang_conn', kind: 'siding', stationId: 'huazhuang', side: 'east', order: 0, fromTrack: 'down', direction: 'out-down', sidingType: 'connecting', length: 42, label: '1/7号线联络线', targetLineName: '7号线', status: '运营中' },
    { id: 'ct_huanqiu', kind: 'center-track', stationId: 'huanqiudujiaqu', side: 'east', order: 0, trackLayout: 'double-stub', length: 84, status: '运营中', note: '环球度假区站后双股折返存车线' },
    { id: 'tail_huanqiu', kind: 'tail-track', stationId: 'huanqiudujiaqu', side: 'east', order: 1, length: 86, trackCount: 2, hasBufferStop: true, status: '运营中', note: '环球度假区东端尽头轨' },

    // 1号线支线配线
    { id: 'c_qinglonghudong', kind: 'crossover', stationId: 'qinglonghudong', side: 'west', order: 0, crossoverType: 'double', status: '主体结构封顶', note: '支线起点折返交叉渡线' },
    { id: 'tail_qinglonghudong', kind: 'tail-track', stationId: 'qinglonghudong', side: 'west', order: 1, length: 72, trackCount: 2, hasBufferStop: true, status: '主体结构封顶' },
    { id: 'c_houlucun', kind: 'crossover', stationId: 'houlucun', side: 'east', order: 0, crossoverType: 'up-down', status: '已贯通', note: '后吕村区间渡线' },
    { id: 'c_zhangguozhuang', kind: 'crossover', stationId: 'zhangguozhuang', side: 'east', order: 0, crossoverType: 'down-up', status: '铺轨', note: '张郭庄区间渡线' },
  ],
  depots: [
    { id: 'd_gucheng', name: '古城车辆段', status: '运营中', anchor: { type: 'station', stationId: 'gucheng', side: 'west', leadType: 'double', ySide: 'up', yDistance: 84 } },
    { id: 'd_sihui', name: '四惠车辆段', status: '运营中', anchor: { type: 'station', stationId: 'sihui', side: 'east', leadType: 'double', ySide: 'up', yDistance: 84 } },
    { id: 'd_tuqiao', name: '土桥车辆段', status: '运营中', anchor: { type: 'station', stationId: 'tuqiao', side: 'east', leadType: 'double', ySide: 'down', yDistance: 84 } },
    { id: 'd_wangzuo', name: '王佐停车场', status: '主体结构封顶', note: '丰台王佐镇支线车辆基地', anchor: { type: 'station', stationId: 'weigezhuang', side: 'east', leadType: 'double', ySide: 'down', yDistance: 80 } },
  ],
  customTracks: [
    {
      id: 'ct_bj1_lefthand_swap',
      status: '运营中',
      hasBridgeGap: true,
      label: '左侧行车立体换边',
      note: '花庄-环球度假区区间采用左侧行车，设立体跨线换边',
      points: [
        { stationId: 'huazhuang', dx: 120, trackSlot: 1.8 },
        { stationId: 'huazhuang', dx: 152, trackSlot: -3.2 },
      ],
    },
  ],
};

const beijingLine2Data: LineDataInput = {
  topology: 'loop',
  stations: [
    { id: 'xizhimen', name: '西直门', status: '运营中', transferLines: ['4号线', '13号线'], note: '换乘 4号线 13号线' },
    { id: 'jishuitan', name: '积水潭', status: '运营中', note: '连接太平湖车辆段' },
    { id: 'guloudajie', name: '鼓楼大街', status: '运营中', transferLines: ['8号线'], note: '换乘 8号线' },
    { id: 'andingmen', name: '安定门', status: '运营中' },
    { id: 'yonghegong', name: '雍和宫', status: '运营中', transferLines: ['5号线'], note: '换乘 5号线' },
    { id: 'dongzhimen', name: '东直门', status: '运营中', transferLines: ['13号线', '首都机场线'], note: '换乘 13号线 首都机场线' },
    { id: 'dongsishitiao', name: '东四十条', status: '运营中' },
    { id: 'chaoyangmen', name: '朝阳门', status: '运营中', transferLines: ['6号线'], note: '换乘 6号线' },
    { id: 'jianguomen', name: '建国门', status: '运营中', transferLines: ['1号线'], note: '换乘 1号线' },
    { id: 'beijingzhan', name: '北京站', status: '运营中', note: '连接国铁' },
    { id: 'chongwenmen', name: '崇文门', status: '运营中', transferLines: ['5号线'], note: '换乘 5号线' },
    { id: 'qianmen', name: '前门', status: '运营中', transferLines: ['8号线'], note: '换乘 8号线' },
    { id: 'hepingmen', name: '和平门', status: '运营中' },
    { id: 'xuanwumen', name: '宣武门', status: '运营中', transferLines: ['4号线'], note: '换乘 4号线' },
    { id: 'changchunjie', name: '长椿街', status: '运营中' },
    { id: 'fuxingmen', name: '复兴门', status: '运营中', transferLines: ['1号线'], note: '换乘 1号线' },
    { id: 'fuchengmen', name: '阜成门', status: '运营中' },
    { id: 'chegongzhuang', name: '车公庄', status: '运营中', transferLines: ['6号线'], note: '换乘 6号线' },
  ],
  segments: [
    { id: 't_xizhimen_jishuitan_up', source: 'xizhimen', target: 'jishuitan', direction: 'up', trackType: 'double', status: '运营中', progress: 100 },
    { id: 't_xizhimen_jishuitan_down', source: 'xizhimen', target: 'jishuitan', direction: 'up&down', trackType: 'single', status: '运营中', progress: 100 },
    ...buildDoubleSegments([
      ['jishuitan', 'guloudajie', '运营中', 100],
      ['guloudajie', 'andingmen', '运营中', 100],
      ['andingmen', 'yonghegong', '运营中', 100],
    ]),
    { id: 't_yonghegong_dongzhimen_up', source: 'yonghegong', target: 'dongzhimen', direction: 'up&down', trackType: 'single', status: '运营中', progress: 100 },
    { id: 't_yonghegong_dongzhimen_down', source: 'yonghegong', target: 'dongzhimen', direction: 'down', trackType: 'double', status: '运营中', progress: 100 },
    ...buildDoubleSegments([
      ['dongzhimen', 'dongsishitiao', '运营中', 100],
      ['dongsishitiao', 'chaoyangmen', '运营中', 100],
      ['chaoyangmen', 'jianguomen', '运营中', 100],
      ['jianguomen', 'beijingzhan', '运营中', 100],
      ['beijingzhan', 'chongwenmen', '运营中', 100],
      ['chongwenmen', 'qianmen', '运营中', 100],
      ['qianmen', 'hepingmen', '运营中', 100],
      ['hepingmen', 'xuanwumen', '运营中', 100],
      ['xuanwumen', 'changchunjie', '运营中', 100],
      ['changchunjie', 'fuxingmen', '运营中', 100],
      ['fuxingmen', 'fuchengmen', '运营中', 100],
      ['fuchengmen', 'chegongzhuang', '运营中', 100],
      ['chegongzhuang', 'xizhimen', '运营中', 100],
    ]),
  ],
  facilities: [
    { id: 'c_jishuitan', kind: 'crossover', stationId: 'jishuitan', side: 'west', order: 0, crossoverType: 'double', status: '运营中' },
    { id: 'c_andingmen', kind: 'crossover', stationId: 'andingmen', side: 'east', order: 0, crossoverType: 'up-down', status: '运营中' },
    { id: 'c_yonghegong', kind: 'crossover', stationId: 'yonghegong', side: 'west', order: 0, crossoverType: 'down-up', status: '运营中', note: '5号线联络线' },
    { id: 'sid_jianguomen', kind: 'siding', stationId: 'jianguomen', side: 'east', order: 0, fromTrack: 'up', direction: 'out-up', sidingType: 'connecting', length: 36, label: '1号线联络线(北永)', targetLineName: '1号线', status: '运营中' },
    { id: 'c_beijingzhan_w', kind: 'crossover', stationId: 'beijingzhan', side: 'west', order: 0, crossoverType: 'double', status: '运营中', note: '折返线' },
    { id: 'c_beijingzhan_e', kind: 'crossover', stationId: 'beijingzhan', side: 'east', order: 0, crossoverType: 'double', status: '运营中' },
    { id: 'c_hepingmen', kind: 'crossover', stationId: 'hepingmen', side: 'west', order: 0, crossoverType: 'down-up', status: '运营中' },
    { id: 'sid_fuxingmen_2', kind: 'siding', stationId: 'fuxingmen', side: 'east', order: 0, fromTrack: 'down', direction: 'out-down', sidingType: 'connecting', length: 36, label: '1号线联络线(长礼)', targetLineName: '1号线', status: '运营中' },
    { id: 'c_xizhimen', kind: 'crossover', stationId: 'xizhimen', side: 'east', order: 0, crossoverType: 'double', status: '运营中' },
  ],
  depots: [
    { id: 'd_taipinghu', name: '太平湖车辆段', status: '运营中', anchor: { type: 'station', stationId: 'jishuitan', side: 'west', leadType: 'double', ySide: 'up', yDistance: 84 } },
  ],
  customTracks: [],
};

const demoLineData: LineDataInput = {
  topology: 'branch',
  stations: [
    // 主线（yLevel: 0）— 全谱系配线与施工状态演示
    { id: 'demo_west_hub', name: '西端始发站', status: '运营中', note: '八字渡线 + 尽头尾轨 + 八字接轨车辆段' },
    { id: 'demo_through_st', name: '通过折返站', status: '运营中', transferLines: ['2号线'], note: '换乘2号线；西侧通过式停车线，东侧安全线' },
    { id: 'demo_overtake_st', name: '双岛越行站', status: '运营中', platformType: 'double-island-4', note: '双岛四线快慢车越行站；东侧接立体疏解跨线桥' },
    { id: 'demo_branch_hub', name: '支线分叉站', status: '改造中', transferLines: ['支线'], note: '既有改造接轨站；东侧含 M2 联络线与废弃老国铁联络线' },
    { id: 'demo_return_st', name: '双折返枢纽', status: '试运行', note: '西侧复式交分道岔；东侧双股停车线+剪刀渡+45°汇回正线' },
    { id: 'demo_depot_st', name: '车辆段接轨站', status: '装修', note: '东侧双股停车线末端双线45°引出至车辆段' },
    { id: 'demo_shaft', name: '盾构风井', status: '盾构施工中', type: 'ventilation_shaft', note: '区间盾构风井；前后展示上下行异步进度与单线区段' },
    { id: 'demo_deferred_st', name: '预留暂缓站', status: '暂缓开通', note: '主体已封顶，暂缓开通示例；西侧交叉渡线' },
    { id: 'demo_early_st', name: '前期土建站', status: '围护施工', note: '围护/土方早期阶段；东侧三股折返存车群' },
    { id: 'demo_east_loop', name: '东端灯泡站', status: '规划中', note: '东侧环形灯泡线调头折返示例' },

    // 南支线（yLevel: 1）
    { id: 'demo_br_1', name: '支线装备站', status: '设备安装', branchId: 'branch-south', yLevel: 1, note: '机电设备安装阶段；东侧含支线存车线' },
    { id: 'demo_br_2', name: '支线铺轨站', status: '铺轨', branchId: 'branch-south', yLevel: 1, note: '正线铺轨施工阶段' },
    { id: 'demo_br_3', name: '支线终点站', status: '主体结构封顶', branchId: 'branch-south', yLevel: 1, note: '单线接轨南端停车场' },
  ],
  segments: [
    ...buildDoubleSegments([
      ['demo_west_hub', 'demo_through_st', '运营中', 100],
      ['demo_through_st', 'demo_overtake_st', '运营中', 100],
      ['demo_overtake_st', 'demo_branch_hub', '运营中', 100],
      ['demo_branch_hub', 'demo_return_st', '试运行', 92],
      ['demo_return_st', 'demo_depot_st', '装修', 82],
    ]),
    // 上下行异步进度示例
    { id: 'seg_demo_depot_shaft_up', source: 'demo_depot_st', target: 'demo_shaft', direction: 'up', trackType: 'double', status: '暂缓开通', progress: 10 },
    { id: 'seg_demo_depot_shaft_down', source: 'demo_depot_st', target: 'demo_shaft', direction: 'down', trackType: 'double', status: '盾构施工中', progress: 55 },
    // 单线双向区段示例
    { id: 'seg_demo_shaft_deferred_single', source: 'demo_shaft', target: 'demo_deferred_st', direction: 'up&down', trackType: 'single', status: '已贯通', progress: 100 },
    ...buildDoubleSegments([
      ['demo_deferred_st', 'demo_early_st', '土方&主体施工', 35],
      ['demo_early_st', 'demo_east_loop', '规划中', 0],
      // 南支线区段
      ['demo_branch_hub', 'demo_br_1', '设备安装', 75],
      ['demo_br_1', 'demo_br_2', '铺轨', 66],
      ['demo_br_2', 'demo_br_3', '主体结构封顶', 52],
    ]),
  ],
  facilities: [
    // 西端始发站：八字单渡线组 + 平行尾轨车挡
    { id: 'fac_demo_cx_w1', kind: 'crossover', stationId: 'demo_west_hub', side: 'west', order: 0, crossoverType: 'up-down', status: '运营中' },
    { id: 'fac_demo_cx_w2', kind: 'crossover', stationId: 'demo_west_hub', side: 'west', order: 1, crossoverType: 'down-up', status: '运营中', note: '八字单渡线组' },
    { id: 'fac_demo_tail_w', kind: 'tail-track', stationId: 'demo_west_hub', side: 'west', order: 2, length: 120, trackCount: 2, hasBufferStop: true, status: '运营中', note: '西端尽头尾轨' },

    // 通过折返站：西侧通过式单停车线 + 东侧上行安全线
    { id: 'fac_demo_through', kind: 'center-track', stationId: 'demo_through_st', side: 'west', order: 0, trackLayout: 'through', length: 58, status: '运营中', note: '通过式单停车线' },
    { id: 'fac_demo_safety', kind: 'siding', stationId: 'demo_through_st', side: 'east', order: 0, fromTrack: 'up', direction: 'out-up', sidingType: 'safety', length: 30, label: '安全线', hasBufferStop: true, status: '运营中' },

    // 双岛越行站：快慢车双向越行线
    { id: 'fac_demo_passing', kind: 'passing-loop', stationId: 'demo_overtake_st', side: 'east', order: 0, sides: 'both', length: 72, status: '运营中', note: '快慢车双向越行线' },

    // 支线分叉站：东侧跨线联络线 + 废弃虚线联络线
    { id: 'fac_demo_conn', kind: 'siding', stationId: 'demo_branch_hub', side: 'east', order: 0, fromTrack: 'up', direction: 'out-up', sidingType: 'connecting', length: 44, label: 'M2跨线联络线', targetLineName: 'M2线', status: '运营中' },
    { id: 'fac_demo_abandoned', kind: 'siding', stationId: 'demo_branch_hub', side: 'east', order: 1, fromTrack: 'down', direction: 'out-down', sidingType: 'abandoned', length: 46, label: '老国铁联络线-废弃', status: '废弃' },

    // 双折返枢纽：西侧复式交分道岔 + 东侧双股停车线回正
    { id: 'fac_demo_slip', kind: 'crossover', stationId: 'demo_return_st', side: 'west', order: 0, crossoverType: 'double-slip', status: '试运行', note: '复式交分道岔' },
    { id: 'fac_demo_ret', kind: 'center-track', stationId: 'demo_return_st', side: 'east', order: 0, trackLayout: 'double-stub-return', length: 72, status: '试运行', note: '双停车线+剪刀渡+45°汇回正线' },

    // 车辆段接轨站：东侧双股停车线末端接车辆段
    { id: 'ct_demo_depot_stub', kind: 'center-track', stationId: 'demo_depot_st', side: 'east', order: 0, trackLayout: 'double-stub', length: 84, status: '装修', note: '末端双线45°引出至车辆段' },

    // 预留暂缓站：西侧交叉渡线 (X)
    { id: 'fac_demo_double_cx', kind: 'crossover', stationId: 'demo_deferred_st', side: 'west', order: 0, crossoverType: 'double', status: '已贯通', note: '交叉渡线(X)' },

    // 前期土建站：东侧三股折返存车群
    { id: 'fac_demo_triple', kind: 'center-track', stationId: 'demo_early_st', side: 'east', order: 0, trackLayout: 'triple-stub', length: 70, status: '土方&主体施工', note: '三股终点存车折返群' },

    // 东端灯泡站：环形灯泡线
    { id: 'fac_demo_balloon', kind: 'balloon-loop', stationId: 'demo_east_loop', side: 'east', order: 0, radius: 28, status: '规划中', note: '环形灯泡调头线' },

    // 支线存车线
    { id: 'fac_demo_br_siding', kind: 'siding', stationId: 'demo_br_1', side: 'east', order: 0, fromTrack: 'down', direction: 'out-down', sidingType: 'siding', length: 36, label: '支线存车线', hasBufferStop: true, status: '设备安装' },
  ],
  depots: [
    {
      id: 'demo_depot_ew',
      name: '八字接轨车辆段',
      status: '运营中',
      note: '西端双侧八字出入段线接轨',
      anchor: { type: 'station', stationId: 'demo_west_hub', side: 'west', leadType: 'eight-way', ySide: 'up', yDistance: 84 },
    },
    {
      id: 'demo_depot_dual',
      name: '双线45°接轨基地',
      status: '装修',
      note: '由双停车线末端双线45°平行引出',
      anchor: { type: 'facility-end', facilityId: 'ct_demo_depot_stub', ySide: 'down', bendLength: 32, yDistance: 74 },
    },
    {
      id: 'demo_depot_br',
      name: '支线停车场',
      status: '主体结构封顶',
      note: '支线单线接轨',
      anchor: { type: 'station', stationId: 'demo_br_3', side: 'east', leadType: 'single', ySide: 'down', yDistance: 74 },
    },
  ],
  customTracks: [
    {
      id: 'ct_demo_flyover',
      status: '铺轨',
      hasBridgeGap: true,
      label: '立体疏解跨线桥',
      note: '演示自定义逻辑槽位跨线与立交断口遮罩',
      points: [
        { stationId: 'demo_overtake_st', dx: 68, trackSlot: 2.6 },
        { stationId: 'demo_overtake_st', dx: 114, trackSlot: -3.6 },
      ],
    },
  ],
};

export const SEED_LINES: SeedLine[] = [
  {
    cityCode: 'tianjin',
    code: 'line1',
    name: '1号线',
    lineColor: '#D13438',
    backgroundUrl: '/backgrounds/tianjin/line1/background.jpg',
    published: true,
    data: LineDataSchema.parse(tianjinLine1Data),
    milestones: [
      { eventDate: '2024-07-01', title: '双桥河至东沽路区段持续运营，咸水沽北等3座预留站待周边配套完善后开通', targetType: 'station', targetId: 'xianshuigubei' },
      { eventDate: '2019-12-28', title: '东延线李楼至双桥河区段正式开通试运营，衔接双桥河车辆段', targetType: 'depot', targetId: 'd_shuangqiaohe' },
    ],
  },
  {
    cityCode: 'tianjin',
    code: 'lineZ4',
    name: 'Z4线',
    lineColor: '#0078D4',
    backgroundUrl: '/backgrounds/tianjin/lineZ4/background.jpg',
    published: true,
    data: LineDataSchema.parse(tianjinLineZ4Data),
    milestones: [
      { eventDate: '2025-10-10', title: '北段寨上至北塘站进入空载试运行及站后装修收尾阶段', targetType: 'station', targetId: 'zhaishang' },
      { eventDate: '2025-08-18', title: '第九大街至泰达区间下行盾构掘进推进，上行线待节点贯通', targetType: 'segment', targetId: 't_dijiu_diwu_down' },
    ],
  },
  {
    cityCode: 'beijing',
    code: 'line1',
    name: '1号线（含八通线及支线）',
    lineColor: '#A4343A',
    backgroundUrl: '/backgrounds/beijing/line1/background.jpg',
    published: true,
    data: LineDataSchema.parse(beijingLine1Data),
    milestones: [
      { eventDate: '2026-12-01', title: '石景山区明确今后五年内实现福寿岭站正式通车运营，安全出口改造工程加快推进', targetType: 'station', targetId: 'fushouling' },
      { eventDate: '2026-05-31', title: '1号线古城、八宝山站接轨改造封站施工圆满完工，支线接驳铺轨关键节点落地', targetType: 'station', targetId: 'bajiaoyouleyuan' },
      { eventDate: '2026-05-16', title: '1号线苹果园站正式恢复运营，实现1号线、6号线与S1线三线无缝换乘', targetType: 'station', targetId: 'pingguoyuan' },
      { eventDate: '2025-06-01', title: '八角游乐园站启动封站改扩建工程，全面配合1号线支线贯通接轨', targetType: 'station', targetId: 'bajiaoyouleyuan' },
      { eventDate: '2021-08-29', title: '北京地铁1号线与八通线正式实现全线跨线贯通运营', targetType: 'station', targetId: 'sihuidong' },
    ],
  },
  {
    cityCode: 'beijing',
    code: 'line2',
    name: '2号线',
    lineColor: '#004B87',
    backgroundUrl: '/backgrounds/beijing/line2/background.jpg',
    published: true,
    data: LineDataSchema.parse(beijingLine2Data),
    milestones: [
      { eventDate: '2025-05-01', title: '全线保持常态化环线运营，局部区间夜间单线检修保障稳定', targetType: 'line' },
    ],
  },
  {
    cityCode: 'demo',
    code: 'demo-line',
    name: '全特性演示线',
    lineColor: '#0078D4',
    backgroundUrl: null,
    published: true,
    data: LineDataSchema.parse(demoLineData),
    milestones: [
      { eventDate: '2026-12-01', title: '西端始发站完成八字接轨车辆段、八字单渡线及尽头尾轨联动验收', targetType: 'station', targetId: 'demo_west_hub' },
      { eventDate: '2026-11-18', title: '双岛越行站完成快慢车双向越行线及立体疏解跨线桥铺轨', targetType: 'station', targetId: 'demo_overtake_st' },
      { eventDate: '2026-10-25', title: '车辆段接轨站完成双股停车线末端 45° 双线引出至检修基地', targetType: 'station', targetId: 'demo_depot_st' },
      { eventDate: '2026-09-12', title: '盾构风井前后实现单线贯通与上下行异步盾构掘进', targetType: 'station', targetId: 'demo_shaft' },
      { eventDate: '2026-08-05', title: '东端灯泡站完成环形调头灯泡线远期规划线位预留', targetType: 'station', targetId: 'demo_east_loop' },
    ],
  },
];
