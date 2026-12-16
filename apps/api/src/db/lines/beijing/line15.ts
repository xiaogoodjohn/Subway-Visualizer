import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// 北京地铁 15号线：俸伯—清华东路西口，20 座车站。
// 站序按官网 lineStations 接口；上行开往 fengbo，下行开往 qinghuadongluxikou。
// 右侧行车，面对画布左→右站序，上行正线位于图上股，upRail = 'top'。
const data: LineDataInput = {
  topology: "linear",
  directions: {
  "up": "fengbo",
  "down": "qinghuadongluxikou",
  "upRail": "top"
},
  stations: [
  {
    "id": "fengbo",
    "name": "俸伯",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "东端终点；俸伯停车场接轨"
  },
  {
    "id": "shunyi",
    "name": "顺义",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2011-12-31 开通；地下岛式站台"
  },
  {
    "id": "shimen",
    "name": "石门",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2011-12-31 开通；地下岛式站台"
  },
  {
    "id": "nanfaxin",
    "name": "南法信",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2011-12-31 开通；半地下岛式35站台"
  },
  {
    "id": "houshayu",
    "name": "后沙峪",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2010-12-30 开通；高架岛式站台"
  },
  {
    "id": "hualikan",
    "name": "花梨坎",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2010-12-30 开通；高架岛式站台"
  },
  {
    "id": "guozhan",
    "name": "国展",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2010-12-30 开通；高架岛式站台"
  },
  {
    "id": "sunhe",
    "name": "孙河",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2010-12-30 开通；高架岛式站台"
  },
  {
    "id": "maquanying",
    "name": "马泉营",
    "status": "运营中",
    "platformType": "double-island-4",
    "transferLines": [],
    "note": "地下双岛式站台；马泉营车辆段接轨"
  },
  {
    "id": "cuigezhuang",
    "name": "崔各庄",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2010-12-30 开通；地下岛式站台"
  },
  {
    "id": "wangjingdong",
    "name": "望京东",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2016-12-31 开通；地下岛式站台"
  },
  {
    "id": "wangjing",
    "name": "望京",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "14号线"
    ],
    "note": "2010-12-30 开通；地下岛式站台；换乘 14号线"
  },
  {
    "id": "wangjingxi",
    "name": "望京西",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "13号线",
      "17号线"
    ],
    "note": "2010-12-30 开通；地下岛式站台；换乘 13号线、17号线"
  },
  {
    "id": "guanzhuang",
    "name": "关庄",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2014-12-28 开通；地下岛式站台"
  },
  {
    "id": "datunludong",
    "name": "大屯路东",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "5号线"
    ],
    "note": "2015-12-26 开通；地下岛式站台；换乘 5号线"
  },
  {
    "id": "anlilu",
    "name": "安立路",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2014-12-28 开通；地下岛式站台"
  },
  {
    "id": "aolinpikegongyuan",
    "name": "奥林匹克公园",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "8号线"
    ],
    "note": "2014-12-28 开通；地下岛式站台；换乘 8号线"
  },
  {
    "id": "beishatan",
    "name": "北沙滩",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2014-12-28 开通；地下岛式站台"
  },
  {
    "id": "liudaokou",
    "name": "六道口",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "昌平线"
    ],
    "note": "2014-12-28 开通；地下岛式站台；换乘 昌平线"
  },
  {
    "id": "qinghuadongluxikou",
    "name": "清华东路西口",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "18号线"
    ],
    "note": "地下侧式站台；西端终点，预留13号线换乘"
  }
],
  segments: [
    ...buildDoubleSegments([
      [
  "fengbo",
  "shunyi",
  "运营中",
  100
],
      [
  "shunyi",
  "shimen",
  "运营中",
  100
],
      [
  "shimen",
  "nanfaxin",
  "运营中",
  100
],
      [
  "nanfaxin",
  "houshayu",
  "运营中",
  100
],
      [
  "houshayu",
  "hualikan",
  "运营中",
  100
],
      [
  "hualikan",
  "guozhan",
  "运营中",
  100
],
      [
  "guozhan",
  "sunhe",
  "运营中",
  100
],
      [
  "sunhe",
  "maquanying",
  "运营中",
  100
],
      [
  "maquanying",
  "cuigezhuang",
  "运营中",
  100
],
      [
  "cuigezhuang",
  "wangjingdong",
  "运营中",
  100
],
      [
  "wangjingdong",
  "wangjing",
  "运营中",
  100
],
      [
  "wangjing",
  "wangjingxi",
  "运营中",
  100
],
      [
  "wangjingxi",
  "guanzhuang",
  "运营中",
  100
],
      [
  "guanzhuang",
  "datunludong",
  "运营中",
  100
],
      [
  "datunludong",
  "anlilu",
  "运营中",
  100
],
      [
  "anlilu",
  "aolinpikegongyuan",
  "运营中",
  100
],
      [
  "aolinpikegongyuan",
  "beishatan",
  "运营中",
  100
],
      [
  "beishatan",
  "liudaokou",
  "运营中",
  100
],
      [
  "liudaokou",
  "qinghuadongluxikou",
  "运营中",
  100
],
    ]),
  ],
  facilities: [
  {
    "id": "fac_c_fengbo_w",
    "kind": "crossover",
    "stationId": "fengbo",
    "side": "west",
    "order": 0,
    "crossoverType": "scissors"
  },
  {
    "id": "fac_tail_fengbo_w",
    "kind": "tail-track",
    "stationId": "fengbo",
    "side": "west",
    "order": 1,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true
  },
  {
    "id": "fac_c_qinghuadongluxikou_e",
    "kind": "crossover",
    "stationId": "qinghuadongluxikou",
    "side": "east",
    "order": 0,
    "crossoverType": "scissors"
  },
  {
    "id": "fac_tail_qinghuadongluxikou_e",
    "kind": "tail-track",
    "stationId": "qinghuadongluxikou",
    "side": "east",
    "order": 1,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true
  }
],
  depots: [
  {
    "id": "d_maquanying",
    "name": "马泉营车辆段",
    "status": "运营中",
    "note": "亦称香江北路车辆段；马泉营站西侧接轨，兼服14号线",
    "anchor": {
      "type": "station",
      "stationId": "maquanying",
      "side": "west",
      "leadType": "double",
      "ySide": "up",
      "yDistance": 90
    }
  },
  {
    "id": "d_fengbo",
    "name": "俸伯停车场",
    "status": "运营中",
    "note": "俸伯站西侧接轨",
    "anchor": {
      "type": "station",
      "stationId": "fengbo",
      "side": "west",
      "leadType": "double",
      "ySide": "up",
      "yDistance": 90
    }
  }
],
  customTracks: [],
};

export const beijingLine15: SeedLine = {
  cityCode: 'beijing',
  code: "line15",
  name: "15号线",
  lineColor: "#653279",
  logoUrl: null,
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(data),
  milestones: [
  {
    "eventDate": "2010-12-30",
    "title": "15号线一期中段开通",
    "description": "望京西至后沙峪段开通试运营。",
    "targetType": "line",
    "sourceUrl": "https://epaper.gmw.cn/gmrb/html/2011-01/04/nw.D110000gmrb_20110104_1-05.htm"
  }
],
};
