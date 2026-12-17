import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// 石门营车辆段双线出入段线：石厂站西两股正线顺接引线（无独立车挡），向西弯入图下侧车场。
// 参照 5 号线两端正线顺接车场范式；引线末端同槽位接到车场框上边（ySide: 'down'）。
function shimenyingLeads() {
  return ([-1, 1] as const).map((slot) => ({
    id: `shichang_depot_${slot < 0 ? 'top' : 'bottom'}`,
    status: '运营中',
    points: [
      { stationId: 'shichang', dx: -108, trackSlot: slot },
      { stationId: 'shichang', dx: slot < 0 ? -175 : -155, trackSlot: 5.7 },
    ],
  }));
}

// 北京地铁 S1线（北京地铁运营，中低速磁浮）：石厂—苹果园，全长约 10.2 公里，8 座车站均高架侧式站台。
// 站序按官网 lineStations（石厂 → 苹果园）；上行开往苹果园（进城），下行开往石厂。
// 方向证据：gzhphb S1线页「上行路线是由石厂开往苹果园方向」+ B站上行 POV（○，见 BEIJING-DIRECTION-AUDIT.md）。
// 右侧行车，面对画布左→右站序，上行（往苹果园）居图下股，upRail = 'bottom'。
// 配线对照 .cankao/MTR2.8.0.pdf（S1 色 #B0561F）与 tmp/MTR2.svg layer54/55：
//   石厂站东/站西各一单渡线，站西正线双股顺接石门营车辆段（无车挡）；桥户营站西单渡线；
//   金安桥站东单渡线（站西黑色剪刀属 6 号线西延）；苹果园站东/站西各一单渡线 + 站东双股尽头尾轨车挡。
//   小园、栗园庄、上岸、四道桥无配线。金安桥/苹果园与 6/11/1 号线均立交或客运换乘，无轨道联络。
const data: LineDataInput = {
  topology: 'linear',
  directions: {
    up: 'pingguoyuan',
    down: 'shichang',
    upRail: 'bottom',
  },
  stations: [
    {
      id: 'shichang',
      name: '石厂',
      status: '运营中',
      platformType: 'side',
      transferLines: [],
      note: '2017-12-30 开通；高架侧式站台；西端终点，规划曾名石门营站；站东/站西各一单渡线，站西两股正线顺接石门营车辆段（无独立车挡）',
    },
    {
      id: 'xiaoyuan',
      name: '小园',
      status: '运营中',
      platformType: 'side',
      transferLines: [],
      note: '2017-12-30 开通；高架侧式站台；无配线',
    },
    {
      id: 'liyuanzhuang',
      name: '栗园庄',
      status: '运营中',
      platformType: 'side',
      transferLines: [],
      note: '2017-12-30 开通；高架侧式站台；工程名矿务局；无配线',
    },
    {
      id: 'shangan',
      name: '上岸',
      status: '运营中',
      platformType: 'side',
      transferLines: [],
      note: '2017-12-30 开通；高架侧式站台；工程名上岸村；无配线',
    },
    {
      id: 'qiaohuying',
      name: '桥户营',
      status: '运营中',
      platformType: 'side',
      transferLines: [],
      note: '2017-12-30 开通；高架侧式站台；工程名石龙路；站西单渡线',
    },
    {
      id: 'sidaoqiao',
      name: '四道桥',
      status: '运营中',
      platformType: 'side',
      transferLines: [],
      note: '2017-12-30 开通；高架侧式站台；无配线',
    },
    {
      id: 'jinanqiao',
      name: '金安桥',
      status: '运营中',
      platformType: 'side',
      transferLines: ['6号线', '11号线'],
      note: '2017-12-30 开通；高架侧式站台；站东单渡线；曾为 2017–2021 一期终点；2018-12-30 起换乘 6号线、2021-12-31 起换乘 11号线；站西剪刀属 6号线西延，与 S1 无轨道联络',
    },
    {
      id: 'pingguoyuan',
      name: '苹果园',
      status: '运营中',
      platformType: 'side',
      transferLines: ['1号线', '6号线'],
      note: '2021-12-31 开通；高架侧式站台；站东/站西各一单渡线，站东双股尽头尾轨设车挡；2021-12-31 起换乘 6号线，1号线站层 2020-04-18 封站改造、2026-05-16 复运后实现 1号线换乘',
    },
  ],
  segments: [
    ...buildDoubleSegments([
      ['shichang', 'xiaoyuan', '运营中', 100],
      ['xiaoyuan', 'liyuanzhuang', '运营中', 100],
      ['liyuanzhuang', 'shangan', '运营中', 100],
      ['shangan', 'qiaohuying', '运营中', 100],
      ['qiaohuying', 'sidaoqiao', '运营中', 100],
      ['sidaoqiao', 'jinanqiao', '运营中', 100],
      ['jinanqiao', 'pingguoyuan', '运营中', 100],
    ]),
  ],
  facilities: [
    // 石厂站东单渡线（展开 \，接小园侧咽喉）
    {
      id: 'fac_c_shichang_e',
      kind: 'crossover',
      stationId: 'shichang',
      side: 'east',
      order: 0,
      crossoverType: 'up-down',
      note: '石厂站东单渡线（MTR 黑色 S 形接两股正线）',
    },
    // 石厂站西单渡线（展开 /，站西咽喉，外方顺接车辆段）
    {
      id: 'fac_c_shichang_w',
      kind: 'crossover',
      stationId: 'shichang',
      side: 'west',
      order: 0,
      crossoverType: 'down-up',
      note: '石厂站西单渡线（站后折返）',
    },
    {
      id: 'fac_tail_shichang_w',
      kind: 'tail-track',
      stationId: 'shichang',
      side: 'west',
      order: 1,
      trackCount: 2,
      length: 72,
      extendPastFacilities: false,
      hasBufferStop: false,
      note: '石厂站西两股正线延长，外端顺接石门营车辆段引线，无独立车挡',
    },
    // 桥户营站西单渡线（展开 \）
    {
      id: 'c_qiaohuying_w',
      kind: 'crossover',
      stationId: 'qiaohuying',
      side: 'west',
      order: 0,
      crossoverType: 'up-down',
      note: '桥户营站西单渡线',
    },
    // 金安桥站东单渡线（展开 /；站西剪刀属 6号线）
    {
      id: 'c_jinanqiao_e',
      kind: 'crossover',
      stationId: 'jinanqiao',
      side: 'east',
      order: 0,
      crossoverType: 'down-up',
      note: '金安桥站东单渡线（一期终点折返用）',
    },
    // 苹果园站西单渡线（展开 \，金安桥侧咽喉）
    {
      id: 'fac_c_pingguoyuan_s1_w',
      kind: 'crossover',
      stationId: 'pingguoyuan',
      side: 'west',
      order: 0,
      crossoverType: 'up-down',
      note: '苹果园站西单渡线',
    },
    // 苹果园站东单渡线（展开 /，站东咽喉）
    {
      id: 'fac_c_pingguoyuan_s1_e',
      kind: 'crossover',
      stationId: 'pingguoyuan',
      side: 'east',
      order: 0,
      crossoverType: 'down-up',
      note: '苹果园站东单渡线',
    },
    {
      id: 'fac_tail_pingguoyuan_s1_e',
      kind: 'tail-track',
      stationId: 'pingguoyuan',
      side: 'east',
      order: 1,
      trackCount: 2,
      length: 68,
      hasBufferStop: true,
      note: '苹果园站东双股尽头尾轨，远端设车挡',
    },
  ],
  depots: [
    {
      id: 'd_shimenying',
      name: '石门营车辆段',
      status: '运营中',
      note: '石厂站西两股正线顺接双线出入段线，向西弯入段（MTR 图面车场位于线路左下侧）；无立交断口',
      anchor: {
        type: 'station',
        stationId: 'shichang',
        side: 'west',
        leadType: 'double',
        customLeadTrackIds: ['shichang_depot_top', 'shichang_depot_bottom'],
        ySide: 'down',
        leadLength: 56,
        yDistance: 90,
      },
    },
  ],
  customTracks: [
    ...shimenyingLeads(),
  ],
};

export const beijingLineS1: SeedLine = {
  cityCode: 'beijing',
  code: 'lineS1',
  name: 'S1线',
  lineColor: '#A45A2A',
  logoUrl: null,
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(data),
  milestones: [
    {
      eventDate: '2011-06-12',
      title: 'S1线西段01标工程动工',
      description: '国内首条中低速磁浮交通 S1线西段01标（石门营经小园至矿务局）在门头沟永定镇举行动工仪式。',
      targetType: 'line',
      sourceUrl: 'https://www.crecg.com/crsg/crsg105/crsg178/34312/index.html',
    },
    {
      eventDate: '2017-09-20',
      title: 'S1线开始空载试运行',
      description: '北京首条磁浮 S1线按正常运营模式开始空载试运行。',
      targetType: 'line',
      sourceUrl: 'https://www.crecg.com/crsg/crsg105/crsg181/71471/index.html',
    },
    {
      eventDate: '2017-12-30',
      title: 'S1线石厂至金安桥段开通试运营',
      description: '磁浮 S1线石厂站至金安桥站区段（7 座车站）开通试运营，独立运行不与既有线网换乘。',
      targetType: 'line',
      sourceUrl: 'https://jtw.beijing.gov.cn/xxgk/xwfbh/201912/t20191209_1007565.html',
    },
    {
      eventDate: '2021-12-31',
      title: 'S1线剩余段苹果园站开通',
      description: 'S1线剩余段（金安桥—苹果园）开通，全线贯通；苹果园站当日换乘 6号线，1号线站层暂缓。',
      targetType: 'station',
      targetId: 'pingguoyuan',
      sourceUrl: 'https://m.bjnews.com.cn/detail/164090491714141.html',
    },
    {
      eventDate: '2026-05-16',
      title: '苹果园站1号线站层恢复运营',
      description: '1号线苹果园站复运，苹果园站实现 1号线、6号线、S1线三线换乘（1号线站层 2020-04-18 起封站改造）。',
      targetType: 'station',
      targetId: 'pingguoyuan',
      sourceUrl: 'https://m.bjnews.com.cn/detail/1778909112129527.html',
    },
  ],
};
