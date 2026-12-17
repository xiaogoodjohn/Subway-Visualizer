import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// 北京公交有轨电车西郊线（北京公交有轨电车有限公司运营）：香山—巴沟，6 座车站，全线双线。
// 站序按官网 lineStations 接口（香山 → 巴沟）；官方上行开往巴沟（进城/下山为上），下行开往香山。
// 面对画布左→右站序，右侧行车，上行正线位于图下股，upRail = 'bottom'。
// MTR2.8.0 逐站核对（tmp/lxj_*.png、tmp/MTR2.svg XJ线图层）：
// - 香山：地面单侧式站台（设于图下股/上行侧）；站西双股尽头尾轨（两股均设车挡），站东交叉渡线（剪刀）；
// - 国家植物园：地面侧式站台（两座侧台错位布置）；站西单渡线（/，图下股西端接图上股东端）；
// - 万安：地面侧式站台（两座侧台错位布置）；站西单渡线（\，图上股西端接图下股东端）；
// - 茶棚、颐和园西门：地面侧式站台，无配线；
// - 巴沟：地面单侧式站台（设于图下股/上行侧），与10号线出站换乘、无轨道联络；站东剪刀渡线，
//   正线双股顺接巴沟车辆段，无独立车挡尾轨。
const data: LineDataInput = {
  topology: 'linear',
  directions: {
    up: 'bagou',
    down: 'xiangshan',
    upRail: 'bottom',
  },
  stations: [
    {
      id: 'xiangshan',
      name: '香山',
      status: '运营中',
      platformType: 'single',
      transferLines: [],
      note: '2017-12-30 开通；地面单侧式站台（图下股/上行侧）；西端终点，站西双股尽头尾轨（两股均设车挡），站东剪刀渡线',
    },
    {
      id: 'guojiazhiwuyuan',
      name: '国家植物园',
      status: '运营中',
      platformType: 'side',
      transferLines: [],
      note: '2017-12-30 开通；地面侧式站台（两座侧台错位布置）；站西单渡线（/）',
    },
    {
      id: 'wanan',
      name: '万安',
      status: '运营中',
      platformType: 'side',
      transferLines: [],
      note: '2017-12-30 开通；地面侧式站台（两座侧台错位布置）；站西单渡线（\\）',
    },
    {
      id: 'chapeng',
      name: '茶棚',
      status: '运营中',
      platformType: 'side',
      transferLines: [],
      note: '2017-12-30 开通；地面侧式站台（两座侧台错位布置）；无配线',
    },
    {
      id: 'yiheyuanximen',
      name: '颐和园西门',
      status: '运营中',
      platformType: 'side',
      transferLines: [],
      note: '2017-12-30 开通；地面侧式站台（两座侧台错位布置）；无配线',
    },
    {
      id: 'bagou',
      name: '巴沟',
      status: '运营中',
      platformType: 'single',
      transferLines: ['10号线'],
      note: '2017-12-30 开通；地面单侧式站台（图下股/上行侧）；与10号线出站换乘、无轨道联络；站东剪刀渡线，双股顺接巴沟车辆段（无车挡尾轨）',
    },
  ],
  segments: [
    ...buildDoubleSegments([
      ['xiangshan', 'guojiazhiwuyuan', '运营中', 100],
      ['guojiazhiwuyuan', 'wanan', '运营中', 100],
      ['wanan', 'chapeng', '运营中', 100],
      ['chapeng', 'yiheyuanximen', '运营中', 100],
      ['yiheyuanximen', 'bagou', '运营中', 100],
    ]),
  ],
  facilities: [
    {
      id: 'fac_c_xiangshan_e',
      kind: 'crossover',
      stationId: 'xiangshan',
      side: 'east',
      order: 0,
      crossoverType: 'scissors',
      note: '香山站东交叉渡线（站台东侧、接国家植物园方向；MTR2.8.0 黑色 X 渡线）',
    },
    {
      id: 'fac_tail_xiangshan_w',
      kind: 'tail-track',
      stationId: 'xiangshan',
      side: 'west',
      order: 0,
      trackCount: 2,
      length: 56,
      hasBufferStop: true,
      note: '香山站西双股尽头尾轨，图上/图下两股均设车挡（MTR2.8.0 两股端头车挡）',
    },
    {
      id: 'fac_c_guojiazhiwuyuan_w',
      kind: 'crossover',
      stationId: 'guojiazhiwuyuan',
      side: 'west',
      order: 0,
      crossoverType: 'down-up',
      note: '国家植物园站西单渡线（/，图下股西端接图上股东端；MTR2.8.0 实测）',
    },
    {
      id: 'fac_c_wanan_w',
      kind: 'crossover',
      stationId: 'wanan',
      side: 'west',
      order: 0,
      crossoverType: 'up-down',
      note: '万安站西单渡线（\\，图上股西端接图下股东端；MTR2.8.0 实测）',
    },
    {
      id: 'fac_c_bagou_e',
      kind: 'crossover',
      stationId: 'bagou',
      side: 'east',
      order: 0,
      crossoverType: 'scissors',
      note: '巴沟站东交叉渡线（站台东侧、巴沟车辆段出入段线咽喉；MTR2.8.0 黑色 X 渡线）',
    },
  ],
  depots: [
    {
      id: 'd_bagou',
      name: '巴沟车辆段',
      status: '运营中',
      note: '巴沟站东侧剪刀渡线后双股顺接车辆段（无车挡尾轨）；与10号线无轨道联络，仅巴沟站出站换乘',
      anchor: {
        type: 'station',
        stationId: 'bagou',
        side: 'east',
        leadType: 'double',
        ySide: 'up',
        customLeadTrackIds: ['ct_bagou_depot_up', 'ct_bagou_depot_down'],
      },
    },
  ],
  customTracks: [
    {
      id: 'ct_bagou_depot_up',
      status: '运营中',
      note: '巴沟车辆段图上股出入段线：自巴沟站东图上股（下行）经站东剪刀外侧无缝 45° 弯入图上侧车场',
      points: [
        { stationId: 'bagou', dx: 0, trackSlot: -1 },
        { stationId: 'bagou', dx: 60, trackSlot: -1 },
        { stationId: 'bagou', dx: 125, trackSlot: -7.5 },
      ],
    },
    {
      id: 'ct_bagou_depot_down',
      status: '运营中',
      note: '巴沟车辆段图下股出入段线：自巴沟站东图下股（上行）经站东剪刀外侧无缝 45° 弯入图上侧车场',
      points: [
        { stationId: 'bagou', dx: 0, trackSlot: 1 },
        { stationId: 'bagou', dx: 60, trackSlot: 1 },
        { stationId: 'bagou', dx: 145, trackSlot: -7.5 },
      ],
    },
  ],
};

export const beijingLineXijiao: SeedLine = {
  cityCode: 'beijing',
  code: 'lineXijiao',
  name: '西郊线',
  lineColor: '#E20621',
  logoUrl: null,
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(data),
  milestones: [
    {
      eventDate: '2009-06-01',
      title: '西郊线工程开工',
      description: '据《北京日报》2010-06-03 报道，西郊线工程已于 2009 年 6 月开工（原规划为地铁制式，计划 2011 年底建成通车）。',
      targetType: 'line',
      sourceUrl: 'https://www.chinametro.net/index.php?m=mobilenewscon&id=539&aid=12922',
    },
    {
      eventDate: '2017-10-20',
      title: '西郊线进入全面试运行',
      description: '新华社 2017-10-20 报道：西郊线进入全面试运行阶段，已到位 13 列车，每日 7—17 时在巴沟至万安段（约 6.1 公里）组织 4 列车上线运行。',
      targetType: 'line',
      sourceUrl: 'https://www.jiemian.com/article/1701834.html',
    },
    {
      eventDate: '2017-12-30',
      title: '西郊线开通试运营',
      description: '现代有轨电车西郊线巴沟至香山段开通试运营，设巴沟、颐和园西门、茶棚、万安、国家植物园、香山 6 座车站。',
      targetType: 'line',
      sourceUrl: 'http://jtw.beijing.gov.cn/xxgk/tpxw/201801/t20180108_342268.html',
    },
  ],
};
