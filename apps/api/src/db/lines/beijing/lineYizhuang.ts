import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// 北京地铁 亦庄线：宋家庄—亦庄火车站，14 座车站。
// 站序按官网 lineStations 接口；上行开往 songjiazhuang（进城），下行开往 yizhuanghuochezhan。
// 右侧行车，面对画布左→右站序，上行正线位于图上股，upRail = 'top'。
// 配线以 .cankao/MTR2.8.0.pdf（#e20072 正线 + 黑色配线）与 tmp/MTR2.svg（layer30/32 YZ、layer8 辅助、layer60 相交）逐站核对。
const data: LineDataInput = {
  topology: "linear",
  directions: {
  "up": "songjiazhuang",
  "down": "yizhuanghuochezhan",
  "upRail": "top"
},
  stations: [
  {
    "id": "songjiazhuang",
    "name": "宋家庄",
    "status": "运营中",
    "platformType": "island-2side-3",
    "transferLines": [
      "5号线",
      "10号线"
    ],
    "note": "2010-12-30 开通；地下西班牙式一岛两侧站台（3/1/2 三站台条）；换乘 5号线、10号线"
  },
  {
    "id": "xiaocun",
    "name": "肖村",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2010-12-30 开通；地下岛式站台"
  },
  {
    "id": "xiaohongmen",
    "name": "小红门",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2010-12-30 开通；地下岛式站台；站西单渡线"
  },
  {
    "id": "jiugong",
    "name": "旧宫",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2010-12-30 开通；高架侧式站台"
  },
  {
    "id": "yizhuangqiao",
    "name": "亦庄桥",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2010-12-30 开通；高架侧式站台；站西单渡线（/）及下行外侧副线"
  },
  {
    "id": "yizhuangwenhuayuan",
    "name": "亦庄文化园",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2010-12-30 开通；高架侧式站台"
  },
  {
    "id": "wanyuanjie",
    "name": "万源街",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2010-12-30 开通；高架侧式站台"
  },
  {
    "id": "rongjingdongjie",
    "name": "荣京东街",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2010-12-30 开通；高架侧式站台；站西单渡线（/）及下行外侧副线"
  },
  {
    "id": "rongchangdongjie",
    "name": "荣昌东街",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "亦庄T1线"
    ],
    "note": "2010-12-30 开通；高架侧式站台；与亦庄T1线立交换乘（无轨道联络）"
  },
  {
    "id": "tongjinanlu",
    "name": "同济南路",
    "status": "运营中",
    "platformType": "island-2side-3",
    "transferLines": [],
    "note": "2010-12-30 开通；高架一岛一侧三线站台（4/2/1道）；4号外侧股道两端接上行正线，站西/站东设单渡线"
  },
  {
    "id": "jinghailu",
    "name": "经海路",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2010-12-30 开通；高架侧式站台"
  },
  {
    "id": "ciqunan",
    "name": "次渠南",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2010-12-30 开通；地下岛式站台；站西单渡线"
  },
  {
    "id": "ciqu",
    "name": "次渠",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "17号线"
    ],
    "note": "2010-12-30 开通；地下岛式站台；2021-12-31 换乘 17号线"
  },
  {
    "id": "yizhuanghuochezhan",
    "name": "亦庄火车站",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "东端终点，2018-12-30 开通；地下岛式站台；站东剪刀后双股顺接台湖车辆段"
  }
],
  segments: [
    ...buildDoubleSegments([
      [
  "songjiazhuang",
  "xiaocun",
  "运营中",
  100
],
      [
  "xiaocun",
  "xiaohongmen",
  "运营中",
  100
],
      [
  "xiaohongmen",
  "jiugong",
  "运营中",
  100
],
      [
  "jiugong",
  "yizhuangqiao",
  "运营中",
  100
],
      [
  "yizhuangqiao",
  "yizhuangwenhuayuan",
  "运营中",
  100
],
      [
  "yizhuangwenhuayuan",
  "wanyuanjie",
  "运营中",
  100
],
      [
  "wanyuanjie",
  "rongjingdongjie",
  "运营中",
  100
],
      [
  "rongjingdongjie",
  "rongchangdongjie",
  "运营中",
  100
],
      [
  "rongchangdongjie",
  "tongjinanlu",
  "运营中",
  100
],
      [
  "tongjinanlu",
  "jinghailu",
  "运营中",
  100
],
      [
  "jinghailu",
  "ciqunan",
  "运营中",
  100
],
      [
  "ciqunan",
  "ciqu",
  "运营中",
  100
],
      [
  "ciqu",
  "yizhuanghuochezhan",
  "运营中",
  100
],
    ]),
  ],
  facilities: [
  {
    "id": "fac_tail_songjiazhuang_yizhuang_w",
    "kind": "tail-track",
    "stationId": "songjiazhuang",
    "side": "west",
    "order": 0,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true
  },
  {
    "id": "fac_c_songjiazhuang_yizhuang_e",
    "kind": "crossover",
    "stationId": "songjiazhuang",
    "side": "east",
    "order": 0,
    "crossoverType": "scissors"
  },
  {
    "id": "fac_c_xiaohongmen_w",
    "kind": "crossover",
    "stationId": "xiaohongmen",
    "side": "west",
    "order": 0,
    "crossoverType": "up-down"
  },
  {
    "id": "fac_c_yizhuangqiao_w",
    "kind": "crossover",
    "stationId": "yizhuangqiao",
    "side": "west",
    "order": 0,
    "crossoverType": "down-up"
  },
  {
    "id": "fac_c_rongjingdongjie_w",
    "kind": "crossover",
    "stationId": "rongjingdongjie",
    "side": "west",
    "order": 0,
    "crossoverType": "up-down"
  },
  {
    "id": "fac_c_ciqunan_w",
    "kind": "crossover",
    "stationId": "ciqunan",
    "side": "west",
    "order": 0,
    "crossoverType": "up-down"
  },
  {
    "id": "fac_c_yizhuanghuochezhan_w",
    "kind": "crossover",
    "stationId": "yizhuanghuochezhan",
    "side": "west",
    "order": 0,
    "crossoverType": "down-up"
  },
  {
    "id": "fac_c_yizhuanghuochezhan_e",
    "kind": "crossover",
    "stationId": "yizhuanghuochezhan",
    "side": "east",
    "order": 0,
    "crossoverType": "scissors"
  }
],
  depots: [
  {
    "id": "d_taihu",
    "name": "台湖车辆段",
    "status": "运营中",
    "note": "亦庄火车站站东剪刀后双股顺接，无独立车挡尾轨",
    "anchor": {
      "type": "station",
      "stationId": "yizhuanghuochezhan",
      "side": "east",
      "leadType": "double",
      "ySide": "up",
      "customLeadTrackIds": [
        "ct_taihu_depot_up",
        "ct_taihu_depot_down"
      ]
    }
  },
  {
    "id": "d_songjiazhuang_yizhuang",
    "name": "宋家庄停车场",
    "status": "运营中",
    "note": "宋家庄站东南接轨双引线，上股引线跨正线（无道岔交越）",
    "anchor": {
      "type": "station",
      "stationId": "songjiazhuang",
      "side": "east",
      "leadType": "double",
      "ySide": "down",
      "customLeadTrackIds": [
        "ct_sjz_yz_depot_down",
        "ct_sjz_yz_depot_up"
      ]
    }
  }
],
  customTracks: [
  {
    "id": "ct_sjz_yz_depot_down",
    "status": "运营中",
    "points": [
      { "stationId": "songjiazhuang", "dx": 64, "trackSlot": 1 },
      { "stationId": "songjiazhuang", "dx": 90, "trackSlot": 1 },
      { "stationId": "songjiazhuang", "dx": 139, "trackSlot": 8 }
    ]
  },
  {
    "id": "ct_sjz_yz_depot_up",
    "status": "运营中",
    "points": [
      { "stationId": "songjiazhuang", "dx": 74, "trackSlot": -1 },
      { "stationId": "songjiazhuang", "dx": 100, "trackSlot": -1 },
      { "stationId": "songjiazhuang", "dx": 165, "trackSlot": 8 }
    ],
    "hasBridgeGap": true
  },
  {
    "id": "ct_yizhuangqiao_w_siding",
    "status": "运营中",
    "note": "亦庄桥站西（单渡线外侧）下行正线（图下股）外侧避让/存车副线，两端回接下行正线",
    "points": [
      { "stationId": "yizhuangqiao", "dx": -62, "trackSlot": 1 },
      { "stationId": "yizhuangqiao", "dx": -78, "trackSlot": 2.6 },
      { "stationId": "yizhuangqiao", "dx": -130, "trackSlot": 2.6 },
      { "stationId": "yizhuangqiao", "dx": -146, "trackSlot": 1 }
    ]
  },
  {
    "id": "ct_tjnl_track4",
    "status": "运营中",
    "note": "同济南路站 4 号外侧股道（自站西上行正线分出，绕行 4/2 岛式站台外侧，站东汇回上行正线）",
    "points": [
      { "stationId": "tongjinanlu", "dx": -48, "trackSlot": -1 },
      { "stationId": "tongjinanlu", "dx": -32, "trackSlot": -2.6 },
      { "stationId": "tongjinanlu", "dx": 32, "trackSlot": -2.6 },
      { "stationId": "tongjinanlu", "dx": 48, "trackSlot": -1 }
    ]
  },
  {
    "id": "ct_tjnl_w_crossover",
    "status": "运营中",
    "note": "同济南路站西侧单渡线（/，下行正线连向上行正线 2 道）",
    "points": [
      { "stationId": "tongjinanlu", "dx": -42, "trackSlot": 1 },
      { "stationId": "tongjinanlu", "dx": -22, "trackSlot": -1 }
    ]
  },
  {
    "id": "ct_tjnl_e_crossover",
    "status": "运营中",
    "note": "同济南路站东侧单渡线（\\，4号外侧股道汇入点外侧，上行正线连向下行正线）",
    "points": [
      { "stationId": "tongjinanlu", "dx": 54, "trackSlot": -1 },
      { "stationId": "tongjinanlu", "dx": 74, "trackSlot": 1 }
    ]
  },
  {
    "id": "ct_taihu_depot_up",
    "status": "运营中",
    "note": "台湖车辆段上行侧出入段线（自亦庄火车站经 X 剪刀外侧 dx=+60 无缝 45° 弯入车辆段）",
    "points": [
      { "stationId": "yizhuanghuochezhan", "dx": 0, "trackSlot": -1 },
      { "stationId": "yizhuanghuochezhan", "dx": 60, "trackSlot": -1 },
      { "stationId": "yizhuanghuochezhan", "dx": 125, "trackSlot": -7.5 }
    ]
  },
  {
    "id": "ct_taihu_depot_down",
    "status": "运营中",
    "note": "台湖车辆段下行侧出入段线（自亦庄火车站经 X 剪刀外侧 dx=+60 无缝 45° 弯入车辆段）",
    "points": [
      { "stationId": "yizhuanghuochezhan", "dx": 0, "trackSlot": 1 },
      { "stationId": "yizhuanghuochezhan", "dx": 60, "trackSlot": 1 },
      { "stationId": "yizhuanghuochezhan", "dx": 145, "trackSlot": -7.5 }
    ]
  }
],
};

export const beijingLineYizhuang: SeedLine = {
  cityCode: 'beijing',
  code: "lineYizhuang",
  name: "亦庄线",
  lineColor: "#D0006F",
  logoUrl: null,
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(data),
  milestones: [
  {
    "eventDate": "2007-12-08",
    "title": "亦庄线开工建设",
    "description": "亦庄线（时称亦庄轻轨）与 6号线、8号线二期、10号线二期、大兴线同日集中开工。",
    "targetType": "line",
    "sourceUrl": "https://news.ifeng.com/c/7fYO2G9icoZ"
  },
  {
    "eventDate": "2010-12-30",
    "title": "亦庄线开通试运营",
    "description": "宋家庄至次渠段开通试运营。",
    "targetType": "line",
    "sourceUrl": "https://epaper.gmw.cn/gmrb/html/2011-01/04/nw.D110000gmrb_20110104_1-05.htm"
  },
  {
    "eventDate": "2018-12-30",
    "title": "亦庄火车站开通运营",
    "description": "次渠至亦庄火车站段开通，亦庄火车站自当日首班车起投入运营。",
    "targetType": "station",
    "targetId": "yizhuanghuochezhan",
    "sourceUrl": "https://www.sohu.com/a/285761191_148781"
  },
  {
    "eventDate": "2021-12-31",
    "title": "次渠站换乘17号线",
    "description": "17号线南段（嘉会湖—十里河）开通，次渠站启用换乘亦庄线。",
    "targetType": "station",
    "targetId": "ciqu",
    "sourceUrl": "https://www.mtr.bj.cn/service/line/line-17.html"
  }
],
};
