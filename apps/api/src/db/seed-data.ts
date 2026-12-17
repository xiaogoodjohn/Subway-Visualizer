import { LineDataSchema, type LineDataInput } from '@subway/shared';
import {
  buildDoubleSegments,
  type SeedCity,
  type SeedLine,
  type SeedMilestone,
} from './lines/helpers.js';
import { TIANJIN_NEW_LINES } from './lines/tianjin/index.js';
import { BEIJING_NEW_LINES } from './lines/beijing/index.js';

export type { SeedCity, SeedLine, SeedMilestone };

export const SEED_CITIES: SeedCity[] = [
  { code: 'tianjin', name: '天津', logoUrl: '/tianjin-logo.png', sortOrder: 1 },
  { code: 'beijing', name: '北京', logoUrl: '/beijing-logo.png', sortOrder: 2 },
  { code: 'demo', name: '演示', logoUrl: null, sortOrder: 99 },
];

const tianjinLine1Data: LineDataInput = {
  topology: 'linear',
  directions: { up: 'shuangqiaohe', down: 'liuyuan', upRail: 'bottom' },
  stations: [
    { id: 'liuyuan', name: '刘园', status: '运营中', platformType: 'side', note: '起点站' },
    { id: 'ruijingxinyuan', name: '瑞景新苑', status: '运营中', platformType: 'side' },
    { id: 'jiayuanli', name: '佳园里', status: '运营中', platformType: 'side' },
    { id: 'benxilu', name: '本溪路', status: '运营中', platformType: 'side' },
    { id: 'qinjian', name: '勤俭道', status: '运营中', platformType: 'side' },
    { id: 'honghuli', name: '洪湖里', status: '运营中', platformType: 'side' },
    { id: 'xizhan', name: '西站', status: '运营中', platformType: 'side', transferLines: ['4号线', '6号线'], note: '换乘 6号线、4号线' },
    { id: 'xibeijiao', name: '西北角', status: '运营中', platformType: 'side' },
    { id: 'xinanjiao', name: '西南角', status: '运营中', platformType: 'side', transferLines: ['2号线'], note: '换乘 2号线' },
    { id: 'erweilu', name: '二纬路', status: '运营中', platformType: 'side' },
    { id: 'haiguangsi', name: '海光寺', status: '运营中', platformType: 'side', transferLines: ['7号线'], note: '换乘 7号线' },
    { id: 'anshandao', name: '鞍山道', status: '运营中', platformType: 'side' },
    { id: 'yingkoudao', name: '营口道', status: '运营中', platformType: 'side', transferLines: ['3号线'], note: '换乘 3号线' },
    { id: 'xinhualu', name: '新华路', status: '废弃', platformType: 'side', note: '既有站关闭，列车不停站；规划复站' },
    { id: 'xiaobailou', name: '小白楼', status: '运营中' },
    { id: 'xiawafang', name: '下瓦房', status: '运营中', transferLines: ['5号线', '8号线'] },
    { id: 'nanlou', name: '南楼', status: '运营中' },
    { id: 'tucheng', name: '土城', status: '运营中', transferLines: ['8号线'], note: '换乘 8号线' },
    { id: 'chentangzhuang', name: '陈塘庄', status: '运营中', platformType: 'side' },
    { id: 'fuxingmen', name: '复兴门', status: '运营中', platformType: 'side' },
    { id: 'huashanli', name: '华山里', status: '运营中', platformType: 'side' },
    { id: 'caijingdaxue', name: '财经大学', status: '运营中', platformType: 'side', transferLines: ['10号线'], note: '换乘 10号线' },
    { id: 'shuanglin', name: '双林', status: '运营中', platformType: 'side', note: '东延工程原地重建新站' },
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
    // 刘园站后：近站为左上接右下，远站为左下接右上。
    { id: 'c_liuyuan_2', kind: 'crossover', stationId: 'liuyuan', side: 'west', order: 0, crossoverType: 'up-down', status: '运营中', note: '刘园站后近站单渡线' },
    { id: 'c_liuyuan_1', kind: 'crossover', stationId: 'liuyuan', side: 'west', order: 1, crossoverType: 'down-up', status: '运营中', note: '刘园站后远站单渡线' },
    { id: 'tail_liuyuan_west', kind: 'tail-track', stationId: 'liuyuan', side: 'west', order: 2, length: 120, trackCount: 2, hasBufferStop: true, status: '运营中', note: '刘园西尽头尾轨' },

    // 勤俭道西侧：通过式单停车线
    { id: 'ct_qinjian', kind: 'center-track', stationId: 'qinjian', side: 'west', order: 0, trackLayout: 'through', length: 58, status: '运营中', note: '通过式停车线' },

    // 西站东侧：下行至上行单渡线
    { id: 'c_xizhan', kind: 'crossover', stationId: 'xizhan', side: 'east', order: 0, crossoverType: 'down-up', status: '运营中' },

    // 海光寺西侧：单渡线 + 下行外侧存车线（原长江道车辆段线）
    { id: 'c_haiguangsi', kind: 'crossover', stationId: 'haiguangsi', side: 'west', order: 0, crossoverType: 'down-up', status: '运营中' },
    { id: 'sid_haiguangsi', kind: 'siding', stationId: 'haiguangsi', side: 'west', order: 1, fromTrack: 'down', direction: 'out-down', sidingType: 'siding', length: 34, label: '海光寺存车线', hasBufferStop: true, status: '运营中', note: '曾引至老地铁长江道车辆段，现用作存车线' },

    // 新华路保留历史站位，不绘制已拆除的预留联络线。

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
      note: '位于正线西南侧。两条出入场线均接刘园站后上行正线，分列远站单渡线两端。',
      anchor: {
        type: 'station',
        stationId: 'liuyuan',
        side: 'west',
        leadType: 'double',
        straddleCrossoverId: 'c_liuyuan_1',
        ySide: 'down',
        leadLength: 24,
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
        nonConnectingCrossing: true,
        bendLength: 32,
        yDistance: 76,
      },
    },
  ],
  customTracks: [],
};

const tianjinLineZ4Data: LineDataInput = {
  topology: 'linear',
  directions: { up: 'zhaishang', down: 'xinchengliu', upRail: 'top' },
  stations: [
    { id: 'zhaishang', name: '寨上', status: '运营中', platformType: 'side' },
    { id: 'binhaizongyiyuan', name: '汉沽医院', status: '运营中', platformType: 'island' },
    { id: 'zhongxinyugang', name: '中心渔港', status: '运营中', platformType: 'side' },
    { id: 'yushadao', name: '玉砂道', status: '运营中', platformType: 'side', note: '工业园' },
    { id: 'hangmugongyuan', name: '航母公园', status: '运营中', platformType: 'island' },
    { id: 'ruanjianyuan', name: '软件园', status: '运营中', platformType: 'island', note: '航安道' },
    { id: 'lvchuangyuan', name: '绿创园', status: '运营中', platformType: 'side', note: '南开中学' },
    { id: 'heshunlu', name: '和顺路', status: '运营中', platformType: 'side', note: '玉林道' },
    { id: 'zhongxinshengtaicheng', name: '中新生态城', status: '运营中', platformType: 'side', note: '生态城' },
    { id: 'beitang', name: '北塘', status: '运营中', platformType: 'double-island-4', transferLines: ['Z2线'], note: '双岛四线与 Z2线同台换乘（Z4居外侧两股、Z2居内侧两股）；西侧为 Z2/Z4 共用折返联络咽喉，北段现行运营终点' },
    { id: 'kejidaxue', name: '科技大学', status: '主体结构封顶', platformType: 'side' },
    { id: 'dungoujing_1', name: '盾构井', status: '主体结构封顶', type: 'ventilation_shaft' },
    { id: 'dijiudajie', name: '第九大街', status: '主体结构封顶' },
    { id: 'diwudajie', name: '第五大街', status: '主体结构封顶', note: '2026年11月9日主体结构封顶，标志Z4线全线24座车站主体全部收官' },
    { id: 'disandajie', name: '第三大街', status: '主体结构封顶', note: '主体结构已封顶；三五区间右线贯通、左线掘进达93%，三泰区间晓园新村围挡拆迁中' },
    { id: 'taida', name: '泰达', status: '主体结构封顶', transferLines: ['9号线'], note: '换乘 9号线（泰达站TOD换乘通道建设中）；车站主体及附属结构已封顶' },
    { id: 'binhaiwenhuazhongxin', name: '滨海文化中心', status: '装修', note: '主体结构已封顶，站内砌筑及装饰装修推进中' },
    { id: 'binhaizhan', name: '滨海站', status: '装修', platformType: 'island', transferLines: ['B1线'], note: '换乘 B1线，接驳国铁滨海站；站内砌筑及装饰装修推进中' },
    { id: 'rongrenlu', name: '融仁路', status: '主体结构封顶', platformType: 'island', note: '地下二层岛式车站（原堡东路站），预留远期B3线换乘；站南设贯通式双停车线' },
    { id: 'jinlindao', name: '金临道', status: '装修', platformType: 'island', note: '位于融仁路×金临道（原南大街站），与B1线金临道站不同站不换乘；站北设交叉渡线，站内砌筑及装饰装修推进中' },
    { id: 'daguchuanchang', name: '大沽船厂', status: '主体结构封顶', platformType: 'island', note: '地下三层岛式车站（又称大沽船坞站），预留远期B2线换乘' },
    { id: 'shiyouxincun', name: '石油新村', status: '主体结构封顶', platformType: 'island', note: '地下二层岛式车站；站北设单渡线' },
    { id: 'xinchengsan', name: '新城三', status: '主体结构封顶', platformType: 'island', transferLines: ['B1线'], note: '地下三层岛式车站，南端与B1线新城三站T型换乘' },
    { id: 'xinchengwu', name: '新城五', status: '主体结构封顶', platformType: 'island', note: '地下二层岛式车站（全长268m，南接明挖过渡段、北接暗挖区间）' },
    { id: 'xinchengliu', name: '新城六', status: '主体结构封顶', platformType: 'island', note: '地上二层高架岛式车站（高16.5m，预留远期B5线换乘）；南端接折返线及中部新城停车场' },
  ],
  segments: [
    ...buildDoubleSegments([
      ['zhaishang', 'binhaizongyiyuan', '运营中', 100],
      ['binhaizongyiyuan', 'zhongxinyugang', '运营中', 100],
      ['zhongxinyugang', 'yushadao', '运营中', 100],
      ['yushadao', 'hangmugongyuan', '运营中', 100],
      ['hangmugongyuan', 'ruanjianyuan', '运营中', 100],
      ['ruanjianyuan', 'lvchuangyuan', '运营中', 100],
      ['lvchuangyuan', 'heshunlu', '运营中', 100],
      ['heshunlu', 'zhongxinshengtaicheng', '运营中', 100],
      ['zhongxinshengtaicheng', 'beitang', '运营中', 100],
      ['beitang', 'kejidaxue', '已贯通'],
      ['kejidaxue', 'dungoujing_1', '已贯通'],
      ['dungoujing_1', 'dijiudajie', '已贯通'],
    ]),
    { id: 't_dijiu_diwu_up', source: 'dijiudajie', target: 'diwudajie', direction: 'up', status: '盾构施工中' },
    { id: 't_dijiu_diwu_down', source: 'dijiudajie', target: 'diwudajie', direction: 'down', status: '盾构施工中' },
    { id: 't_diwu_disan_up', source: 'diwudajie', target: 'disandajie', direction: 'up', status: '盾构施工中' },
    { id: 't_diwu_disan_down', source: 'diwudajie', target: 'disandajie', direction: 'down', status: '已贯通' },
    { id: 't_disan_taida_up', source: 'disandajie', target: 'taida', direction: 'up', status: '未施工' },
    { id: 't_disan_taida_down', source: 'disandajie', target: 'taida', direction: 'down', status: '未施工' },
    ...buildDoubleSegments([
      ['taida', 'binhaiwenhuazhongxin', '已贯通'],
      ['binhaiwenhuazhongxin', 'binhaizhan', '已贯通'],
    ]),
    { id: 'seg_binhaizhan_rongrenlu_up', source: 'binhaizhan', target: 'rongrenlu', direction: 'up', trackType: 'double', status: '未施工' },
    { id: 'seg_binhaizhan_rongrenlu_down', source: 'binhaizhan', target: 'rongrenlu', direction: 'down', trackType: 'double', status: '已贯通' },
    ...buildDoubleSegments([
      ['rongrenlu', 'jinlindao', '已贯通'],
      ['jinlindao', 'daguchuanchang', '铺轨'],
      ['daguchuanchang', 'shiyouxincun', '已贯通'],
      ['shiyouxincun', 'xinchengsan', '已贯通'],
    ]),
    { id: 'seg_xinchengsan_xinchengwu_up', source: 'xinchengsan', target: 'xinchengwu', direction: 'up', trackType: 'double', status: '未施工' },
    { id: 'seg_xinchengsan_xinchengwu_down', source: 'xinchengsan', target: 'xinchengwu', direction: 'down', trackType: 'double', status: '盾构施工中' },
    { id: 'seg_xinchengwu_xinchengliu_up', source: 'xinchengwu', target: 'xinchengliu', direction: 'up', trackType: 'double', status: '未施工', note: '新城五侧区间未掘进，新城六侧过渡段掘进中' },
    { id: 'seg_xinchengwu_xinchengliu_down', source: 'xinchengwu', target: 'xinchengliu', direction: 'down', trackType: 'double', status: '未施工', note: '新城五侧区间未掘进，新城六侧过渡段掘进中' },
  ],
  facilities: [
    { id: 'c_zhaishang', kind: 'crossover', stationId: 'zhaishang', side: 'west', order: 0, crossoverType: 'double', status: '运营中', note: '寨上西侧折返交叉渡线' },
    { id: 'tail_zhaishang', kind: 'tail-track', stationId: 'zhaishang', side: 'west', order: 1, length: 76, trackCount: 2, hasBufferStop: true, status: '运营中', note: '寨上西端双线尽头尾轨' },
    { id: 'ct_hangu_leads', kind: 'center-track', stationId: 'binhaizongyiyuan', side: 'west', order: 0, trackLayout: 'double-stub', length: 66, hasScissors: true, status: '运营中', note: '汉沽车辆段中央出入段线' },
    { id: 'c_binhai_e', kind: 'crossover', stationId: 'binhaizongyiyuan', side: 'east', order: 0, crossoverType: 'up-down', status: '运营中' },
    { id: 'c_yushadao', kind: 'crossover', stationId: 'yushadao', side: 'west', order: 0, crossoverType: 'down-up', status: '运营中' },
    { id: 'ct_hangmugongyuan', kind: 'center-track', stationId: 'hangmugongyuan', side: 'west', order: 0, trackLayout: 'double-stub-return', length: 76, hasScissors: true, status: '运营中', note: '航母公园西侧双股存车折返线（含剪刀渡线）' },
    { id: 'ct_beitang_w', kind: 'center-track', stationId: 'beitang', side: 'west', order: 0, trackLayout: 'double-stub', length: 92, hasScissors: true, outerTracks: true, status: '运营中', note: '北塘西侧双岛四线咽喉：内侧双股尽头折返线含剪刀渡（兼接Z2线折返线），外侧双股停车/联络配线' },
    { id: 'c_keji', kind: 'crossover', stationId: 'kejidaxue', side: 'west', order: 0, crossoverType: 'up-down', status: '已贯通' },
    { id: 'c_diwudajie', kind: 'crossover', stationId: 'diwudajie', side: 'east', order: 0, crossoverType: 'up-down', status: '盾构施工中' },
    { id: 'ct_binhaiwenhuazhongxin', kind: 'center-track', stationId: 'binhaiwenhuazhongxin', side: 'west', order: 0, trackLayout: 'double-stub-return', length: 76, hasScissors: true, status: '已贯通', note: '滨海文化中心西侧双股存车折返线（含剪刀渡线）' },
    { id: 'c_binhaizhan', kind: 'crossover', stationId: 'binhaizhan', side: 'west', order: 0, crossoverType: 'up-down', status: '已贯通' },
    { id: 'ct_rongrenlu', kind: 'center-track', stationId: 'rongrenlu', side: 'east', order: 0, trackLayout: 'double-stub-return', hasScissors: false, length: 76, status: '已贯通', note: '中铁设1:500总平图核实：站南（金临道侧）四线并行贯通式双停车线' },
    { id: 'c_jinlindao_w', kind: 'crossover', stationId: 'jinlindao', side: 'west', order: 0, crossoverType: 'double', status: '已贯通', note: '中铁隧道院1:500总平图核实：站北（融仁路侧）交叉渡线' },
    { id: 'c_shiyouxincun_w', kind: 'crossover', stationId: 'shiyouxincun', side: 'west', order: 0, crossoverType: 'up-down', status: '已贯通', note: '中铁六院1:500总平图核实：站北（大沽船厂侧）单渡线（1#左DK6+355.461至2#右DK6+461.766）' },
    { id: 'c_xinchengliu_e', kind: 'crossover', stationId: 'xinchengliu', side: 'east', order: 0, crossoverType: 'double', status: '土方&主体施工', note: '新城六东侧（小里程端）折返交叉渡线（1:500图边缘可见收敛道岔，完整咽喉及停车场接轨待核）' },
    { id: 'tail_xc6', kind: 'tail-track', stationId: 'xinchengliu', side: 'east', order: 1, length: 84, trackCount: 2, hasBufferStop: true, status: '土方&主体施工', note: '高架站后双线尽头尾轨（完整折返线及停车场咽喉待核）' },
  ],
  depots: [
    {
      id: 'd_hangu',
      name: '汉沽车辆段',
      status: '运营中',
      note: '双股出入段线接轨汉沽医院西侧',
      anchor: {
        type: 'facility-end',
        facilityId: 'ct_hangu_leads',
        ySide: 'up',
        nonConnectingCrossing: true,
        yDistance: 84,
      },
    },
    {
      id: 'd_zhongbu',
      name: '中部新城停车场',
      status: '土方&主体施工',
      note: '高架/地面过渡衔接；双股出入场线接轨新城六东侧（具体咽喉接续待核）',
      anchor: {
        type: 'station',
        stationId: 'xinchengliu',
        side: 'east',
        leadType: 'double',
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
  // 方向依据 BEIJING-DIRECTION-AUDIT：上行往环球度假区、下行往苹果园。
  // 主线右侧行车，上行往环球度假区居图下股；花庄—环球度假区左侧行车立体换边由 ct_bj1_lefthand_swap 表达。
  directions: { up: 'huanqiudujiaqu', down: 'pingguoyuan', upRail: 'bottom' },
  stations: [
    // 1号线支线（yLevel: 1，预计2027年6月具备开通条件）
    { id: 'qinglonghudong', name: '青龙湖东', status: '主体结构封顶', branchId: 'branch-west', yLevel: 1, note: '1号线支线西端起点，预计2027年6月开通' },
    { id: 'weigezhuang', name: '魏各庄', status: '主体结构封顶', branchId: 'branch-west', yLevel: 1, note: '原工程名民族大学站；东侧接轨王佐停车场' },
    { id: 'wangzuo', name: '王佐', status: '盾构施工中', branchId: 'branch-west', yLevel: 1, note: '王佐镇核心站，主体与盾构区间推进中' },
    { id: 'feihangyungang', name: '云岗', status: '盾构施工中', branchId: 'branch-west', yLevel: 1, note: '2026-06-15 批复正式名云岗站（工程名飞航云岗站）；区间采用全封闭钢膜罩棚绿色盾构施工' },
    { id: 'houlucun', name: '后吕村', status: '主体结构封顶', branchId: 'branch-west', yLevel: 1, transferLines: ['城市副中心线'], note: '换乘市郊铁路城市副中心线' },
    { id: 'beigong', name: '北宫', status: '主体结构封顶', branchId: 'branch-west', yLevel: 1, note: '原工程名西二区站；邻近北宫国家森林公园' },
    { id: 'zhangguozhuang', name: '张郭庄', status: '装修', branchId: 'branch-west', yLevel: 1, transferLines: ['14号线'], note: '换乘14号线；下穿永定河盾构关键节点' },
    { id: 'yuanboyuanxi', name: '园博园西', status: '设备安装', branchId: 'branch-west', yLevel: 1, note: '正式批复名园博园西站（原园博园西门）' },
    { id: 'yamenkouxi', name: '衙门口西', status: '设备安装', branchId: 'branch-west', yLevel: 1, transferLines: ['11号线二期(规划)'], note: '原工程名体育场南街站；东侧接轨八角游乐园' },

    // 主线与八通线贯通段（yLevel: 0，共38站）
    { id: 'gaojing', name: '高井', status: '暂缓开通', note: '53号站，历史未对外开放；西侧设环形灯泡线及黑石头/491国铁联络线（MTR 绘于高井—福寿岭区间，待核）' },
    { id: 'fushouling', name: '福寿岭', status: '改造中', platformType: 'side', note: '52号站；侧式站台；主体改造已完工但消防未验收，2026年8月招标增设安全出口，开通未定' },
    { id: 'pingguoyuan', name: '苹果园', status: '运营中', transferLines: ['6号线', 'S1线'], note: '2026年5月16日恢复运营，实现1号线、6号线与S1线三线换乘' },
    { id: 'gucheng', name: '古城', status: '运营中', platformType: 'side', note: '侧式站台；西侧接轨古城车辆段；2026-02-15 封站、2026-05-16 修旧如故恢复运营' },
    { id: 'bajiaoyouleyuan', name: '八角游乐园', status: '停运改造', platformType: 'side', transferLines: ['1号线支线'], note: '侧式站台；2025-06-02 封站改扩建两层地下站体，站东约350m与1号线支线接轨，计划2027年5月恢复' },
    { id: 'babaoshan', name: '八宝山', status: '运营中', note: '2026-02-15 封站、2026-05-16 完成支线接轨配合施工恢复运营' },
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
      note: '高井53号站环形灯泡线，中间引出地铁专用线连接国铁丰沙线三家店站（黑石头/491线）；MTR 将灯泡线绘于高井—福寿岭区间，因 throughTrack 出口侧与灯泡线同侧耦合，保留站西口径待核',
      throughTrack: {
        label: '黑石头/491国铁联络线',
        targetLineName: '国铁丰沙线(三家店)',
        length: 62,
        style: 'dashed',
        status: '废弃',
      },
    },
    { id: 'c_fushouling', kind: 'crossover', stationId: 'fushouling', side: 'west', order: 0, crossoverType: 'double', status: '已贯通', note: 'MTR 图面核实：福寿岭站西（高井侧）交叉渡线' },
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
  // 站序按内环展开；上行=外环=图上股，下行=内环=图下股。
  // 自车公庄起展开，使成环箭头落在无配线的阜成门—车公庄区间，西直门两侧咽喉均可完整绘出。
  directions: { up: 'xizhimen', down: 'jishuitan', upRail: 'top' },
  stations: [
    { id: 'chegongzhuang', name: '车公庄', status: '运营中', transferLines: ['6号线'], note: '换乘 6号线' },
    { id: 'xizhimen', name: '西直门', status: '运营中', transferLines: ['4号线', '13号线'], note: '换乘 4号线 13号线；出站换乘国铁北京北站。东侧咽喉接太平湖车辆段出入段线，并设尽头式存车线' },
    { id: 'jishuitan', name: '积水潭', status: '运营中', transferLines: ['19号线'], note: '换乘 19号线；西侧单渡线接太平湖车辆段出入段线，内环列车在此出库' },
    { id: 'guloudajie', name: '鼓楼大街', status: '运营中', transferLines: ['8号线'], note: '换乘 8号线' },
    { id: 'andingmen', name: '安定门', status: '运营中' },
    { id: 'yonghegong', name: '雍和宫', status: '运营中', transferLines: ['5号线'], note: '换乘 5号线' },
    { id: 'dongzhimen', name: '东直门', status: '运营中', transferLines: ['13号线', '首都机场线'], note: '换乘 13号线 首都机场线' },
    { id: 'dongsishitiao', name: '东四十条', status: '运营中', transferLines: ['3号线'], note: '换乘 3号线（2024年12月15日起）' },
    { id: 'chaoyangmen', name: '朝阳门', status: '运营中', transferLines: ['6号线'], note: '换乘 6号线' },
    { id: 'jianguomen', name: '建国门', status: '运营中', transferLines: ['1号线'], note: '换乘 1号线；站北单渡线，站南通往1号线联络线' },
    { id: 'beijingzhan', name: '北京站', status: '运营中', note: '出站换乘国铁北京站及市郊铁路城市副中心线；东侧双股折返线为成环前一期工程遗存' },
    { id: 'chongwenmen', name: '崇文门', status: '运营中', transferLines: ['5号线'], note: '换乘 5号线' },
    { id: 'qianmen', name: '前门', status: '运营中', transferLines: ['8号线'], note: '换乘 8号线' },
    { id: 'hepingmen', name: '和平门', status: '运营中' },
    { id: 'xuanwumen', name: '宣武门', status: '运营中', transferLines: ['4号线'], note: '换乘 4号线' },
    { id: 'changchunjie', name: '长椿街', status: '运营中' },
    { id: 'fuxingmen', name: '复兴门', status: '运营中', transferLines: ['1号线'], note: '换乘 1号线；出站换乘19号线太平桥站（2022-07-30 起试点虚拟换乘连续计费）。站北单渡线，站南通往1号线联络线' },
    { id: 'fuchengmen', name: '阜成门', status: '运营中' },
  ],
  segments: [
    ...buildDoubleSegments([
      ['chegongzhuang', 'xizhimen', '运营中', 100],
      ['xizhimen', 'jishuitan', '运营中', 100],
      ['jishuitan', 'guloudajie', '运营中', 100],
      ['guloudajie', 'andingmen', '运营中', 100],
      ['andingmen', 'yonghegong', '运营中', 100],
      ['yonghegong', 'dongzhimen', '运营中', 100],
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
    ]),
  ],
  facilities: [
    // 西直门东侧（积水潭侧）咽喉：交叉渡线 + 两股尽头存车线，出入段线由此进段。
    { id: 'c_xizhimen_e', kind: 'crossover', stationId: 'xizhimen', side: 'east', order: 0, crossoverType: 'double', status: '运营中', note: '西直门站东咽喉交叉渡线' },
    // 图上股=外环，图下股=内环。两股存车线分别接外环与内环，后者跨越外环。
    { id: 'sid_xizhimen_e1', kind: 'siding', stationId: 'xizhimen', side: 'east', order: 1, fromTrack: 'up', direction: 'out-up', sidingType: 'siding', hasBufferStop: true, length: 46, status: '运营中', note: '尽头式存车线，接外环正线' },
    { id: 'sid_xizhimen_e2', kind: 'siding', stationId: 'xizhimen', side: 'east', order: 2, fromTrack: 'down', direction: 'out-up', sidingType: 'siding', hasBufferStop: true, length: 46, status: '运营中', note: '尽头式存车线，接内环正线并跨越外环' },
    // 西直门西侧（车公庄侧）另有一股尽头线，自内环正线引出并跨越外环。
    { id: 'sid_xizhimen_w', kind: 'siding', stationId: 'xizhimen', side: 'west', order: 0, fromTrack: 'down', direction: 'out-up', sidingType: 'siding', hasBufferStop: true, length: 46, status: '运营中', note: '西直门站西尽头线，接内环正线' },
    // 积水潭西侧（西直门侧）单渡线：内环列车出库后转入内环正线。
    { id: 'c_jishuitan_w', kind: 'crossover', stationId: 'jishuitan', side: 'west', order: 0, crossoverType: 'down-up', status: '运营中', note: '积水潭站西单渡线（展开 /），配合太平湖出入段线出库' },
    { id: 'c_yonghegong_e', kind: 'crossover', stationId: 'yonghegong', side: 'east', order: 0, crossoverType: 'down-up', status: '运营中', note: '雍和宫站东单渡线' },
    // 建国门北侧单渡线（图面朝阳门侧），成环前供二期列车折返。
    { id: 'c_jianguomen_w', kind: 'crossover', stationId: 'jianguomen', side: 'west', order: 0, crossoverType: 'up-down', status: '运营中', note: '建国门站北单渡线，成环前折返用' },
    // 建国门南侧（图面北京站侧）两条引出线通往1号线：外环向环外、内环向环内。
    { id: 'sid_jianguomen_e1', kind: 'siding', stationId: 'jianguomen', side: 'east', order: 0, fromTrack: 'up', direction: 'out-up', sidingType: 'connecting', length: 40, label: '1号线联络线', targetLineName: '1号线', status: '运营中', note: '建国门—北京站区间自外环正线引出的1号线联络线' },
    { id: 'sid_jianguomen_e2', kind: 'siding', stationId: 'jianguomen', side: 'east', order: 1, fromTrack: 'down', direction: 'out-down', sidingType: 'connecting', length: 40, targetLineName: '1号线', status: '运营中', note: '建国门—北京站区间自内环正线引出的1号线联络线，与上一条构成双向联络' },
    // 北京站站前（图面建国门侧）双股尽头折返线，喉部交叉渡线。
    { id: 'ct_beijingzhan_w', kind: 'center-track', stationId: 'beijingzhan', side: 'west', order: 0, trackLayout: 'double-stub', hasScissors: true, length: 80, status: '运营中', note: '北京站双股尽头折返线，成环前供一期工程列车折返' },
    // 复兴门南侧（图面长椿街侧）两条引出线通往1号线，原一期工程正线。
    { id: 'sid_fuxingmen_w1', kind: 'siding', stationId: 'fuxingmen', side: 'west', order: 0, fromTrack: 'up', direction: 'out-up', sidingType: 'connecting', length: 40, label: '1号线联络线', targetLineName: '1号线', status: '运营中', note: '复兴门—长椿街区间自外环正线引出的1号线联络线' },
    { id: 'sid_fuxingmen_w2', kind: 'siding', stationId: 'fuxingmen', side: 'west', order: 1, fromTrack: 'down', direction: 'out-down', sidingType: 'connecting', length: 40, targetLineName: '1号线', status: '运营中', note: '复兴门—长椿街区间自内环正线引出的1号线联络线，与上一条构成双向联络' },
    // 复兴门北侧单渡线（图面阜成门侧）：外环趾近站、内环趾远站，与建国门镜像。
    { id: 'c_fuxingmen_e', kind: 'crossover', stationId: 'fuxingmen', side: 'east', order: 0, crossoverType: 'up-down', status: '运营中', note: '复兴门站北单渡线，成环前折返用' },
  ],
  depots: [
    {
      id: 'd_taipinghu',
      name: '太平湖车辆段',
      status: '运营中',
      note: '位于西直门—积水潭区间北侧地面。MTR 裁片示西引线接外环（图上股）无跨线、东引线跨外环设断口后接内环并经道岔兼通外环；本模型以双引线模板自图上股引出作示意简化，精确股位待核',
      anchor: { type: 'station', stationId: 'jishuitan', side: 'west', leadType: 'double', ySide: 'up', leadLength: 56, yDistance: 84 },
    },
  ],
  customTracks: [
    // 宣和副线：宣武门—和平门区间自外环正线引出，跨越内环正线（无道岔）后向环内延伸。
    {
      id: 'ct_xuanhe_branch',
      status: '运营中',
      style: 'dashed',
      hasBridgeGap: true,
      label: '宣和副线',
      note: '宣武门—和平门区间的单向支线，自外环正线引出并跨越内环正线，非运营线路',
      points: [
        { stationId: 'xuanwumen', dx: -41, trackSlot: -1 },
        { stationId: 'xuanwumen', dx: -56, trackSlot: 0.5 },
        { stationId: 'xuanwumen', dx: -66, trackSlot: 1.5 },
        { stationId: 'xuanwumen', dx: -81, trackSlot: 3 },
      ],
    },
  ],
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
    lineColor: '#CC0033',
    backgroundUrl: '/backgrounds/tianjin/line1/background.jpg',
    published: true,
    data: LineDataSchema.parse(tianjinLine1Data),
    milestones: [
      { eventDate: '2025-10-17', title: '新华路站复站改造稳评启动采购', targetType: 'station', targetId: 'xinhualu', sourceUrl: 'https://www.tj.gov.cn/zmhd/wmfkxd/202511/t20251120_7182322.html' },
      { eventDate: '2024-07-01', title: '双桥河站开通', targetType: 'station', targetId: 'shuangqiaohe', sourceUrl: 'https://news.qq.com/rain/a/20240628A0AIT700' },
      { eventDate: '2019-12-28', title: '东延线开通至东沽路', targetType: 'station', targetId: 'donggulu', sourceUrl: 'https://tj.sina.cn/news/2019-12-25/detail-iihnzhfz8151345.d.html' },
      { eventDate: '2006-06-12', title: '既有线改造后重新开通', targetType: 'line', sourceUrl: 'https://www.sohu.com/a/386418444_355397' },
      { eventDate: '2001-10-09', title: '既有线停运，新华路站关闭', targetType: 'station', targetId: 'xinhualu', sourceUrl: 'https://epaper.tianjinwe.com/tjrb/html/2026-01/30/content_143092_3095151.htm' },
    ],
  },
  ...TIANJIN_NEW_LINES.map((line) => ({
    ...line,
    data: LineDataSchema.parse(line.data),
  })),
  ...BEIJING_NEW_LINES.map((line) => ({
    ...line,
    data: LineDataSchema.parse(line.data),
  })),
  {
    cityCode: 'tianjin',
    code: 'lineZ4',
    name: 'Z4线',
    lineColor: '#A675FF',
    backgroundUrl: '/backgrounds/tianjin/lineZ4/background.jpg',
    published: true,
    data: LineDataSchema.parse(tianjinLineZ4Data),
    milestones: [
      {
        eventDate: '2026-12-08',
        title: '第三大街至第五大街左线掘进达93%，大沽船厂至金临道区间开展铺轨',
        targetType: 'station',
        targetId: 'disandajie',
        sourceUrl: 'https://tieba.baidu.com/p/7624024600',
      },
      {
        eventDate: '2026-11-09',
        title: '第五大街站主体结构封顶，Z4线全线24座车站主体全部收官',
        targetType: 'station',
        targetId: 'diwudajie',
        sourceUrl: 'https://www.teda.gov.cn/contents/21/117515.html',
      },
      {
        eventDate: '2026-10-03',
        title: '第三大街至第五大街盾构区间右线隧道顺利贯通',
        targetType: 'station',
        targetId: 'disandajie',
        sourceUrl: 'https://finance.sina.com.cn/jjxw/2026-10-03/doc-initxsqi6379609.shtml',
      },
      {
        eventDate: '2026-01-18',
        title: '一期北段寨上至北塘正式开通初期运营',
        targetType: 'station',
        targetId: 'beitang',
        sourceUrl: 'https://www.teda.gov.cn/contents/21/100596.html',
      },
      {
        eventDate: '2025-10-11',
        title: '一期北段启动空载试运行',
        targetType: 'line',
        sourceUrl: 'https://www.cnr.cn/tj/tjtt/20251011/t20251011_527391482.shtml',
      },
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
      { eventDate: '2026-08-01', title: '福寿岭站增设安全出口改造招标', description: '2026年8月发布勘察设计与施工招标计划，为两侧站台各增设1处安全出口通道；实际月份为2026年8月。', targetType: 'station', targetId: 'fushouling', sourceUrl: 'https://m.bjnews.com.cn/detail/1786583499129999.html' },
      { eventDate: '2026-05-16', title: '苹果园站恢复运营', description: '苹果园、古城、八宝山三站恢复运营，苹果园综合交通枢纽启用，实现1/6/S1三线换乘。', targetType: 'station', targetId: 'pingguoyuan', sourceUrl: 'https://www.beijing.gov.cn/fuwu/bmfw/sy/jrts/202605/t20260516_4653696.html' },
      { eventDate: '2026-02-15', title: '古城八宝山封站西端缩至玉泉路', description: '配合1号线支线接轨断道施工，古城、八宝山站临时封站，1号线西端终点缩短至玉泉路站。', targetType: 'station', targetId: 'gucheng', sourceUrl: 'https://www.beijing.gov.cn/fuwu/bmfw/sy/jrts/202602/t20260209_4503352.html' },
      { eventDate: '2026-02-15', title: '1号线支线既有线接轨改造启动', description: '八角游乐园站以东约350米接轨点启动既有线改造，工期约3个半月。', targetType: 'station', targetId: 'bajiaoyouleyuan', sourceUrl: 'https://m.gmw.cn/2026-03/03/content_1304363526.htm' },
      { eventDate: '2025-06-02', title: '八角游乐园站封站改造', targetType: 'station', targetId: 'bajiaoyouleyuan', sourceUrl: 'https://www.beijing.gov.cn/fuwu/bmfw/sy/jrts/202505/t20250524_4097185.html' },
      { eventDate: '2025-05-29', title: '1号线支线全线车站停车场开工', description: '支线10座车站与王佐停车场全部开工，车站主体结构完成约20%。', targetType: 'line', sourceUrl: 'https://www.beijing.gov.cn/ywdt/gzdt/202505/t20250529_4101271.html' },
      { eventDate: '2021-08-29', title: '1号线与八通线贯通运营', targetType: 'station', targetId: 'sihuidong', sourceUrl: 'https://www.news.cn/politics/2021-08/29/c_1127805400.htm' },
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
      { eventDate: '1969-10-01', title: '一期工程建成通车', description: '长椿街至北京站段属北京地下铁道一期工程，建成时不对外运营。', targetType: 'line', sourceUrl: 'https://xinwen.bjd.com.cn/content/s5f62e8d1e4b012216a009474.html' },
      { eventDate: '1971-01-15', title: '长椿街至北京站试运营', description: '一期工程该段6座车站开始试运营，即今2号线南半环。', targetType: 'line', sourceUrl: 'https://xinwen.bjd.com.cn/content/s5f62e8d1e4b012216a009474.html' },
      { eventDate: '1971-03-01', title: '二期工程开工', description: '1971年3月开工，自北京站东折返线起经建国门、东直门、西直门至复兴门。', targetType: 'line', sourceUrl: 'https://xinwen.bjd.com.cn/content/s5f62e8d1e4b012216a009474.html' },
      { eventDate: '1983-04-01', title: '西直门至复兴门试运行', description: '西直门、车公庄、阜成门、复兴门四站区段先行试运行。', targetType: 'line', sourceUrl: 'https://xinwen.bjd.com.cn/content/s5f62e8d1e4b012216a009474.html' },
      { eventDate: '1984-09-20', title: '二期通车马蹄形运营', description: '复兴门至建国门往返运营，12座车站、16.1公里，尚未成环。', targetType: 'line', sourceUrl: 'https://xinwen.bjd.com.cn/content/s5f62e8d1e4b012216a009474.html' },
      { eventDate: '1987-12-28', title: '一线环线重组成环', description: '一期长椿街至北京站段两端接入二期，形成18站23.03公里环线；一线改由苹果园至复兴门折返，复兴门成为北京地铁首个换乘站。', targetType: 'line', sourceUrl: 'https://xinwen.bjd.com.cn/content/s5f62e8d1e4b012216a009474.html' },
      { eventDate: '1989-12-29', title: '二期工程国家验收', description: '国家验收委员会对二期工程正式验收交付。', targetType: 'line', sourceUrl: 'https://xinwen.bjd.com.cn/content/s5f62e8d1e4b012216a009474.html' },
      { eventDate: '1999-09-28', title: '建国门站换乘1号线', description: '1号线复八线开通，建国门站1号线部分启用。', targetType: 'station', targetId: 'jianguomen', sourceUrl: 'https://m.bjnews.com.cn/detail/1754487437129262.html' },
      { eventDate: '2002-07-24', title: '环线更名2号线', description: '2002年1月起更换导向标志，7月24日“环线”正式定名2号线。', targetType: 'line', sourceUrl: 'https://m.bjnews.com.cn/detail/1754487437129262.html' },
      { eventDate: '2002-09-28', title: '西直门站换乘13号线', description: '13号线西段（西直门至霍营）开通。', targetType: 'station', targetId: 'xizhimen', sourceUrl: 'https://m.bjnews.com.cn/detail/1754487437129262.html' },
      { eventDate: '2003-01-28', title: '东直门站换乘13号线', description: '13号线东段开通，东直门成为13号线另一端终点。', targetType: 'station', targetId: 'dongzhimen', sourceUrl: 'https://m.bjnews.com.cn/detail/1754487437129262.html' },
      { eventDate: '2007-10-07', title: '雍和宫崇文门换乘5号线', description: '5号线开通，雍和宫站、崇文门站同时成为换乘站。', targetType: 'station', targetId: 'yonghegong', sourceUrl: 'https://m.bjnews.com.cn/detail/1754487437129262.html' },
      { eventDate: '2008-06-15', title: '全线启用CBTC信号', description: '2号线全面使用CBTC移动闭塞系统，为北京地铁首条。', targetType: 'line', sourceUrl: 'https://m.bjnews.com.cn/detail/1754487437129262.html' },
      { eventDate: '2008-07-19', title: '东直门站换乘首都机场线', description: '首都机场线开通，与2号线为出站换乘。', targetType: 'station', targetId: 'dongzhimen', sourceUrl: 'https://m.bjnews.com.cn/detail/1754487437129262.html' },
      { eventDate: '2009-09-28', title: '西直门宣武门换乘4号线', description: '4号线开通；西直门站启用二期预留车站作为4号线站台。', targetType: 'station', targetId: 'xizhimen', sourceUrl: 'https://m.bjnews.com.cn/detail/1754487437129262.html' },
      { eventDate: '2012-12-30', title: '鼓楼大街站换乘8号线', description: '8号线二期南段北土城至鼓楼大街开通，车站外挂换乘厅。', targetType: 'station', targetId: 'guloudajie', sourceUrl: 'https://m.bjnews.com.cn/detail/1754487437129262.html' },
      { eventDate: '2012-12-30', title: '车公庄朝阳门换乘6号线', description: '6号线一期开通，车公庄站、朝阳门站同时成为换乘站。', targetType: 'station', targetId: 'chegongzhuang', sourceUrl: 'https://m.bjnews.com.cn/detail/1754487437129262.html' },
      { eventDate: '2015-12-15', title: '接触轨改移阶段完成', description: '2015年5月开工，至12月15日完成安定门、鼓楼大街、积水潭上下行及西直门、雍和宫、东直门下行，共改移1582米。', targetType: 'line', sourceUrl: 'https://m.bjnews.com.cn/detail/1754487437129262.html' },
      { eventDate: '2016-07-31', title: '安定门试点安装屏蔽门', description: '2号线以安定门站为试点开始加装半高站台门。', targetType: 'station', targetId: 'andingmen', sourceUrl: 'http://paper.people.com.cn/rmrbhwb/html/2017-08/21/content_1799388.htm' },
      { eventDate: '2017-08-20', title: '全线站台门启用', description: '前门、崇文门站台门投用，18座车站半高站台门全部启用。', targetType: 'line', sourceUrl: 'http://paper.people.com.cn/rmrbhwb/html/2017-08/21/content_1799388.htm' },
      { eventDate: '2021-12-31', title: '积水潭站换乘19号线', description: '19号线一期开通，积水潭站启用预留换乘通道。', targetType: 'station', targetId: 'jishuitan', sourceUrl: 'https://m.bjnews.com.cn/detail/164090491714141.html' },
      { eventDate: '2021-12-31', title: '前门站换乘8号线', description: '8号线剩余段金鱼胡同至前门开通，8号线全线贯通。', targetType: 'station', targetId: 'qianmen', sourceUrl: 'https://m.bjnews.com.cn/detail/164090491714141.html' },
      { eventDate: '2022-07-30', title: '太平桥开通试点复兴门虚拟换乘', description: '19号线北太平庄、平安里、太平桥、景风门开通；太平桥与1/2号线复兴门出站换乘连续计费（虚拟换乘）同日试点。', targetType: 'station', targetId: 'fuxingmen', sourceUrl: 'https://m.bjnews.com.cn/detail/165914655414575.html' },
      { eventDate: '2023-11-25', title: '东四十条封站改造', description: '配合3号线换乘施工封闭约95天；原预留站台改为3号线站厅，另建地下五层新站台。', targetType: 'station', targetId: 'dongsishitiao', sourceUrl: 'https://www.beijing.gov.cn/fuwu/bmfw/sy/jrts/tzxx/202311/t20231123_3307995.html' },
      { eventDate: '2024-02-28', title: '东四十条恢复运营', description: '封站改造完成，车站重新启用。', targetType: 'station', targetId: 'dongsishitiao', sourceUrl: 'https://www.bj.chinanews.com.cn/news/2024/0227/93889.html' },
      { eventDate: '2024-12-15', title: '东四十条站换乘3号线', description: '3号线一期开通，东四十条站实现换乘并借3号线完成无障碍进出站。', targetType: 'station', targetId: 'dongsishitiao', sourceUrl: 'https://peking.bjd.com.cn/content/s675d47cee4b06b0a56243b3e.html' },
      { eventDate: '2025-07-01', title: '信号车载系统局部更新', description: '2025年7月启动，涉及10组列车车载设备改造。', targetType: 'line', sourceUrl: 'https://m.bjnews.com.cn/detail/1754487437129262.html' },
      { eventDate: '2026-02-02', title: '2026年交通行动计划推进2号线加梯', description: '《2026年北京市交通综合治理行动计划》印发，推进1号线、2号线等轨道交通线路加装电扶梯工程（年度计划印发事件）。', targetType: 'line', sourceUrl: 'https://www.beijing.gov.cn/zhengce/zhengcefagui/202602/t20260202_4484508.html' },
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
    milestones: [],
  },
];
