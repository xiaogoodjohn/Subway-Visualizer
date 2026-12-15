import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

const tianjinLine4Data: LineDataInput = {
  topology: 'linear',
  directions: { up: 'xiaojie', down: 'xinxingcun', upRail: 'top' },
  stations: [
    // 北段（小街—西站，2025-07-08 开通初期运营）
    { id: 'xiaojie', name: '小街', status: '运营中', platformType: 'island', note: '北段起点站，西侧衔接小街停车场' },
    { id: 'langyuan', name: '郎园', status: '运营中', platformType: 'island' },
    { id: 'chailou', name: '柴楼', status: '运营中', platformType: 'island' },
    { id: 'shuangjie', name: '双街', status: '运营中', platformType: 'island' },
    { id: 'xizhaozhuang', name: '西赵庄', status: '运营中', platformType: 'island' },
    { id: 'yanjidao', name: '延吉道', status: '运营中', platformType: 'island', note: '北侧设双股折返存车线' },
    { id: 'beicang', name: '北仓', status: '运营中', platformType: 'island' },
    { id: 'guoyuannandao', name: '果园南道', status: '运营中', platformType: 'island' },
    { id: 'nancang', name: '南仓', status: '运营中', platformType: 'island' },
    { id: 'tianmu', name: '天穆', status: '运营中', platformType: 'island' },
    { id: 'liutan', name: '柳滩', status: '运营中', platformType: 'side', note: '双侧式站台，站内中央设存车/通过线' },
    { id: 'baimiao', name: '白庙', status: '运营中', platformType: 'island', note: 'B出入口主体及顶管完工，推进设备安装与装修（列入2027年建成目标）' },
    { id: 'beiyangqiao', name: '北洋桥', status: '运营中', platformType: 'island', note: 'B出入口建设中（列入2027年建成目标）' },
    { id: 'xigugongyuan', name: '西沽公园', status: '运营中', platformType: 'island', note: '北段小交路折返站，东侧起往西站受中段条件限制暂行单线双向过渡运营' },
    { id: 'xiyuzhuang', name: '西于庄', status: '运营中', platformType: 'island', note: '工程名同城商务区（西于庄）站；北段初期运营期间暂单线双向通行' },
    { id: 'xizhan', name: '西站', status: '运营中', platformType: 'island', transferLines: ['1号线', '6号线'], note: '北段当前终点站，换乘 1号线、6号线；南端预留衔接4号线中段' },

    // 中段 / 南段调整工程（西站—东南角，建设推进中）
    { id: 'hebeidajie', name: '河北大街', status: '主体结构封顶', platformType: 'island', note: '4号线中段（南段调整工程），车站主体结构施工已完成，推进附属结构及盾构筹备' },
    { id: 'dongbeijiao', name: '东北角', status: '围护施工', platformType: 'island', transferLines: ['7号线'], note: '4号线中段换乘枢纽（换乘 7号线、预留 12号线），4号线部分地连墙已完工，转入基底加固施工' },

    // 南段（东南角—新兴村，2021-12-28 开通运营）
    { id: 'dongnanjiao', name: '东南角', status: '运营中', platformType: 'island', transferLines: ['2号线'], note: '南段当前终点站，换乘 2号线；北侧预留衔接4号线中段' },
    { id: 'jinjie', name: '金街', status: '运营中', platformType: 'island' },
    { id: 'hepinglu', name: '和平路', status: '运营中', platformType: 'island', transferLines: ['3号线'], note: '站外换乘 3号线；东侧设交叉渡线' },
    { id: 'xuzhoudao', name: '徐州道', status: '运营中', platformType: 'island', transferLines: ['1号线'], note: '可出站与 1号线小白楼站换线联程' },
    { id: 'liuweilu', name: '六纬路', status: '运营中', platformType: 'island' },
    { id: 'chenglindao', name: '成林道', status: '运营中', platformType: 'island', transferLines: ['5号线'], note: '换乘 5号线；4号线位于地下-2层' },
    { id: 'taichanglu', name: '泰昌路', status: '运营中', platformType: 'side', note: '双侧式站台，站内中央设存车/通过线' },
    { id: 'wandonglu', name: '万东路', status: '运营中', platformType: 'island' },
    { id: 'shaliunanlu', name: '沙柳南路', status: '运营中', platformType: 'island', transferLines: ['10号线'], note: '换乘 10号线；东侧设双股折返线及通往10号线联络线' },
    { id: 'dengzhounanlu', name: '登州南路', status: '运营中', platformType: 'island' },
    { id: 'yuejinbeilu', name: '跃进北路', status: '运营中', platformType: 'island' },
    { id: 'hangshuanglu', name: '航双路', status: '运营中', platformType: 'island' },
    { id: 'minhangdaxue', name: '民航大学', status: '运营中', platformType: 'island' },
    { id: 'xinxingcun', name: '新兴村', status: '运营中', platformType: 'island', note: '南段终点站，东侧衔接民航大学车辆段' },
  ],
  segments: [
    ...buildDoubleSegments([
      ['xiaojie', 'langyuan', '运营中', 100],
      ['langyuan', 'chailou', '运营中', 100],
      ['chailou', 'shuangjie', '运营中', 100],
      ['shuangjie', 'xizhaozhuang', '运营中', 100],
      ['xizhaozhuang', 'yanjidao', '运营中', 100],
      ['yanjidao', 'beicang', '运营中', 100],
      ['beicang', 'guoyuannandao', '运营中', 100],
      ['guoyuannandao', 'nancang', '运营中', 100],
      ['nancang', 'tianmu', '运营中', 100],
      ['tianmu', 'liutan', '运营中', 100],
      ['liutan', 'baimiao', '运营中', 100],
      ['baimiao', 'beiyangqiao', '运营中', 100],
      ['beiyangqiao', 'xigugongyuan', '运营中', 100],
    ]),
    // 西沽公园—西于庄—西站：北段初期受折返条件及中段未贯通限制，暂行单线双向过渡运营
    {
      id: 'seg_xigugongyuan_xiyuzhuang_up',
      source: 'xigugongyuan',
      target: 'xiyuzhuang',
      direction: 'up',
      trackType: 'double',
      status: '暂缓开通',
      note: '受中段施工及折返条件限制，北段初期采用西沽公园—西站单线双向过渡运营，本线待全线贯通启用',
    },
    {
      id: 'seg_xigugongyuan_xiyuzhuang_down',
      source: 'xigugongyuan',
      target: 'xiyuzhuang',
      direction: 'down',
      trackType: 'double',
      status: '运营中',
      progress: 100,
      note: '北段初期单线双向运营区段',
    },
    {
      id: 'seg_xiyuzhuang_xizhan_up',
      source: 'xiyuzhuang',
      target: 'xizhan',
      direction: 'up',
      trackType: 'double',
      status: '暂缓开通',
      note: '受中段施工及折返条件限制，北段初期采用西沽公园—西站单线双向过渡运营，本线待全线贯通启用',
    },
    {
      id: 'seg_xiyuzhuang_xizhan_down',
      source: 'xiyuzhuang',
      target: 'xizhan',
      direction: 'down',
      trackType: 'double',
      status: '运营中',
      progress: 100,
      note: '北段初期单线双向运营区段',
    },
    // 中段待建/推进区段
    ...buildDoubleSegments([
      ['xizhan', 'hebeidajie', '已进场', 15],
      ['hebeidajie', 'dongbeijiao', '未施工', 0],
      ['dongbeijiao', 'dongnanjiao', '未施工', 0],
    ]),
    // 南段已开通运营区段
    ...buildDoubleSegments([
      ['dongnanjiao', 'jinjie', '运营中', 100],
      ['jinjie', 'hepinglu', '运营中', 100],
      ['hepinglu', 'xuzhoudao', '运营中', 100],
      ['xuzhoudao', 'liuweilu', '运营中', 100],
      ['liuweilu', 'chenglindao', '运营中', 100],
      ['chenglindao', 'taichanglu', '运营中', 100],
      ['taichanglu', 'wandonglu', '运营中', 100],
      ['wandonglu', 'shaliunanlu', '运营中', 100],
      ['shaliunanlu', 'dengzhounanlu', '运营中', 100],
      ['dengzhounanlu', 'yuejinbeilu', '运营中', 100],
      ['yuejinbeilu', 'hangshuanglu', '运营中', 100],
      ['hangshuanglu', 'minhangdaxue', '运营中', 100],
      ['minhangdaxue', 'xinxingcun', '运营中', 100],
    ]),
  ],
  facilities: [
    // 小街站：西侧双股出入段线（含交叉渡线，衔接小街停车场）+ 平行尾轨；东侧站后单渡线 (down-up /)
    { id: 'ct_xiaojie', kind: 'center-track', stationId: 'xiaojie', side: 'west', order: 0, trackLayout: 'double-stub', length: 76, hasScissors: true, status: '运营中', note: '小街停车场双股出入段线（含交叉渡线）' },
    { id: 'tail_xiaojie_w', kind: 'tail-track', stationId: 'xiaojie', side: 'west', order: 1, length: 108, trackCount: 2, hasBufferStop: true, status: '运营中', note: '小街西端双线尽头尾轨（含试车/牵出尽头线）' },
    { id: 'c_xiaojie_e', kind: 'crossover', stationId: 'xiaojie', side: 'east', order: 0, crossoverType: 'down-up', status: '运营中', note: '小街东侧单渡线' },

    // 延吉道站西侧：双股折返存车线（无交叉渡线并汇回正线）
    { id: 'ct_yanjidao', kind: 'center-track', stationId: 'yanjidao', side: 'west', order: 0, trackLayout: 'double-stub-return', length: 78, hasScissors: false, status: '运营中', note: '延吉道北侧双股折返存车线' },

    // 柳滩站：站内中央通过式存车线
    { id: 'ct_liutan', kind: 'center-track', stationId: 'liutan', side: 'east', order: 0, trackLayout: 'through', placement: 'in-station', connectFrom: 'both', length: 58, status: '运营中', note: '柳滩站内中央存车/通过线' },

    // 西沽公园站东侧：小交路折返及单线过渡单渡线
    { id: 'c_xigugongyuan_e', kind: 'crossover', stationId: 'xigugongyuan', side: 'east', order: 0, crossoverType: 'up-down', status: '运营中', note: '小交路折返及西沽公园—西站单线过渡渡线' },

    // 东南角站东侧：站前单渡线（南段临时终点折返用）
    { id: 'c_dongnanjiao_e', kind: 'crossover', stationId: 'dongnanjiao', side: 'east', order: 0, crossoverType: 'up-down', status: '运营中', note: '东南角南侧单渡线' },

    // 和平路站东侧：交叉渡线
    { id: 'c_hepinglu_e', kind: 'crossover', stationId: 'hepinglu', side: 'east', order: 0, crossoverType: 'scissors', status: '运营中', note: '和平路东侧交叉渡线' },

    // 泰昌路站：站内中央通过式存车线
    { id: 'ct_taichanglu', kind: 'center-track', stationId: 'taichanglu', side: 'east', order: 0, trackLayout: 'through', placement: 'in-station', connectFrom: 'both', length: 58, status: '运营中', note: '泰昌路站内中央存车/通过线' },

    // 沙柳南路站东侧：双股折返存车线 + 通往10号线联络线
    { id: 'ct_shaliunanlu', kind: 'center-track', stationId: 'shaliunanlu', side: 'east', order: 0, trackLayout: 'double-stub-return', length: 84, hasScissors: true, status: '运营中', note: '沙柳南路东侧双股折返存车线' },
    { id: 'sid_shaliunanlu_10', kind: 'siding', stationId: 'shaliunanlu', side: 'east', order: 1, fromTrack: 'down', direction: 'out-down', sidingType: 'connecting', length: 52, label: '10号线联络线', targetLineName: '10号线', status: '运营中', note: '连接4号线与10号线' },

    // 新兴村站：站前单渡线，站后中央双股出入段线及交叉渡线。
    { id: 'c_xinxingcun_w', kind: 'crossover', stationId: 'xinxingcun', side: 'west', order: 0, crossoverType: 'down-up', status: '运营中', note: '新兴村站前单渡线' },
    { id: 'ct_xinxingcun', kind: 'center-track', stationId: 'xinxingcun', side: 'east', order: 0, trackLayout: 'double-stub', hasScissors: true, length: 68, status: '运营中', note: '新兴村站后中央双股出入段线接民航大学车辆段' },
  ],
  depots: [
    {
      id: 'd_xiaojie',
      name: '小街停车场',
      status: '运营中',
      note: '双股出入段线由小街站西侧双停车线末端引出',
      anchor: {
        type: 'facility-end',
        facilityId: 'ct_xiaojie',
        ySide: 'down',
        bendLength: 32,
        yDistance: 76,
      },
    },
    {
      id: 'd_minhangdaxue',
      name: '民航大学车辆段',
      status: '运营中',
      note: '新兴村站后由正线之间引出双线，先经交叉渡线，再向图面下侧进入车辆段。',
      anchor: {
        type: 'facility-end',
        facilityId: 'ct_xinxingcun',
        ySide: 'down',
        bendLength: 32,
        yDistance: 78,
      },
    },
  ],
  customTracks: [
    {
      id: 'ct_xinxingcun_stub_up',
      status: '运营中',
      hasBridgeGap: false,
      note: '新兴村站东端上行正线衔接出入段线咽喉及尽头短轨',
      points: [
        { stationId: 'xinxingcun', dx: 0, trackSlot: -1 },
        { stationId: 'xinxingcun', dx: 36, trackSlot: -1 },
      ],
    },
    {
      id: 'ct_xinxingcun_stub_down',
      status: '运营中',
      hasBridgeGap: false,
      note: '新兴村站东端下行正线衔接出入段线咽喉及尽头短轨',
      points: [
        { stationId: 'xinxingcun', dx: 0, trackSlot: 1 },
        { stationId: 'xinxingcun', dx: 36, trackSlot: 1 },
      ],
    },
  ],
};

export const tianjinLine4: SeedLine = {
  cityCode: 'tianjin',
  code: 'line4',
  name: '4号线',
  lineColor: '#006633',
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(tianjinLine4Data),
  milestones: [
    {
      eventDate: '2026-11-22',
      title: '河北大街站主体结构完工，东北角站地连墙完工转入基底加固',
      targetType: 'station',
      targetId: 'dongbeijiao',
      sourceUrl: 'https://tieba.baidu.com/p/6575491119',
    },
    {
      eventDate: '2026-09-20',
      title: '南段调整工程东北角站首幅地下连续墙启动施工',
      targetType: 'station',
      targetId: 'dongbeijiao',
      sourceUrl: 'https://www.chnrailway.com/index/shows?catid=10&id=33476',
    },
    {
      eventDate: '2025-07-08',
      title: '北段小街至西站正式开通初期运营',
      targetType: 'station',
      targetId: 'xiaojie',
      sourceUrl: 'http://www.sasac.gov.cn/n2588025/n2588124/c33941984/content.html',
    },
    {
      eventDate: '2021-12-28',
      title: '南段东南角至新兴村开通初期运营',
      targetType: 'station',
      targetId: 'dongnanjiao',
      sourceUrl: 'https://www.tjyun.com/system/2021/12/28/052191287.shtml',
    },
  ],
};
