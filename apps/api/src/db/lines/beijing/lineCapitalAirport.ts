import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// 北京地铁 首都机场线（北京京城地铁有限公司运营）：北新桥—2号航站楼，6 座车站（含在建加站望京南）。
// 站序按官网 lineStations 接口；MTR2.8.0 图面逐段标注「上行←/下行→」：上行开往北新桥（进城为上），下行开往 2号航站楼。
// 面对画布左→右站序，上行正线位于图上股，upRail = 'top'（15196、1426、1700 及 T2/T3 端箭头均与之一致）。
// MTR2.8.0 配线核对（tmp/l_cap_full_corridor.png、tmp/l_cap_airport_full.png、tmp/l_cap_junction_detail.png 及 tmp/MTR2.svg）：
// - 北新桥：地下两座侧式站台，站西单渡线(/)+双股尽头尾轨车挡、站东单渡线(/)；
// - 东直门：地下两座侧式站台、站东单渡线(/)后正线折向东北；
// - 三元桥：地下岛式站台，无自有配线；
// - 望京南加站（在建，换乘14号线）东侧（越过14号线交叉后）设区间中央单股联络股道，两端各两副道岔分接上/下股（双向过轨）；
// - 机场三角线接轨区（三元桥—3号航站楼之间）：
//   1) 西支线接轨点（15196 三元桥—支线接轨点 末端）：自图上股（上行）分出单股弧线折向图上侧（yLevel = -1）接入 T2 支线左线（5542）；
//   2) 1426 支线接轨点—支线接轨点（双线水平基边）中段设天竺车辆段双引线：上引线自图上股引出折入车场，下引线自图下股引出并以
//      断口立体跨过图上股正线（无道岔，hasBridgeGap）平行折入图上侧车场；
//   3) 东支线接轨点（1426 末端 / 1700 支线接轨点—T3站 起点）：自图上股（上行）分出单股弧线折向图上侧接入 T2 支线右线（5543），
//      与 5542 共同构成三角形环路接轨，5542/5543 并行至 2号航站楼西侧汇为单股通过单侧式站台至单股尽头车挡；
// - 3号航站楼：两股正线夹岛式(2号站台)+外侧侧式(1号站台)共两站台两股（schema 无一岛一侧型故按 side 表达），
//   站西近站单渡线(/)+远站单渡线(\)连续两副，站东双股尽头尾轨车挡。
const data: LineDataInput = {
  topology: 'branch',
  directions: {
    up: 'beixinqiao',
    down: '2haozhanlou',
    upRail: 'top',
  },
  stations: [
    {
      id: 'beixinqiao',
      name: '北新桥',
      status: '运营中',
      platformType: 'side',
      transferLines: ['5号线'],
      note: '2021-12-31 开通；地下两座侧式站台夹两股正线；站西单渡线+双股尽头尾轨车挡，站东单渡线；换乘5号线',
    },
    {
      id: 'dongzhimen',
      name: '东直门',
      status: '运营中',
      platformType: 'side',
      transferLines: ['2号线', '13号线'],
      note: '2008-07-19 开通；地下两座侧式站台；站东单渡线，其后正线折向东北；与2号线、13号线出站换乘',
    },
    {
      id: 'sanyuanqiao',
      name: '三元桥',
      status: '运营中',
      platformType: 'island',
      transferLines: ['10号线', '12号线'],
      note: '2008-07-19 开通；地下岛式站台；无自有配线；换乘10号线、12号线',
    },
    {
      id: 'wangjingnan',
      name: '望京南',
      status: '土方&主体施工',
      platformType: 'side',
      transferLines: ['14号线'],
      note: '加站工程在建：高架三层侧式站台，经新建跨京密路天桥换乘14号线望京南站；2025-07 主体取得施工许可、2026-04 主体完成约15%，官方口径 2027-12 建成（计划日期不作开通承诺）；MTR2.8.0 未绘入加站预留；加站址东侧（越过14号线交叉后）区间设中央单股联络股道、两端各两副道岔双向过轨',
    },
    {
      id: '3haozhanlou',
      name: '3号航站楼',
      status: '运营中',
      platformType: 'side',
      transferLines: [],
      note: '2008-07-19 开通；MTR2.8.0 为两股正线夹岛式(2号站台)+外侧侧式(1号站台)共两站台两股，schema 无一岛一侧型故按 side 表达；站西近站单渡线(/)+远站单渡线(\\)连续两副；站外方双股尽头尾轨车挡；经西侧 1700/1426/15196 支线接轨三角区分别往天竺车辆段、2号航站楼与三元桥方向',
    },
    {
      id: '2haozhanlou',
      name: '2号航站楼',
      status: '运营中',
      platformType: 'single',
      transferLines: [],
      yLevel: -1,
      branchId: 'airport',
      note: '2008-07-19 开通；机场三角环路北端单线单站台端站：西支线接轨点（15196末）与东支线接轨点（1426末/1700起）各引出一股单线弧线形成 T2 支线左线(5542)/右线(5543)，至站前汇为单股通过单侧式站台，站外单股尽头尾轨车挡',
    },
  ],
  segments: [
    ...buildDoubleSegments([
      ['beixinqiao', 'dongzhimen', '运营中', 100],
      ['dongzhimen', 'sanyuanqiao', '运营中', 100],
      ['sanyuanqiao', 'wangjingnan', '运营中', 100],
    ]),
    {
      id: 'seg_wangjingnan_3haozhanlou_up',
      source: 'wangjingnan',
      target: '3haozhanlou',
      direction: 'up',
      trackType: 'double',
      status: '运营中',
      progress: 100,
      waypoints: [{ stationId: 'wangjingnan', dx: 268, trackSlot: -1 }],
      note: '三元桥/望京南—15196西接轨点—1426三角基边—1700东接轨点—3号航站楼（上行正线）',
    },
    {
      id: 'seg_wangjingnan_3haozhanlou_down',
      source: 'wangjingnan',
      target: '3haozhanlou',
      direction: 'down',
      trackType: 'double',
      status: '运营中',
      progress: 100,
      waypoints: [{ stationId: 'wangjingnan', dx: 268, trackSlot: 1 }],
      note: '三元桥/望京南—15196西接轨点—1426三角基边—1700东接轨点—3号航站楼（下行正线）',
    },
    {
      id: 'seg_wangjingnan_2haozhanlou',
      source: 'wangjingnan',
      target: '2haozhanlou',
      direction: 'up&down',
      trackType: 'single',
      status: '运营中',
      progress: 100,
      waypoints: [
        { stationId: 'wangjingnan', dx: 0, trackSlot: -1 },
        { stationId: 'wangjingnan', dx: 68, trackSlot: -1 },
        { stationId: 'wangjingnan', dx: 198, trackSlot: -14 },
        { stationId: '2haozhanlou', dx: -120, trackSlot: 0 },
      ],
      note: '自 15196 西支线接轨点图上股分岔接入 T2 支线左线（5542）至 2号航站楼单股站台',
    },
  ],
  facilities: [
    {
      id: 'fac_c_beixinqiao_w',
      kind: 'crossover',
      stationId: 'beixinqiao',
      side: 'west',
      order: 0,
      crossoverType: 'down-up',
      note: '北新桥站西单渡线：图下股西端接图上股东端（MTR2.8.0 实测）',
    },
    {
      id: 'fac_tail_beixinqiao_w',
      kind: 'tail-track',
      stationId: 'beixinqiao',
      side: 'west',
      order: 1,
      trackCount: 2,
      length: 56,
      hasBufferStop: true,
      note: '北新桥站西双股尽头尾轨，两股尽头各设车挡',
    },
    {
      id: 'fac_c_beixinqiao_e',
      kind: 'crossover',
      stationId: 'beixinqiao',
      side: 'east',
      order: 0,
      crossoverType: 'down-up',
      note: '北新桥站东单渡线：图下股西端接图上股东端（MTR2.8.0 实测）',
    },
    {
      id: 'fac_c_dongzhimen_e',
      kind: 'crossover',
      stationId: 'dongzhimen',
      side: 'east',
      order: 0,
      crossoverType: 'down-up',
      note: '东直门站东单渡线：图下股西端接图上股东端，其后正线折向东北（MTR2.8.0 实测）',
    },
    {
      id: 'fac_c_3haozhanlou_w',
      kind: 'crossover',
      stationId: '3haozhanlou',
      side: 'west',
      order: 0,
      crossoverType: 'down-up',
      note: '3号航站楼站西(接轨点侧)近站单渡线：图上股站台端接图下股外端（MTR2.8.0 实测）',
    },
    {
      id: 'fac_c_3haozhanlou_w2',
      kind: 'crossover',
      stationId: '3haozhanlou',
      side: 'west',
      order: 1,
      crossoverType: 'up-down',
      note: '3号航站楼站西远站单渡线：图下股近站端折回接图上股外端，与近站渡线首尾相接（MTR2.8.0 实测）',
    },
    {
      id: 'fac_tail_3haozhanlou_e',
      kind: 'tail-track',
      stationId: '3haozhanlou',
      side: 'east',
      order: 0,
      trackCount: 2,
      length: 68,
      hasBufferStop: true,
      note: '3号航站楼站台外方双股尽头尾轨，两股尽头各设车挡（MTR2.8.0 北侧两车挡）',
    },
    {
      id: 'fac_tail_2haozhanlou_e',
      kind: 'tail-track',
      stationId: '2haozhanlou',
      side: 'east',
      order: 0,
      trackCount: 1,
      length: 56,
      hasBufferStop: true,
      note: '2号航站楼单股尽头尾轨，尽头设单车挡',
    },
  ],
  depots: [
    {
      id: 'd_tianzhu',
      name: '天竺车辆段',
      status: '运营中',
      note: 'MTR 注「天竺车辆段」：位于 1426 西/东两支线接轨点之间，自两股正线各接一岔引出双引线折入图上侧车场；下侧引线立体跨越图上股正线、无道岔接轨',
      anchor: {
        type: 'station',
        stationId: 'wangjingnan',
        side: 'east',
        leadType: 'double',
        ySide: 'up',
        yDistance: 90,
        customLeadTrackIds: ['ct_tianzhu_lead_top', 'ct_tianzhu_lead_bottom'],
      },
    },
  ],
  customTracks: [
    {
      id: 'ct_wjn_mid_center',
      status: '运营中',
      note: '望京南加站址东侧（越过14号线交叉后）区间中央单股联络股道，两端各两副道岔分接两正线，构成双向过轨',
      points: [
        { stationId: 'wangjingnan', dx: 34, trackSlot: 0 },
        { stationId: 'wangjingnan', dx: 54, trackSlot: 0 },
      ],
    },
    {
      id: 'ct_wjn_mid_sw_down',
      status: '运营中',
      note: '中央联络股道西南端自图下股(东侧)接轨的道岔分支',
      points: [
        { stationId: 'wangjingnan', dx: 30, trackSlot: 1 },
        { stationId: 'wangjingnan', dx: 34, trackSlot: 0 },
      ],
    },
    {
      id: 'ct_wjn_mid_sw_up',
      status: '运营中',
      note: '中央联络股道西南端自图上股(西侧)接轨的道岔分支',
      points: [
        { stationId: 'wangjingnan', dx: 38, trackSlot: -1 },
        { stationId: 'wangjingnan', dx: 34, trackSlot: 0 },
      ],
    },
    {
      id: 'ct_wjn_mid_ne_up',
      status: '运营中',
      note: '中央联络股道东北端自图上股(西侧)接轨的道岔分支',
      points: [
        { stationId: 'wangjingnan', dx: 58, trackSlot: -1 },
        { stationId: 'wangjingnan', dx: 54, trackSlot: 0 },
      ],
    },
    {
      id: 'ct_wjn_mid_ne_down',
      status: '运营中',
      note: '中央联络股道东北端自图下股(东侧)接轨的道岔分支',
      points: [
        { stationId: 'wangjingnan', dx: 50, trackSlot: 1 },
        { stationId: 'wangjingnan', dx: 54, trackSlot: 0 },
      ],
    },
    {
      id: 'ct_tianzhu_lead_top',
      status: '运营中',
      note: '天竺车辆段上侧出入段线：位于西/东支线接轨点之间，自图上股(上行)正线接岔后直接上折入图上侧车场，不跨越正线',
      points: [
        { stationId: 'wangjingnan', dx: 130, trackSlot: -1 },
        { stationId: 'wangjingnan', dx: 140, trackSlot: -2 },
        { stationId: 'wangjingnan', dx: 172, trackSlot: -2 },
        { stationId: 'wangjingnan', dx: 184, trackSlot: -3.2 },
      ],
    },
    {
      id: 'ct_tianzhu_lead_bottom',
      status: '运营中',
      hasBridgeGap: true,
      note: '天竺车辆段下侧出入段线：位于西/东支线接轨点之间，自图下股(下行)正线接岔后上弯，立体跨过图上股正线（无道岔）再平行折入图上侧车场',
      points: [
        { stationId: 'wangjingnan', dx: 136, trackSlot: 1 },
        { stationId: 'wangjingnan', dx: 148, trackSlot: -1.3 },
        { stationId: 'wangjingnan', dx: 176, trackSlot: -1.3 },
        { stationId: 'wangjingnan', dx: 188, trackSlot: -3.2 },
      ],
    },
    {
      id: 'ct_t3_t2_east_leg',
      status: '运营中',
      note: '东支线接轨点（1426 末端 / 1700 起点）—T2 支线右线（5543）单股联络弧线，至 2号航站楼站前道岔汇入单股正线',
      points: [
        { stationId: 'wangjingnan', dx: 268, trackSlot: -1 },
        { stationId: '2haozhanlou', dx: -66, trackSlot: 1 },
        { stationId: '2haozhanlou', dx: -32, trackSlot: 1 },
        { stationId: '2haozhanlou', dx: -24, trackSlot: 0 },
      ],
    },
  ],
};

export const beijingLineCapitalAirport: SeedLine = {
  cityCode: 'beijing',
  code: 'lineCapitalAirport',
  name: '首都机场线',
  lineColor: '#A192B2',
  logoUrl: null,
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(data),
  milestones: [
    {
      eventDate: '2005-06-14',
      title: '首都机场线东直门站打桩开工',
      description: '2005 年 6 月 14 日东直门站打下全线首桩，同年 9 月 1 日全线开工。',
      targetType: 'line',
      sourceUrl: 'https://news.sina.cn/sa/2005-06-15/detail-ikkntiam3796950.d.html?vt=4',
    },
    {
      eventDate: '2008-07-19',
      title: '首都机场线开通试运营',
      description: '东直门至2号航站楼段开通试运营。',
      targetType: 'line',
      sourceUrl: 'https://epaper.gmw.cn/gmrb/html/2011-01/04/nw.D110000gmrb_20110104_1-05.htm',
    },
    {
      eventDate: '2021-12-31',
      title: '首都机场线北新桥站开通',
      description: '首都机场线西延北新桥站开通，与5号线换乘。',
      targetType: 'station',
      targetId: 'beixinqiao',
      sourceUrl: 'https://www.beijing.gov.cn/renwen/lsfm/202201/t20220107_2585509.html',
    },
    {
      eventDate: '2024-11-14',
      title: '望京南加站工程环评报告表公示',
      description: '首都机场线增设望京南站环评公示：高架三层侧式站，经新建跨京密路天桥换乘14号线望京南站。',
      targetType: 'station',
      targetId: 'wangjingnan',
      sourceUrl: 'https://zdzqgw.beijing.gov.cn/zqfw/bjsdgjjc/bjsdgjjcdt/202411/t20241119_3945372.html',
    },
    {
      eventDate: '2026-04-08',
      title: '望京南加站主体结构施工推进',
      description: '2026 年 4 月报道望京南站主体结构完成约 15%，加站工程按计划推进，官方口径 2027 年 12 月建成。',
      targetType: 'station',
      targetId: 'wangjingnan',
      sourceUrl: 'https://m.bjnews.com.cn/detail/1775748140129974.html',
    },
  ],
};
