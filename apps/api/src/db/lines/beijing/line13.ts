import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// 北京地铁 13号线：西直门—东直门，17 座车站，右侧行车。
// 站序按官网 lineStations；官方上行开往西直门（up: 'xizhimen'），下行开往东直门（down: 'dongzhimen'），
// 见 BEIJING-DIRECTION-AUDIT（◎ 官网东直门、上地设施标注）。
// 面对画布左→右站序，上行正线位于图上股，故 upRail = 'top'。
// 配线逐站对照 .cankao/MTR2.8.0.pdf 有色正线（#F4DA40）与接触黑色股道核定（裁片见 tmp/l13_*.png）：
// 西直门站东咽喉剪刀、3道存车线（自下行/图下股分出，经3站台外侧至站西齐平车挡）及外侧单渡线（/），站西设短双股尾轨车挡；
// 知春路站北（图面东侧）单渡线（\）；上地站西（图面西侧）单渡线（/）及其外侧下股待避/存车线（两端回接下股正线）；
// 西二旗站无自有配线：站旁黑色单渡线完全夹于昌平线两股之间、与13号线黄轨无接触，属昌平线；
// 回龙观站双岛三线、中央存车折返线（两端车挡+四向接正线），站西安全线及东北环线黄土店车场（在建）联络线；
// 霍营站双岛四线（4/2/1/3道），西咽喉正线剪刀，东咽喉正线剪刀及外股接正线两组剪刀，
// 回龙观车辆段三根引线：4/3道东端平行双引线（3道下侧引线跨两正线为上下层立体交叉断口），及霍营—立水桥区间东侧自上行引出的单线出入段线（紧邻东侧另设 \ 单渡线）；
// 立水桥站西（图面西侧）5/13号线单线联络（接上股）及其外侧正线单渡线（/）；北苑站下股外侧待避/存车线（一岛一侧三线）及站东单渡线（/）；
// 望京西站南（图面东侧）交叉渡线（剪刀）；光熙门站南（图面东侧）单渡线（\）；东直门站东端剪刀+双股尽头尾轨。
// 清河站旁黑色折返/存车线及预留19号线支线联络属昌平线，13号线与昌平线仅客运换乘，无轨道联络。
// 与2/4/5/8/10/12/15/17号线及首都机场线均无物理轨道联络（仅客运换乘）。
const data: LineDataInput = {
  topology: 'linear',
  directions: { up: 'xizhimen', down: 'dongzhimen', upRail: 'top' },
  stations: [
    {
      id: 'xizhimen',
      name: '西直门',
      status: '运营中',
      platformType: 'island-2side-3',
      transferLines: ['2号线', '4号线'],
      note: '2002-09-28 开通；高架一岛两侧（西班牙式）站台，共 3 座站台；站东咽喉设交叉渡线、3 道存车线汇入（沿 3 站台外侧至站西车挡）及外侧单渡线（/），站西设短双股尽头尾轨（车挡）；与 2号线、4号线仅客运换乘，无轨道联络',
    },
    {
      id: 'dazhongsi',
      name: '大钟寺',
      status: '运营中',
      platformType: 'side',
      transferLines: ['12号线'],
      note: '2002-09-28 开通；地面侧式站台；2024-12-15 起换乘 12号线',
    },
    {
      id: 'zhichunlu',
      name: '知春路',
      status: '运营中',
      platformType: 'side',
      transferLines: ['10号线'],
      note: '2002-09-28 开通；地面侧式站台；2008-07-19 起换乘 10号线；站北（图面东侧、往五道口方向）设单渡线',
    },
    {
      id: 'wudaokou',
      name: '五道口',
      status: '运营中',
      platformType: 'side',
      transferLines: [],
      note: '2002-09-28 开通；高架侧式站台',
    },
    {
      id: 'shangdi',
      name: '上地',
      status: '运营中',
      platformType: 'side',
      transferLines: [],
      note: '2002-09-28 开通；地面侧式站台；站西（图面西侧）设单渡线（/），其外侧（更偏西）设下股外侧待避/存车线（两端回接下股正线）',
    },
    {
      id: 'qinghezhan',
      name: '清河站',
      status: '运营中',
      platformType: 'island',
      transferLines: ['昌平线'],
      note: '2019-12-30 开通；地面岛式站台；与京张高铁清河站一体化建设并接驳国铁；换乘 昌平线（仅客运换乘，无轨道联络；站旁黑色折返/存车线及预留19号线支线联络属昌平线）',
    },
    {
      id: 'xierqi',
      name: '西二旗',
      status: '运营中',
      platformType: 'side',
      transferLines: ['昌平线'],
      note: '2002-09-28 开通；2010-12-30 昌平线一期开通并启用新站房换乘；高架侧式站台；本站无自有配线（站旁黑色单渡线夹于昌平线两股之间，属昌平线，与13号线无轨道联络）',
    },
    {
      id: 'longze',
      name: '龙泽',
      status: '运营中',
      platformType: 'side',
      transferLines: [],
      note: '2002-09-28 开通；高架侧式站台',
    },
    {
      id: 'huilongguan',
      name: '回龙观',
      status: '运营中',
      platformType: 'double-island-3',
      transferLines: [],
      note: '2002-09-28 开通；地面双岛三线站台（中央存车/折返线两端设车挡并接上下正线）；站西（图面西侧）设安全线及通往东北环线黄土店车场（在建）联络线',
    },
    {
      id: 'huoying',
      name: '霍营',
      status: '运营中',
      platformType: 'double-island-4',
      transferLines: ['8号线'],
      note: '2002-09-28 开通；地面双岛四线站台（4/2/1/3 道）；站东咽喉设正线剪刀、外股接正线剪刀及回龙观车辆段出入段线；与 8号线仅客运换乘（线路立交跨越，无轨道联络）',
    },
    {
      id: 'lishuiqiao',
      name: '立水桥',
      status: '运营中',
      platformType: 'side',
      transferLines: ['5号线'],
      note: '2003-01-28 开通；高架侧式站台；换乘 5号线；站西（图面西侧）设与 5号线单线联络（接上股），联络汇入点外侧另设正线单渡线（/）',
    },
    {
      id: 'beiyuan',
      name: '北苑',
      status: '运营中',
      platformType: 'side',
      transferLines: [],
      note: '2003-01-28 开通；地面一岛一侧三线站台（图面上股侧式、图面下股岛式；下股外侧待避/存车线两端回接下股正线，汇入点东侧设单渡线 /）',
    },
    {
      id: 'wangjingxi',
      name: '望京西',
      status: '运营中',
      platformType: 'side',
      transferLines: ['15号线', '17号线'],
      note: '2003-01-28 开通；地面侧式站台；2010-12-30 起换乘 15号线、2026-01-31 起换乘 17号线；站南（图面东侧）设交叉渡线；与 15号线、17号线仅客运换乘，无轨道联络',
    },
    {
      id: 'shaoyaoju',
      name: '芍药居',
      status: '运营中',
      platformType: 'side',
      transferLines: ['10号线'],
      note: '2003-01-28 开通；地面侧式站台；2008-07-19 起换乘 10号线',
    },
    {
      id: 'guangximen',
      name: '光熙门',
      status: '运营中',
      platformType: 'side',
      transferLines: ['12号线'],
      note: '2003-01-28 开通；地面侧式站台；2024-12-15 起换乘 12号线；站南（图面东侧）设单渡线（\\）',
    },
    {
      id: 'liufang',
      name: '柳芳',
      status: '运营中',
      platformType: 'side',
      transferLines: [],
      note: '2003-01-28 开通；地面侧式站台',
    },
    {
      id: 'dongzhimen',
      name: '东直门',
      status: '运营中',
      platformType: 'side',
      transferLines: ['2号线', '首都机场线'],
      note: '2003-01-28 开通；地下侧式站台；站东设交叉渡线与双股尽头尾轨（车挡）；与 2号线、首都机场线仅客运换乘（出站换乘），无轨道联络',
    },
  ],
  segments: [
    ...buildDoubleSegments([
      ['xizhimen', 'dazhongsi', '运营中', 100],
      ['dazhongsi', 'zhichunlu', '运营中', 100],
      ['zhichunlu', 'wudaokou', '运营中', 100],
      ['wudaokou', 'shangdi', '运营中', 100],
      ['shangdi', 'qinghezhan', '运营中', 100],
      ['qinghezhan', 'xierqi', '运营中', 100],
      ['xierqi', 'longze', '运营中', 100],
      ['longze', 'huilongguan', '运营中', 100],
      ['huilongguan', 'huoying', '运营中', 100],
      ['huoying', 'lishuiqiao', '运营中', 100],
      ['lishuiqiao', 'beiyuan', '运营中', 100],
      ['beiyuan', 'wangjingxi', '运营中', 100],
      ['wangjingxi', 'shaoyaoju', '运营中', 100],
      ['shaoyaoju', 'guangximen', '运营中', 100],
      ['guangximen', 'liufang', '运营中', 100],
      ['liufang', 'dongzhimen', '运营中', 100],
    ]),
  ],
  facilities: [
    // 西直门站东（图面东侧、往大钟寺方向）：剪刀渡线（近站）→ 3道存车线汇入 → 单渡线（远站）；站西短双股尾轨
    {
      id: 'fac_c_xizhimen_e',
      kind: 'crossover',
      stationId: 'xizhimen',
      side: 'east',
      order: 0,
      crossoverType: 'scissors',
      status: '运营中',
      note: '西直门站东咽喉（往大钟寺方向）交叉渡线，MTR2.8.0 局部放大可核',
    },
    {
      id: 'fac_c_xizhimen_e_single',
      kind: 'crossover',
      stationId: 'xizhimen',
      side: 'east',
      order: 1,
      crossoverType: 'down-up',
      status: '运营中',
      note: '西直门站东咽喉（3道汇入点外侧）单渡线（展开 /）',
    },
    {
      id: 'fac_tail_xizhimen_w',
      kind: 'tail-track',
      stationId: 'xizhimen',
      side: 'west',
      order: 0,
      trackCount: 2,
      length: 1,
      extendPastFacilities: false,
      hasBufferStop: true,
      status: '运营中',
      note: '西直门站西端（站后）短双股尽头尾轨，尽头设车挡',
    },
    // 知春路站北（图面东侧、往五道口方向）：单渡线（展开 \）
    {
      id: 'fac_c_zhichunlu_e',
      kind: 'crossover',
      stationId: 'zhichunlu',
      side: 'east',
      order: 0,
      crossoverType: 'up-down',
      status: '运营中',
      note: '知春路站北（图面东侧）单渡线，展开 \\',
    },
    // 上地站西（图面西侧、往五道口方向）：单渡线（展开 /，近站）+ 下股外侧待避线（见 customTracks，位于单渡线外侧）
    {
      id: 'fac_c_shangdi_w',
      kind: 'crossover',
      stationId: 'shangdi',
      side: 'west',
      order: 0,
      crossoverType: 'down-up',
      status: '运营中',
      note: '上地站西（图面西侧，近站）单渡线，展开 /',
    },
    // 回龙观站：中央存车/折返线（两端车挡 + 两端各接上下正线）
    {
      id: 'ct_huilongguan_center',
      kind: 'center-track',
      stationId: 'huilongguan',
      side: 'east',
      order: 0,
      trackLayout: 'through',
      placement: 'in-station',
      connectFrom: 'both',
      length: 58,
      status: '运营中',
      note: '回龙观站中央存车/折返线：站内两股正线之间，两端均接上下正线，车挡位于两端道岔外侧',
    },
    // 霍营站正线剪刀（近站）；东咽喉外股接正线剪刀见 customTracks
    {
      id: 'fac_c_huoying_w',
      kind: 'crossover',
      stationId: 'huoying',
      side: 'west',
      order: 0,
      crossoverType: 'scissors',
      status: '运营中',
      note: '霍营站西咽喉（往回龙观方向）正线交叉渡线',
    },
    {
      id: 'fac_c_huoying_e',
      kind: 'crossover',
      stationId: 'huoying',
      side: 'east',
      order: 0,
      crossoverType: 'scissors',
      status: '运营中',
      note: '霍营站东咽喉正线交叉渡线（近站；外股剪刀见 customTracks）',
    },
    // 立水桥站西（图面西侧、往霍营方向）：5/13 号线单线联络
    {
      id: 'sid_lishuiqiao_5',
      kind: 'siding',
      stationId: 'lishuiqiao',
      side: 'west',
      order: 0,
      fromTrack: 'up',
      direction: 'out-up',
      facing: 'away-from-station',
      sidingType: 'connecting',
      length: 34,
      label: '5号线联络线',
      targetLineName: '5号线',
      status: '运营中',
      note: '立水桥站西（图面西侧）13号线上股（图上股）与5号线单线联络，汇入点近站侧',
    },
    // 立水桥站西（图面西侧）：联络汇入点外侧的正线单渡线（展开 /）
    {
      id: 'fac_c_lishuiqiao_w',
      kind: 'crossover',
      stationId: 'lishuiqiao',
      side: 'west',
      order: 1,
      crossoverType: 'down-up',
      status: '运营中',
      note: '立水桥站西（5号线联络汇入点外侧）连接上下两股正线的单渡线，展开 /',
    },
    // 北苑站：下股外侧待避/存车线（两端回接下股正线，一岛一侧三线）+ 站东单渡线（展开 /）
    {
      id: 'pl_beiyuan',
      kind: 'passing-loop',
      stationId: 'beiyuan',
      side: 'east',
      order: 0,
      sides: 'down-only',
      length: 84,
      status: '运营中',
      note: '北苑站下股外侧待避/存车线，两端回接下股正线；站台为图面上股侧式、图面下股岛式',
    },
    {
      id: 'fac_c_beiyuan_e',
      kind: 'crossover',
      stationId: 'beiyuan',
      side: 'east',
      order: 1,
      crossoverType: 'down-up',
      status: '运营中',
      note: '北苑站东（下股外侧待避线汇入点外侧）单渡线，展开 /',
    },
    // 望京西站南（图面东侧、往芍药居方向）：交叉渡线（剪刀）
    {
      id: 'fac_c_wangjingxi_e',
      kind: 'crossover',
      stationId: 'wangjingxi',
      side: 'east',
      order: 0,
      crossoverType: 'scissors',
      status: '运营中',
      note: '望京西站南（图面东侧）交叉渡线（MTR 裁片为黑色 X）',
    },
    // 光熙门站南（图面东侧、往柳芳方向）：单渡线（展开 \）
    {
      id: 'fac_c_guangximen_e',
      kind: 'crossover',
      stationId: 'guangximen',
      side: 'east',
      order: 0,
      crossoverType: 'up-down',
      status: '运营中',
      note: '光熙门站南（图面东侧）单渡线，展开 \\',
    },
    // 东直门站东端（站后）：交叉渡线 + 双股尽头尾轨
    {
      id: 'fac_c_dongzhimen_e',
      kind: 'crossover',
      stationId: 'dongzhimen',
      side: 'east',
      order: 0,
      crossoverType: 'scissors',
      status: '运营中',
      note: '东直门站东端（站后）交叉渡线',
    },
    {
      id: 'fac_tail_dongzhimen_e',
      kind: 'tail-track',
      stationId: 'dongzhimen',
      side: 'east',
      order: 1,
      trackCount: 2,
      length: 68,
      hasBufferStop: true,
      status: '运营中',
      note: '东直门站东端（站后）双股尽头尾轨，尽头设车挡',
    },
  ],
  depots: [
    {
      id: 'd_huilongguan',
      name: '回龙观车辆段',
      status: '运营中',
      note: '位于霍营站东侧（图面东侧）；4/3道东端平行双引线入段（3道下侧引线跨两正线为上下层立体交叉断口），另于霍营—立水桥区间东侧自上行（图上股）引出单线入段（紧邻东侧设 \\ 单渡线）；库内股道不画',
      anchor: {
        type: 'station',
        stationId: 'huoying',
        side: 'east',
        leadType: 'double',
        ySide: 'up',
        customLeadTrackIds: [
          'ct_huoying_depot_top',
          'ct_huoying_depot_bottom',
          'ct_huoying_depot_east',
        ],
      },
    },
  ],
  customTracks: [
    // 西直门站3道存车线：自站东下行（图下股，剪刀外侧、单渡线内侧）分出，沿3站台外侧向西延伸，尽头与站台西端齐平设车挡
    {
      id: 'ct_xizhimen_track3',
      points: [
        { stationId: 'xizhimen', dx: 61, trackSlot: 1 },
        { stationId: 'xizhimen', dx: 46, trackSlot: 2.6 },
        { stationId: 'xizhimen', dx: -20, trackSlot: 2.6 },
      ],
      status: '运营中',
      bufferStopAt: 'end',
      note: '西直门站3道存车线（自站东下行正线分出，经3站台外侧至站台西端车挡）',
    },
    // 上地站西（单渡线外侧）下股外侧待避/存车线：位于站西单渡线以西，两端回接下股正线
    {
      id: 'ct_shangdi_w_siding',
      points: [
        { stationId: 'shangdi', dx: -64, trackSlot: 1 },
        { stationId: 'shangdi', dx: -80, trackSlot: 2.6 },
        { stationId: 'shangdi', dx: -136, trackSlot: 2.6 },
        { stationId: 'shangdi', dx: -152, trackSlot: 1 },
      ],
      status: '运营中',
      note: '上地站西（单渡线外侧）下股外侧待避/存车线，两端回接下股正线',
    },
    // 回龙观站中央存车/折返线两端延伸及车挡（接 center-track in-station through 的 ±51 端点）
    {
      id: 'ct_huilongguan_center_w',
      points: [
        { stationId: 'huilongguan', dx: -51, trackSlot: 0 },
        { stationId: 'huilongguan', dx: -85, trackSlot: 0 },
      ],
      status: '运营中',
      bufferStopAt: 'end',
      note: '回龙观站中央存车/折返线西端延伸段，尽头设车挡',
    },
    {
      id: 'ct_huilongguan_center_e',
      points: [
        { stationId: 'huilongguan', dx: 51, trackSlot: 0 },
        { stationId: 'huilongguan', dx: 85, trackSlot: 0 },
      ],
      status: '运营中',
      bufferStopAt: 'end',
      note: '回龙观站中央存车/折返线东端延伸段，尽头设车挡',
    },
    // 回龙观站西（图面西侧）：东北环线黄土店车场（在建）联络线及安全线
    {
      id: 'ct_huilongguan_dbr_turnout',
      points: [
        { stationId: 'huilongguan', dx: -84, trackSlot: 1 },
        { stationId: 'huilongguan', dx: -70, trackSlot: 3 },
      ],
      status: '运营中',
      note: '回龙观站西咽喉下行（图下股）接东北环线预留联络线/安全线的道岔',
    },
    {
      id: 'ct_huilongguan_dbr_safety',
      points: [
        { stationId: 'huilongguan', dx: -150, trackSlot: 3 },
        { stationId: 'huilongguan', dx: -70, trackSlot: 3 },
      ],
      status: '运营中',
      bufferStopAt: 'start',
      note: '东北环线联络线预留安全线（西端设车挡）',
    },
    {
      id: 'ct_huilongguan_dbr_future',
      points: [
        { stationId: 'huilongguan', dx: -70, trackSlot: 3 },
        { stationId: 'huilongguan', dx: -35, trackSlot: 3 },
        { stationId: 'huilongguan', dx: -15, trackSlot: 5 },
      ],
      status: '建设中',
      style: 'dashed',
      label: '东北环线(在建)',
      labelPlacement: 'below-mid',
      note: '通往东北环线黄土店车场（在建）方向联络线（MTR 图面虚线）',
    },
    // 霍营站外股站台股道（4道/3道）：西端自正线分出，东端接外股剪刀与车辆段引线
    {
      id: 'ct_huoying_outer_top',
      points: [
        { stationId: 'huoying', dx: -34, trackSlot: -1 },
        { stationId: 'huoying', dx: -18, trackSlot: -2.6 },
        { stationId: 'huoying', dx: 90, trackSlot: -2.6 },
      ],
      status: '运营中',
      note: '霍营站4道（图面上股外侧站台股），西端自上行正线分出',
    },
    {
      id: 'ct_huoying_outer_bottom',
      points: [
        { stationId: 'huoying', dx: -34, trackSlot: 1 },
        { stationId: 'huoying', dx: -18, trackSlot: 2.6 },
        { stationId: 'huoying', dx: 90, trackSlot: 2.6 },
      ],
      status: '运营中',
      note: '霍营站3道（图面下股外侧站台股），西端自下行正线分出',
    },
    // 霍营站东咽喉外股接正线两组剪刀（4/2道、1/3道）
    {
      id: 'ct_huoying_east_sc_up_1',
      points: [
        { stationId: 'huoying', dx: 65, trackSlot: -2.6 },
        { stationId: 'huoying', dx: 81, trackSlot: -1 },
      ],
      status: '运营中',
      note: '霍营站东咽喉4道/2道剪刀渡线斜股一',
    },
    {
      id: 'ct_huoying_east_sc_up_2',
      points: [
        { stationId: 'huoying', dx: 65, trackSlot: -1 },
        { stationId: 'huoying', dx: 81, trackSlot: -2.6 },
      ],
      status: '运营中',
      note: '霍营站东咽喉4道/2道剪刀渡线斜股二',
    },
    {
      id: 'ct_huoying_east_sc_down_1',
      points: [
        { stationId: 'huoying', dx: 65, trackSlot: 1 },
        { stationId: 'huoying', dx: 81, trackSlot: 2.6 },
      ],
      status: '运营中',
      note: '霍营站东咽喉1道/3道剪刀渡线斜股一',
    },
    {
      id: 'ct_huoying_east_sc_down_2',
      points: [
        { stationId: 'huoying', dx: 65, trackSlot: 2.6 },
        { stationId: 'huoying', dx: 81, trackSlot: 1 },
      ],
      status: '运营中',
      note: '霍营站东咽喉1道/3道剪刀渡线斜股二',
    },
    // 回龙观车辆段三根出入段线（customLeadTrackIds，终点同在霍营站 trackSlot -8）
    // 1) 4/3道东端平行双引线（下侧3道引线先折向东偏北，与上侧4道引线保持约1股道间距平行入段；跨正线处为上下层立交断口）
    {
      id: 'ct_huoying_depot_top',
      points: [
        { stationId: 'huoying', dx: 90, trackSlot: -2.6 },
        { stationId: 'huoying', dx: 198, trackSlot: -2.6 },
        { stationId: 'huoying', dx: 252, trackSlot: -8 },
      ],
      status: '运营中',
      note: '回龙观车辆段上侧出入段线：自霍营站4道（图上外侧股）东端引出，不跨正线',
    },
    {
      id: 'ct_huoying_depot_bottom',
      points: [
        { stationId: 'huoying', dx: 90, trackSlot: 2.6 },
        { stationId: 'huoying', dx: 160, trackSlot: 2.6 },
        { stationId: 'huoying', dx: 266, trackSlot: -8 },
      ],
      status: '运营中',
      hasBridgeGap: true,
      note: '回龙观车辆段下侧出入段线：自霍营站3道（图下外侧股）东端引出，跨上下行正线处为无道岔立交断口，与上侧引线平行入段',
    },
    // 2) 霍营—立水桥区间东侧单线出入段线及紧邻单渡线（位于霍营双引线更东侧，不与4/3道双引线交叉）
    {
      id: 'ct_huoying_depot_east',
      points: [
        { stationId: 'huoying', dx: 386, trackSlot: -1 },
        { stationId: 'huoying', dx: 316, trackSlot: -8 },
      ],
      status: '运营中',
      note: '回龙观车辆段东侧单线出入段线（霍营—立水桥区间）：自上行（图上股）向西北引出直入车辆段东端，不跨正线',
    },
    {
      id: 'ct_huoying_depot_east_crossover',
      points: [
        { stationId: 'huoying', dx: 394, trackSlot: -1 },
        { stationId: 'huoying', dx: 414, trackSlot: 1 },
      ],
      status: '运营中',
      note: '霍营—立水桥区间回龙观车辆段东侧引线旁单渡线（展开 \\），接上下行正线',
    },
  ],
};

export const beijingLine13: SeedLine = {
  cityCode: 'beijing',
  code: 'line13',
  name: '13号线',
  lineColor: '#F4DA40',
  logoUrl: null,
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(data),
  milestones: [
    {
      eventDate: '1999-12-12',
      title: '13号线前身城市轻轨工程开工',
      description:
        '北京城市轻轨铁路（13号线前身）上地站破土动工；开工日期另有 12 月 11 日之说，此处采用中新社报道的 12 月 12 日。',
      targetType: 'line',
      sourceUrl: 'http://finance.sina.com.cn/news/1999-12-13/15055.html',
    },
    {
      eventDate: '2002-09-28',
      title: '13号线西段开通试运营',
      description: '西直门至霍营段开通试运营。',
      targetType: 'line',
      sourceUrl: 'https://m.bjnews.com.cn/detail/1754487437129262.html',
    },
    {
      eventDate: '2003-01-28',
      title: '13号线东段开通全线贯通',
      description: '霍营至东直门段开通，13号线东西两段贯通运营，东直门站成为首个站内换乘站。',
      targetType: 'line',
      sourceUrl: 'https://xinwen.bjd.com.cn/content/s6940aa98e4b06b6f7a7f8649.html',
    },
    {
      eventDate: '2010-12-30',
      title: '西二旗新站启用并换乘昌平线',
      description:
        '昌平线一期开通试运营；西二旗站新站房（13号线部分已于 2010-12-25 提前启用）实现与13号线同台换乘。',
      targetType: 'station',
      targetId: 'xierqi',
      sourceUrl: 'https://www.mtr.bj.cn/article/5d67b7f50fa1a0bbdccc71d0.html',
    },
    {
      eventDate: '2019-12-30',
      title: '清河站开通并与京张高铁接驳',
      description: '地铁13号线清河站随京张高铁清河站同步开通启用，位于上地站与西二旗站之间。',
      targetType: 'station',
      targetId: 'qinghezhan',
      sourceUrl: 'https://xinwen.bjd.com.cn/content/s5e074dd0e4b015f14897b29e.html',
    },
    {
      eventDate: '2021-08-01',
      title: '13号线扩能提升工程可研获批',
      description:
        '据北京日报 2021-10-07 报道，截至 2021 年 8 月底，13号线扩能提升工程可研获批并已搭建围挡、做好施工准备；日期仅精确至当月，记为首日。',
      targetType: 'line',
      sourceUrl: 'https://xinwen.bjd.com.cn/content/s615e2d87e4b08aed9d7e7649.html',
    },
    {
      eventDate: '2022-07-27',
      title: '13号线扩能提升工程变更获批',
      description:
        '北京市发改委同意调整可行性研究报告批复（京发改（审）〔2021〕231号）内容，增加小辛庄停车场 1 座、建材城东站 1 座。',
      targetType: 'line',
      sourceUrl: 'https://www.cctat.cn/index.php/index/shows?catid=52&id=12611',
    },
  ],
};
