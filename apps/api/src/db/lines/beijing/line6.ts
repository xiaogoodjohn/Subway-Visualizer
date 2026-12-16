import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

function specialTrack(
  id: string, stationId: string, coordinates: readonly (readonly [number, number])[],
  options: { hasBridgeGap?: boolean; bufferStopAt?: 'start' } = {},
) {
  return {
    id, status: '运营中', ...options,
    points: coordinates.map(([dx, trackSlot]) => ({ stationId, dx, trackSlot })),
  };
}

// 北京地铁 6号线：金安桥—潞阳，36 座车站。
// 站序按官网 lineStations 接口；上行开往 luyang，下行开往 jinanqiao。
// 右侧行车，面对画布左→右站序，上行正线位于图下股，upRail = 'bottom'。
const data: LineDataInput = {
  topology: "linear",
  directions: {
  "up": "luyang",
  "down": "jinanqiao",
  "upRail": "bottom"
},
  stations: [
  {
    "id": "jinanqiao",
    "name": "金安桥",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "S1线",
      "11号线"
    ],
    "note": "2018-12-30 开通；地下岛式站台；换乘 S1线、11号线"
  },
  {
    "id": "pingguoyuan",
    "name": "苹果园",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "1号线",
      "S1线"
    ],
    "note": "2021-12-31 开通；地下岛式站台；站西中央单股设车挡并接两股6号线正线，不与S1线接轨；换乘1号线、S1线"
  },
  {
    "id": "yangzhuang",
    "name": "杨庄",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2018-12-30 开通；地下岛式站台"
  },
  {
    "id": "xihuangcun",
    "name": "西黄村",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2018-12-30 开通；地下岛式站台"
  },
  {
    "id": "liaogongzhuang",
    "name": "廖公庄",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2018-12-30 开通；地下岛式站台"
  },
  {
    "id": "tiancun",
    "name": "田村",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2018-12-30 开通；地下岛式站台"
  },
  {
    "id": "haidianwuluju",
    "name": "海淀五路居",
    "status": "运营中",
    "platformType": "island-2side-3",
    "sidePlatformsInactive": true,
    "transferLines": [],
    "note": "2012-12-30 随一期开通，曾为西端终点；中央岛式站台运营，两侧2/3号站台停用；站东两根出入场线接五路停车场"
  },
  {
    "id": "cishousi",
    "name": "慈寿寺",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "10号线"
    ],
    "note": "2012-12-30 开通；地下岛式站台；换乘 10号线"
  },
  {
    "id": "huayuanqiao",
    "name": "花园桥",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2012-12-30 开通；地下岛式站台"
  },
  {
    "id": "baishiqiaonan",
    "name": "白石桥南",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "9号线"
    ],
    "note": "2012-12-30 开通；地下岛式站台；换乘 9号线"
  },
  {
    "id": "erligou",
    "name": "二里沟",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "16号线"
    ],
    "note": "2023-03-18 开通；地下侧式站台；与16号线换乘"
  },
  {
    "id": "chegongzhuangxi",
    "name": "车公庄西",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2012-12-30 开通；地下岛式站台"
  },
  {
    "id": "chegongzhuang",
    "name": "车公庄",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "2号线"
    ],
    "note": "2012-12-30 随一期开通；地下分离岛式站台（按侧式表达）；与2号线T形通道换乘"
  },
  {
    "id": "pinganli",
    "name": "平安里",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "4号线",
      "19号线"
    ],
    "note": "2012-12-30 开通；地下岛式站台；换乘 4号线、19号线"
  },
  {
    "id": "beihaibei",
    "name": "北海北",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2012-12-30 开通；地下岛式站台"
  },
  {
    "id": "nanluoguxiang",
    "name": "南锣鼓巷",
    "status": "运营中",
    "platformType": "stacked",
    "transferLines": [
      "8号线"
    ],
    "note": "地下叠落岛式站台；B2上层下行往金安桥，B3下层上行往潞阳；与8号线换乘",
    "stackedUpperRail": "top",
    "stackedFloorLabels": [
      "B2",
      "B3"
    ]
  },
  {
    "id": "dongsi",
    "name": "东四",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "5号线"
    ],
    "note": "2012-12-30 开通；地下岛式站台；换乘 5号线"
  },
  {
    "id": "chaoyangmen",
    "name": "朝阳门",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "2号线"
    ],
    "note": "2012-12-30 开通；地下岛式站台；换乘 2号线"
  },
  {
    "id": "dongdaqiao",
    "name": "东大桥",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "17号线"
    ],
    "note": "2012-12-30 开通；地下岛式站台；换乘 17号线"
  },
  {
    "id": "hujialou",
    "name": "呼家楼",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "10号线"
    ],
    "note": "2012-12-30 开通；地下侧式站台；换乘 10号线"
  },
  {
    "id": "jintailu",
    "name": "金台路",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "14号线"
    ],
    "note": "2012-12-30 开通；地下岛式站台；换乘 14号线"
  },
  {
    "id": "shilipu",
    "name": "十里堡",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2012-12-30 开通；地下岛式站台"
  },
  {
    "id": "qingnianlu",
    "name": "青年路",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2012-12-30 开通；地下岛式站台"
  },
  {
    "id": "dalianpo",
    "name": "褡裢坡",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2012-12-30 开通；地下岛式站台"
  },
  {
    "id": "huangqu",
    "name": "黄渠",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2012-12-30 开通；地下岛式站台"
  },
  {
    "id": "changying",
    "name": "常营",
    "status": "运营中",
    "platformType": "double-island-4",
    "transferLines": [],
    "note": "地下双岛四线，附加两股在正线之间，各自两端回接"
  },
  {
    "id": "caofang",
    "name": "草房",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2012-12-30 开通；地下岛式站台；站东两股中央出入段线带剪刀，北侧正线外方另有一股通向五里桥车辆段"
  },
  {
    "id": "wuzixueyuanlu",
    "name": "物资学院路",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2014-12-28 开通；地下岛式站台"
  },
  {
    "id": "tongzhoubeiguan",
    "name": "通州北关",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2014-12-28 开通；地下岛式站台"
  },
  {
    "id": "tongyunmen",
    "name": "通运门",
    "status": "运营中",
    "platformType": "double-island-4",
    "transferLines": [],
    "note": "2026-06-30 开通；地下双岛四线，附加两股在正线之间，各自两端回接"
  },
  {
    "id": "beiyunhexi",
    "name": "北运河西",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2014-12-28 开通；地下岛式站台"
  },
  {
    "id": "beiyunhedong",
    "name": "北运河东",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2018-12-30 开通；地下岛式站台"
  },
  {
    "id": "haojiafu",
    "name": "郝家府",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2014-12-28 开通；地下岛式站台"
  },
  {
    "id": "dongxiayuan",
    "name": "东夏园",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2014-12-28 开通；地下岛式站台"
  },
  {
    "id": "lucheng",
    "name": "潞城",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2014-12-28 开通；地下岛式站台"
  },
  {
    "id": "luyang",
    "name": "潞阳",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "6号线南延东端终点，2025-12-27开通；东小营车辆段接轨"
  }
],
  segments: [
    ...buildDoubleSegments([
      [
  "jinanqiao",
  "pingguoyuan",
  "运营中",
  100
],
      [
  "pingguoyuan",
  "yangzhuang",
  "运营中",
  100
],
      [
  "yangzhuang",
  "xihuangcun",
  "运营中",
  100
],
      [
  "xihuangcun",
  "liaogongzhuang",
  "运营中",
  100
],
      [
  "liaogongzhuang",
  "tiancun",
  "运营中",
  100
],
      [
  "tiancun",
  "haidianwuluju",
  "运营中",
  100
],
      [
  "haidianwuluju",
  "cishousi",
  "运营中",
  100
],
      [
  "cishousi",
  "huayuanqiao",
  "运营中",
  100
],
      [
  "huayuanqiao",
  "baishiqiaonan",
  "运营中",
  100
],
      [
  "baishiqiaonan",
  "erligou",
  "运营中",
  100
],
      [
  "erligou",
  "chegongzhuangxi",
  "运营中",
  100
],
      [
  "chegongzhuangxi",
  "chegongzhuang",
  "运营中",
  100
],
      [
  "chegongzhuang",
  "pinganli",
  "运营中",
  100
],
      [
  "pinganli",
  "beihaibei",
  "运营中",
  100
],
      [
  "beihaibei",
  "nanluoguxiang",
  "运营中",
  100
],
      [
  "nanluoguxiang",
  "dongsi",
  "运营中",
  100
],
      [
  "dongsi",
  "chaoyangmen",
  "运营中",
  100
],
      [
  "chaoyangmen",
  "dongdaqiao",
  "运营中",
  100
],
      [
  "dongdaqiao",
  "hujialou",
  "运营中",
  100
],
      [
  "hujialou",
  "jintailu",
  "运营中",
  100
],
      [
  "jintailu",
  "shilipu",
  "运营中",
  100
],
      [
  "shilipu",
  "qingnianlu",
  "运营中",
  100
],
      [
  "qingnianlu",
  "dalianpo",
  "运营中",
  100
],
      [
  "dalianpo",
  "huangqu",
  "运营中",
  100
],
      [
  "huangqu",
  "changying",
  "运营中",
  100
],
      [
  "changying",
  "caofang",
  "运营中",
  100
],
      [
  "caofang",
  "wuzixueyuanlu",
  "运营中",
  100
],
      [
  "wuzixueyuanlu",
  "tongzhoubeiguan",
  "运营中",
  100
],
      [
  "tongzhoubeiguan",
  "tongyunmen",
  "运营中",
  100
],
      [
  "tongyunmen",
  "beiyunhexi",
  "运营中",
  100
],
      [
  "beiyunhexi",
  "beiyunhedong",
  "运营中",
  100
],
      [
  "beiyunhedong",
  "haojiafu",
  "运营中",
  100
],
      [
  "haojiafu",
  "dongxiayuan",
  "运营中",
  100
],
      [
  "dongxiayuan",
  "lucheng",
  "运营中",
  100
],
      [
  "lucheng",
  "luyang",
  "运营中",
  100
],
    ]),
  ],
  facilities: [
  {
    "id": "fac_c_jinanqiao_w",
    "kind": "crossover",
    "stationId": "jinanqiao",
    "side": "west",
    "order": 0,
    "crossoverType": "scissors"
  },
  {
    "id": "fac_tail_jinanqiao_w",
    "kind": "tail-track",
    "stationId": "jinanqiao",
    "side": "west",
    "order": 1,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true
  },
  {
    "id": "c_jinanqiao_e",
    "kind": "crossover",
    "stationId": "jinanqiao",
    "side": "east",
    "order": 0,
    "crossoverType": "down-up",
    "note": "金安桥站东单渡线（/，MTR 黑色斜股可核）"
  },
  { id: 'ct_pingguoyuan_w', kind: 'center-track', stationId: 'pingguoyuan', side: 'west', trackLayout: 'single-stub', length: 60, note: '苹果园站西中央单股，两股接入，西端设车挡；不与S1线联络' },
  {
    "id": "c_liaogongzhuang_e",
    "kind": "crossover",
    "stationId": "liaogongzhuang",
    "side": "east",
    "order": 0,
    "crossoverType": "down-up",
    "note": "廖公庄站东单渡线（/，下行引渡至上行，MTR 黑色斜股可核）"
  },
  {
    "id": "c_haidianwuluju_e",
    "kind": "crossover",
    "stationId": "haidianwuluju",
    "side": "east",
    "order": 0,
    "crossoverType": "scissors",
    "note": "海淀五路居站东交叉渡线，兼五路停车场出入场线分岔咽喉"
  },
  {
    "id": "ct_chegongzhuangxi_w",
    "kind": "center-track",
    "stationId": "chegongzhuangxi",
    "side": "west",
    "order": 0,
    "trackLayout": "single-stub",
    "connectFrom": "both",
    "length": 66,
    "note": "车公庄西站西中央单股存车线（西端车挡、东端双向接正线，MTR 可核）"
  },
  {
    "id": "c_pinganli_w",
    "kind": "crossover",
    "stationId": "pinganli",
    "side": "west",
    "order": 0,
    "crossoverType": "up-down",
    "note": "平安里站西单渡线（\\，MTR 黑色斜股可核）"
  },
  {
    "id": "ct_chaoyangmen_w",
    "kind": "center-track",
    "stationId": "chaoyangmen",
    "side": "west",
    "order": 0,
    "trackLayout": "single-stub",
    "connectFrom": "both",
    "length": 66,
    "note": "朝阳门站西中央单股存车线（西端车挡、东端双向接正线，MTR 可核）"
  },
  {
    "id": "c_jintailu_e",
    "kind": "crossover",
    "stationId": "jintailu",
    "side": "east",
    "order": 1,
    "crossoverType": "down-up",
    "note": "金台路站东单渡线（/，MTR 黑色斜股可核）"
  },
  {
    "id": "ct_qingnianlu_e",
    "kind": "center-track",
    "stationId": "qingnianlu",
    "side": "east",
    "order": 0,
    "trackLayout": "double-stub",
    "hasScissors": true,
    "length": 96,
    "note": "青年路站东双股中央存车线，近端剪刀、远端各回接相邻正线并设车挡"
  },
  {
    "id": "c_dalianpo_e",
    "kind": "crossover",
    "stationId": "dalianpo",
    "side": "east",
    "order": 0,
    "crossoverType": "up-down",
    "note": "褡裢坡站东单渡线（\\）"
  },
  {
    "id": "fac_pass_changying",
    "kind": "passing-loop",
    "stationId": "changying",
    "side": "east",
    "sides": "both",
    "position": "inner",
    "length": 72,
    "note": "常营站台间两股，各自两端回接邻侧正线"
  },
  {
    "id": "fac_pass_tongyunmen",
    "kind": "passing-loop",
    "stationId": "tongyunmen",
    "side": "east",
    "sides": "both",
    "position": "inner",
    "length": 72,
    "note": "通运门站台间两股，各自两端回接邻侧正线"
  },
  {
    "id": "c_haojiafu_w",
    "kind": "crossover",
    "stationId": "haojiafu",
    "side": "west",
    "order": 0,
    "crossoverType": "up-down",
    "note": "郝家府站西单渡线（\\，MTR 黑色斜股可核）"
  },
  {
    "id": "c_lucheng_w",
    "kind": "crossover",
    "stationId": "lucheng",
    "side": "west",
    "order": 0,
    "crossoverType": "down-up",
    "note": "潞城站西单渡线（/，MTR 黑色斜股可核）"
  },
  {
    "id": "c_lucheng_throat",
    "kind": "center-track",
    "stationId": "lucheng",
    "side": "east",
    "trackLayout": "double-stub",
    "hasScissors": true,
    "length": 68,
    "note": "潞城站东中央两股出入段线内部交叉，沿潞城—潞阳区间并行后接东小营车辆段"
  },
  {
    "id": "fac_c_luyang_w",
    "kind": "crossover",
    "stationId": "luyang",
    "side": "west",
    "order": 0,
    "crossoverType": "scissors",
    "note": "潞阳站北交叉渡线"
  },
  {
    "id": "fac_tail_luyang_e",
    "kind": "tail-track",
    "stationId": "luyang",
    "side": "east",
    "order": 0,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true
  }
],
  depots: [
  {
    "id": "d_wulu",
    "name": "五路停车场",
    "status": "运营中",
    "note": "海淀五路居站东两股分别自正线外侧引出，各有安全线；下侧引线跨越两股正线，不接轨",
    "anchor": {
      "type": "station",
      "stationId": "haidianwuluju",
      "side": "east",
      "leadType": "double",
      "customLeadTrackIds": ["wulu_top", "wulu_bottom"],
      "ySide": "up"
    }
  },
  {
    "id": "d_wuliqiao",
    "name": "五里桥车辆段",
    "status": "运营中",
    "note": "草房站东两股中央引线带剪刀，另一路从站东区间外方图上股分岔；三股通向五里桥车辆段",
    "anchor": {
      "type": "station",
      "stationId": "caofang",
      "side": "east",
      "customLeadTrackIds": ["wuliqiao_inner_top", "wuliqiao_inner_bottom", "wuliqiao_outer"],
      "ySide": "up"
    }
  },
  {
    "id": "d_dongxiaoying",
    "name": "东小营车辆段",
    "status": "运营中",
    "note": "潞城站东中央出入段线经内部剪刀后并行引出，与正线交越处不接轨",
    "anchor": {
      "type": "facility-end",
      "facilityId": "c_lucheng_throat",
      "ySide": "down",
      "nonConnectingCrossing": true,
      "yDistance": 86
    }
  }
],
  customTracks: [
    specialTrack('wulu_top', 'haidianwuluju', [[46, -1], [62, -2.6], [130, -2.6], [169, -6.5]]),
    specialTrack('wulu_bottom', 'haidianwuluju', [[46, 1], [62, 2.6], [114, 2.6], [205, -6.5]], { hasBridgeGap: true }),
    specialTrack('wulu_safety_top', 'haidianwuluju', [[38, -2.6], [62, -2.6]], { bufferStopAt: 'start' }),
    specialTrack('wulu_safety_bottom', 'haidianwuluju', [[38, 2.6], [62, 2.6]], { bufferStopAt: 'start' }),
    specialTrack('wuliqiao_inner_top', 'caofang', [[36, -1], [54, -0.35], [112, -0.35], [173.5, -6.5]], { hasBridgeGap: true }),
    specialTrack('wuliqiao_inner_bottom', 'caofang', [[36, 1], [54, 0.35], [128, 0.35], [196.5, -6.5]], { hasBridgeGap: true }),
    specialTrack('wuliqiao_outer', 'caofang', [[272, -1], [235, -4.7], [217, -6.5]]),
    specialTrack('wuliqiao_scissors_top', 'caofang', [[57, -0.35], [73, 0.35]]),
    specialTrack('wuliqiao_scissors_bottom', 'caofang', [[57, 0.35], [73, -0.35]]),
    ...([-1, 1] as const).map((slot) => specialTrack(
      slot < 0 ? 'qingnianlu_return_top' : 'qingnianlu_return_bottom', 'qingnianlu',
      [[140, slot * 0.35], [153, slot]],
    )),
    // 车公庄西西侧存车线远端车挡前另接上行（图下股）正线的道岔（MTR 黑色可核）
    {
      id: 'ct_chegongzhuangxi_w_up_turnout',
      status: '运营中',
      note: '车公庄西站西存车线远端连接上行正线的道岔',
      points: [
        { stationId: 'chegongzhuangxi', dx: -102, trackSlot: 0 },
        { stationId: 'chegongzhuangxi', dx: -118, trackSlot: 1 },
      ],
    },
    // 朝阳门西侧存车线远端车挡前另接上行（图下股）正线的道岔（MTR 黑色可核）
    {
      id: 'ct_chaoyangmen_w_up_turnout',
      status: '运营中',
      note: '朝阳门站西存车线远端连接上行正线的道岔',
      points: [
        { stationId: 'chaoyangmen', dx: -102, trackSlot: 0 },
        { stationId: 'chaoyangmen', dx: -118, trackSlot: 1 },
      ],
    },
  ],
};

export const beijingLine6: SeedLine = {
  cityCode: 'beijing',
  code: "line6",
  name: "6号线",
  lineColor: "#B58500",
  logoUrl: null,
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(data),
  milestones: [
  {
    "eventDate": "2012-12-30",
    "title": "6号线一期开通试运营",
    "description": "海淀五路居至草房段开通试运营。",
    "targetType": "line",
    "sourceUrl": "http://paper.people.com.cn/rmrbhwb/html/2013-01/04/content_1180092.htm"
  },
  {
    "eventDate": "2014-12-28",
    "title": "6号线二期开通试运营",
    "description": "草房至潞城段开通试运营，通运门、北运河东两站暂不停车。",
    "targetType": "line",
    "sourceUrl": "https://zh.wikipedia.org/wiki/北京地铁6号线"
  },
  {
    "eventDate": "2014-12-28",
    "title": "金台路站接入14号线换乘",
    "description": "随 14号线东段开通，金台路站实现与 14号线换乘。",
    "targetType": "station",
    "targetId": "jintailu",
    "sourceUrl": "https://m.bjnews.com.cn/detail/155148624314682.html"
  },
  {
    eventDate: '2018-12-30',
    title: '6号线西延开通试运营',
    description: '海淀五路居往西延至金安桥，苹果园站暂缓开通。',
    targetType: 'line',
    sourceUrl: 'https://zh.wikipedia.org/wiki/北京地铁6号线',
  },
  {
    eventDate: '2018-12-30',
    title: '北运河东站开通',
    targetType: 'station',
    targetId: 'beiyunhedong',
    sourceUrl: 'https://zh.wikipedia.org/wiki/北运河东站',
  },
  {
    eventDate: '2021-12-31',
    title: '6号线苹果园站开通',
    targetType: 'station',
    targetId: 'pingguoyuan',
    sourceUrl: 'https://zh.wikipedia.org/wiki/苹果园站',
  },
  {
    eventDate: '2023-03-18',
    title: '二里沟站开通',
    description: '6号线与16号线在二里沟实现换乘。',
    targetType: 'station',
    targetId: 'erligou',
    sourceUrl: 'https://zh.wikipedia.org/wiki/二里沟站',
  },
  {
    "eventDate": "2025-12-27",
    "title": "6号线南延潞阳站开通",
    "description": "6号线南延一站一区间开通，潞阳站投入运营。",
    "targetType": "station",
    "targetId": "luyang",
    "sourceUrl": "https://news.bjd.com.cn/2025/12/26/11487902.shtml"
  },
  {
    eventDate: '2026-06-30',
    title: '通运门站开通',
    targetType: 'station',
    targetId: 'tongyunmen',
    sourceUrl: 'https://zh.wikipedia.org/wiki/通运门站',
  }
],
};
