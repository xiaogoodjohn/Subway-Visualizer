import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// 北京地铁 19号线（北京市轨道交通运营管理有限公司 BJMOA）：牡丹园—新宫，10 座车站，右侧行车。
// 站序按官网 lineStations（北→南：牡丹园→新宫）；官方上行开往牡丹园（up: 'mudanyuan'），
// 下行开往新宫（down: 'xingong'），见 BEIJING-DIRECTION-AUDIT（◎ BJMOA 官网上行表，新宫 05:30 始发）。
// 面对画布左→右站序，北行（上行）居图上股，故 upRail = 'top'。
// 配线逐站对照 .cankao/MTR2.8.0.pdf 有色正线（PDF 色 0.839/0.671/0.757）与接触黑色股道核定（裁片见 tmp/l19_*.png）：
// 牡丹园站北中央单股存车线（近端经右轨道岔及左轨交叉连接、延至与双股尽头尾轨车挡近齐平位置并接左轨单渡线）+ 双股尽头尾轨（车挡）；
// 平安里站北单渡线；太平桥站北中央单股存车线（远端车挡前回接图下股）；草桥站南单渡线；
// 新宫站地下双岛四线（外侧4/3道站东设车挡并经道岔汇入正线、站西直弯入新宫车辆段；站西正线另有第3股带西向安全线车挡引线跨上股入段；站东内侧2/1道交叉渡线 + 双股尽头尾轨车挡）。
// 太平桥—复兴门（1/2）、牛街—广安门内（7）为虚拟出站换乘，无物理联络；积水潭/景风门邻线黑色配线属 2/14 号线，排除。
const data: LineDataInput = {
  topology: 'linear',
  directions: { up: 'mudanyuan', down: 'xingong', upRail: 'top' },
  stations: [
    {
      id: 'mudanyuan',
      name: '牡丹园',
      status: '运营中',
      platformType: 'island',
      transferLines: ['10号线'],
      note: '2021-12-31 开通；地下岛式站台；北端终点；换乘 10号线；站北中央存车线及双股尽头尾轨',
    },
    {
      id: 'beitaipingzhuang',
      name: '北太平庄',
      status: '运营中',
      platformType: 'island',
      transferLines: ['12号线'],
      note: '2022-07-30 开通；地下岛式站台；2024-12-15 起换乘 12号线；预留 12号线联络线（未建，不画）',
    },
    {
      id: 'jishuitan',
      name: '积水潭',
      status: '运营中',
      platformType: 'island',
      transferLines: ['2号线'],
      note: '2021-12-31 开通；地下岛式站台；换乘 2号线（通道换乘）；西侧太平湖车辆段引线属 2号线',
    },
    {
      id: 'pinganli',
      name: '平安里',
      status: '运营中',
      platformType: 'island',
      transferLines: ['4号线', '6号线'],
      note: '2022-07-30 开通；地下岛式站台；换乘 4号线、6号线；站北单渡线',
    },
    {
      id: 'taipingqiao',
      name: '太平桥',
      status: '运营中',
      platformType: 'island',
      transferLines: ['1号线', '2号线'],
      note: '2022-07-30 开通；地下岛式站台；与 1/2号线复兴门站虚拟出站换乘（2022-07-30 启用，无站内通道）；站北中央存车线',
    },
    {
      id: 'niujie',
      name: '牛街',
      status: '运营中',
      platformType: 'island',
      transferLines: ['7号线'],
      note: '2021-12-31 开通；地下岛式站台；与 7号线广安门内站虚拟出站换乘（2022-07-30 启用，无站内通道）',
    },
    {
      id: 'jingfengmen',
      name: '景风门',
      status: '运营中',
      platformType: 'island',
      transferLines: ['14号线'],
      note: '2022-07-30 开通；地下岛式站台；换乘 14号线；站东黑色渡线属 14号线',
    },
    {
      id: 'caoqiao',
      name: '草桥',
      status: '运营中',
      platformType: 'island',
      transferLines: ['10号线', '大兴机场线'],
      note: '2021-12-31 开通；地下岛式站台；换乘 10号线、大兴机场线；站南单渡线',
    },
    {
      id: 'xinfadi',
      name: '新发地',
      status: '运营中',
      platformType: 'island',
      transferLines: [],
      note: '2021-12-31 开通；地下岛式站台',
    },
    {
      id: 'xingong',
      name: '新宫',
      status: '运营中',
      platformType: 'double-island-4',
      transferLines: ['4号线'],
      note: '2021-12-31 开通；地下双岛四线站台（4/2/1/3 道）；南端终点；换乘 4号线（大兴线）；站东外侧 4/3 道设尽端车挡并经道岔汇入正线，内侧 2/1 道接交叉渡线及双股尽头尾轨；站西 4/3 道及正线第 3 股引线共 3 股汇入新宫车辆段',
    },
  ],
  segments: [
    ...buildDoubleSegments([
      ['mudanyuan', 'beitaipingzhuang', '运营中', 100],
      ['beitaipingzhuang', 'jishuitan', '运营中', 100],
      ['jishuitan', 'pinganli', '运营中', 100],
      ['pinganli', 'taipingqiao', '运营中', 100],
      ['taipingqiao', 'niujie', '运营中', 100],
      ['niujie', 'jingfengmen', '运营中', 100],
      ['jingfengmen', 'caoqiao', '运营中', 100],
      ['caoqiao', 'xinfadi', '运营中', 100],
      ['xinfadi', 'xingong', '运营中', 100],
    ]),
  ],
  facilities: [
    // 牡丹园站北（图面西侧）：中央单股存车线（延伸至与双股尾轨车挡近齐平位置，远端接图下股单渡线）+ 双股尽头尾轨
    {
      id: 'ct_mudanyuan_w',
      kind: 'center-track',
      stationId: 'mudanyuan',
      side: 'west',
      order: 0,
      trackLayout: 'single-stub',
      connectFrom: 'both',
      length: 92,
      status: '运营中',
      note: '牡丹园站北中央单股存车线：近站端接右轨（图上股）与左轨（图下股）咽喉道岔，向北延伸至与双股尽头尾轨车挡近齐平位置设黑车挡',
    },
    {
      id: 'fac_tail_mudanyuan_w',
      kind: 'tail-track',
      stationId: 'mudanyuan',
      side: 'west',
      order: 1,
      trackCount: 2,
      length: 114,
      extendPastFacilities: false,
      hasBufferStop: true,
      status: '运营中',
      note: '19号线北端双股尽头尾轨，尽头设车挡（与中央存车线远端黑车挡近齐平）',
    },
    // 平安里站北（图面西侧）：单渡线（展开 \，up-down）
    {
      id: 'c_pinganli_w',
      kind: 'crossover',
      stationId: 'pinganli',
      side: 'west',
      order: 0,
      crossoverType: 'up-down',
      status: '运营中',
      note: '平安里站北单渡线（MTR 黑色股道跨接图面上/下股，展开为 up-down）',
    },
    // 太平桥站北（图面西侧）：中央单股存车线（近端双向接正线、远端车挡前回接图下股）
    {
      id: 'ct_taipingqiao_w',
      kind: 'center-track',
      stationId: 'taipingqiao',
      side: 'west',
      order: 0,
      trackLayout: 'single-stub',
      connectFrom: 'both',
      length: 66,
      status: '运营中',
      note: '太平桥站北中央单股存车线：近站端双向接正线，远端设车挡并另设道岔回接图面下股（下行）正线；站南黑色横线为 1号线复兴门折返线，不属 19号线',
    },
    // 草桥站南（图面东侧）：单渡线（展开 \，up-down）
    {
      id: 'c_caoqiao_e',
      kind: 'crossover',
      stationId: 'caoqiao',
      side: 'east',
      order: 0,
      crossoverType: 'up-down',
      status: '运营中',
      note: '草桥站南单渡线（MTR 黑色股道两端均接本线正线，展开为 up-down）',
    },
    // 新宫站东（图面东侧）：咽喉交叉渡线 + 双股尽头尾轨（车挡）
    {
      id: 'fac_c_xingong_e',
      kind: 'crossover',
      stationId: 'xingong',
      side: 'east',
      order: 0,
      crossoverType: 'scissors',
      status: '运营中',
      note: '新宫站东咽喉交叉渡线（位于正线上，出入段线接轨点外方）',
    },
    {
      id: 'fac_tail_xingong_e',
      kind: 'tail-track',
      stationId: 'xingong',
      side: 'east',
      order: 1,
      trackCount: 2,
      length: 68,
      hasBufferStop: true,
      status: '运营中',
      note: '19号线南端双股尽头尾轨，尽头设车挡',
    },
  ],
  depots: [
    {
      id: 'd_xingong',
      name: '新宫车辆段',
      status: '运营中',
      note: '位于新宫站西北（图面西上侧）；站西3股引线平行入段：左引线自站西两正线经双岔引出（含西向安全线车挡）后立体跨图上股正线入段；中引线接站台外侧3道立体跨两股正线入段；右引线接站台外侧4道不跨正线',
      anchor: {
        type: 'station',
        stationId: 'xingong',
        side: 'west',
        leadType: 'double',
        ySide: 'up',
        customLeadTrackIds: [
          'ct_xingong_depot_lead_west',
          'ct_xingong_depot_lead_track3',
          'ct_xingong_depot_lead_track4',
        ],
      },
    },
  ],
  customTracks: [
    // 牡丹园站北存车线近站端左轨（图下股）与右轨（图上股）引线间交叉道岔斜股
    {
      id: 'ct_mudanyuan_w_throat_x',
      status: '运营中',
      note: '牡丹园站北存车线近站端左轨（图下股）接至右轨（图上股）分出线的交叉道岔斜股',
      points: [
        { stationId: 'mudanyuan', dx: -54, trackSlot: 1 },
        { stationId: 'mudanyuan', dx: -45, trackSlot: -0.5 },
      ],
    },
    // 牡丹园站北存车线远端车挡前回接图面下股（下行）正线单渡线
    {
      id: 'ct_mudanyuan_w_down_turnout',
      status: '运营中',
      note: '牡丹园站北存车线远端车挡前回接图面下股（下行）正线的单渡线道岔',
      points: [
        { stationId: 'mudanyuan', dx: -132, trackSlot: 0 },
        { stationId: 'mudanyuan', dx: -146, trackSlot: 1 },
      ],
    },
    // 太平桥站北存车线远端车挡前回接图面下股（下行）正线
    {
      id: 'ct_taipingqiao_w_down_turnout',
      status: '运营中',
      note: '太平桥站北存车线远端车挡前回接图面下股（下行）正线的道岔',
      points: [
        { stationId: 'taipingqiao', dx: -102, trackSlot: 0 },
        { stationId: 'taipingqiao', dx: -118, trackSlot: 1 },
      ],
    },
    // 新宫站双岛外侧 4道（图上外侧）与 3道（图下外侧）站台股道，东端设黑车挡并经道岔汇入内侧正线
    {
      id: 'ct_xingong_track4',
      status: '运营中',
      bufferStopAt: 'end',
      note: '新宫站4道（图面上外侧站台股道）：东端台尾外设黑车挡，西端延伸接入新宫车辆段右引线',
      points: [
        { stationId: 'xingong', dx: -28, trackSlot: -2.6 },
        { stationId: 'xingong', dx: 28, trackSlot: -2.6 },
      ],
    },
    {
      id: 'ct_xingong_track4_turnout',
      status: '运营中',
      note: '新宫站东咽喉4道汇入2道（图上股正线）的道岔（位于站东交叉渡线内侧）',
      points: [
        { stationId: 'xingong', dx: 19, trackSlot: -2.6 },
        { stationId: 'xingong', dx: 30, trackSlot: -1 },
      ],
    },
    {
      id: 'ct_xingong_track3',
      status: '运营中',
      bufferStopAt: 'end',
      note: '新宫站3道（图面下外侧站台股道）：东端台尾外设黑车挡，西端延伸接入新宫车辆段中引线',
      points: [
        { stationId: 'xingong', dx: -28, trackSlot: 2.6 },
        { stationId: 'xingong', dx: 28, trackSlot: 2.6 },
      ],
    },
    {
      id: 'ct_xingong_track3_turnout',
      status: '运营中',
      note: '新宫站东咽喉3道汇入1道（图下股正线）的道岔（位于站东交叉渡线内侧）',
      points: [
        { stationId: 'xingong', dx: 19, trackSlot: 2.6 },
        { stationId: 'xingong', dx: 30, trackSlot: 1 },
      ],
    },
    // 新宫车辆段站西第3股引线接两正线的道岔
    {
      id: 'ct_xingong_depot_w_up_turnout',
      status: '运营中',
      note: '新宫站西咽喉上行（图上股）正线接新宫车辆段西引线的道岔',
      points: [
        { stationId: 'xingong', dx: -172, trackSlot: -1 },
        { stationId: 'xingong', dx: -158, trackSlot: 0 },
      ],
    },
    {
      id: 'ct_xingong_depot_w_down_turnout',
      status: '运营中',
      note: '新宫站西咽喉下行（图下股）正线接新宫车辆段西引线的道岔',
      points: [
        { stationId: 'xingong', dx: -158, trackSlot: 1 },
        { stationId: 'xingong', dx: -144, trackSlot: 0 },
      ],
    },
    // 新宫车辆段三股平行出入段引线（customLeadTrackIds，终点同在 xingong trackSlot -8）
    {
      id: 'ct_xingong_depot_lead_west',
      status: '运营中',
      hasBridgeGap: true,
      bufferStopAt: 'start',
      note: '新宫车辆段西侧（左）出入段线：西端设安全线车挡并接站西两股正线道岔，向东弯向上方立体跨越图上股正线入段',
      points: [
        { stationId: 'xingong', dx: -176, trackSlot: 0 },
        { stationId: 'xingong', dx: -132, trackSlot: 0 },
        { stationId: 'xingong', dx: -108, trackSlot: -2.6 },
        { stationId: 'xingong', dx: -94, trackSlot: -5.5 },
        { stationId: 'xingong', dx: -94, trackSlot: -8 },
      ],
    },
    {
      id: 'ct_xingong_depot_lead_track3',
      status: '运营中',
      hasBridgeGap: true,
      note: '新宫车辆段中侧出入段线：自新宫站3道（图下外侧站台股）西端引出，向西弯向上方立体跨越两股正线（双桥跨断口）入段',
      points: [
        { stationId: 'xingong', dx: -28, trackSlot: 2.6 },
        { stationId: 'xingong', dx: -56, trackSlot: 2.6 },
        { stationId: 'xingong', dx: -72, trackSlot: -2.6 },
        { stationId: 'xingong', dx: -80, trackSlot: -5.5 },
        { stationId: 'xingong', dx: -80, trackSlot: -8 },
      ],
    },
    {
      id: 'ct_xingong_depot_lead_track4',
      status: '运营中',
      note: '新宫车辆段东侧（右）出入段线：自新宫站4道（图上外侧站台股）西端引出直接弯入车场，不跨正线',
      points: [
        { stationId: 'xingong', dx: -28, trackSlot: -2.6 },
        { stationId: 'xingong', dx: -54, trackSlot: -2.6 },
        { stationId: 'xingong', dx: -66, trackSlot: -5.5 },
        { stationId: 'xingong', dx: -66, trackSlot: -8 },
      ],
    },
  ],
};

export const beijingLine19: SeedLine = {
  cityCode: 'beijing',
  code: 'line19',
  name: '19号线',
  lineColor: '#D3A6C8',
  logoUrl: null,
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(data),
  milestones: [
    {
      eventDate: '2021-12-31',
      title: '19号线一期开通试运营',
      description: '牡丹园、积水潭、牛街、草桥、新发地、新宫 6 站开通试运营，北太平庄、平安里、太平桥、景风门 4 站暂缓开通。',
      targetType: 'line',
      sourceUrl: 'https://m.bjnews.com.cn/detail/164090491714141.html',
    },
    {
      eventDate: '2022-07-30',
      title: '19号线剩余4站开通全线运营',
      description: '北太平庄、平安里、太平桥、景风门 4 站开通，19号线一期 10 座车站全部运营；同日启用太平桥—复兴门、牛街—广安门内虚拟换乘票价优惠。',
      targetType: 'line',
      sourceUrl: 'https://peking.bjd.com.cn/content/s62f30770e4b073338173261a.html',
    },
    {
      eventDate: '2024-12-15',
      title: '北太平庄站启用12号线换乘',
      description: '12号线开通试运营，北太平庄站实现 12/19 号线站内换乘。',
      targetType: 'station',
      targetId: 'beitaipingzhuang',
      sourceUrl: 'https://xinwen.bjd.com.cn/content/s675e2033e4b06b0a56243ee9.html',
    },
  ],
};