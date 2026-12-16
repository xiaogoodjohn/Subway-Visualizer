import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// 北京地铁 13号线：西直门—东直门，17 座车站。
// 站序按官网 lineStations 接口；上行开往 xizhimen，下行开往 dongzhimen。
// 右侧行车，面对画布左→右站序，上行正线位于图上股，upRail = 'top'。
const data: LineDataInput = {
  topology: "linear",
  directions: {
  "up": "xizhimen",
  "down": "dongzhimen",
  "upRail": "top"
},
  stations: [
  {
    "id": "xizhimen",
    "name": "西直门",
    "status": "运营中",
    "platformType": "island-2side-3",
    "transferLines": [
      "2号线",
      "4号线"
    ],
    "note": "高架一岛两侧式站台（西班牙式）；与2号线、4号线换乘"
  },
  {
    "id": "dazhongsi",
    "name": "大钟寺",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "12号线"
    ],
    "note": "2002-09-28 开通；地面侧式站台；换乘 12号线"
  },
  {
    "id": "zhichunlu",
    "name": "知春路",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "10号线"
    ],
    "note": "2002-09-28 开通；地面侧式站台；换乘 10号线"
  },
  {
    "id": "wudaokou",
    "name": "五道口",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2002-09-28 开通；高架侧式站台"
  },
  {
    "id": "shangdi",
    "name": "上地",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2002-09-28 开通；地面侧式站台"
  },
  {
    "id": "qinghezhan",
    "name": "清河站",
    "status": "运营中",
    "platformType": "island",
    "transferLines": []
  },
  {
    "id": "xierqi",
    "name": "西二旗",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "昌平线"
    ],
    "note": "2002-09-28 开通；地面侧式站台；换乘 昌平线"
  },
  {
    "id": "longze",
    "name": "龙泽",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2002-09-28 开通；高架侧式站台"
  },
  {
    "id": "huilongguan",
    "name": "回龙观",
    "status": "运营中",
    "platformType": "double-island-4",
    "transferLines": [],
    "note": "地面双岛式站台"
  },
  {
    "id": "huoying",
    "name": "霍营",
    "status": "运营中",
    "platformType": "double-island-4",
    "transferLines": [
      "8号线"
    ],
    "note": "地面双岛式站台；回龙观车辆段接轨"
  },
  {
    "id": "lishuiqiao",
    "name": "立水桥",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "5号线"
    ],
    "note": "2003-01-28 开通；高架侧式站台；换乘 5号线"
  },
  {
    "id": "beiyuan",
    "name": "北苑",
    "status": "运营中",
    "platformType": "island-2side-3",
    "transferLines": [],
    "note": "地面一岛一侧式站台"
  },
  {
    "id": "wangjingxi",
    "name": "望京西",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "15号线",
      "17号线"
    ],
    "note": "2003-01-28 开通；地面侧式站台；换乘 15号线、17号线"
  },
  {
    "id": "shaoyaoju",
    "name": "芍药居",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "10号线"
    ],
    "note": "2003-01-28 开通；地面侧式站台；换乘 10号线"
  },
  {
    "id": "guangximen",
    "name": "光熙门",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "12号线"
    ],
    "note": "2003-01-28 开通；地面侧式站台；换乘 12号线"
  },
  {
    "id": "liufang",
    "name": "柳芳",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2003-01-28 开通；地面侧式站台"
  },
  {
    "id": "dongzhimen",
    "name": "东直门",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "2号线",
      "首都机场线"
    ],
    "note": "地下侧式站台；与2号线、首都机场线换乘"
  }
],
  segments: [
    ...buildDoubleSegments([
      [
  "xizhimen",
  "dazhongsi",
  "运营中",
  100
],
      [
  "dazhongsi",
  "zhichunlu",
  "运营中",
  100
],
      [
  "zhichunlu",
  "wudaokou",
  "运营中",
  100
],
      [
  "wudaokou",
  "shangdi",
  "运营中",
  100
],
      [
  "shangdi",
  "qinghezhan",
  "运营中",
  100
],
      [
  "qinghezhan",
  "xierqi",
  "运营中",
  100
],
      [
  "xierqi",
  "longze",
  "运营中",
  100
],
      [
  "longze",
  "huilongguan",
  "运营中",
  100
],
      [
  "huilongguan",
  "huoying",
  "运营中",
  100
],
      [
  "huoying",
  "lishuiqiao",
  "运营中",
  100
],
      [
  "lishuiqiao",
  "beiyuan",
  "运营中",
  100
],
      [
  "beiyuan",
  "wangjingxi",
  "运营中",
  100
],
      [
  "wangjingxi",
  "shaoyaoju",
  "运营中",
  100
],
      [
  "shaoyaoju",
  "guangximen",
  "运营中",
  100
],
      [
  "guangximen",
  "liufang",
  "运营中",
  100
],
      [
  "liufang",
  "dongzhimen",
  "运营中",
  100
],
    ]),
  ],
  facilities: [
  {
    "id": "fac_c_xizhimen13_w",
    "kind": "crossover",
    "stationId": "xizhimen",
    "side": "west",
    "order": 0,
    "crossoverType": "scissors"
  },
  {
    "id": "fac_tail_xizhimen13_w",
    "kind": "tail-track",
    "stationId": "xizhimen",
    "side": "west",
    "order": 1,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true
  },
  {
    "id": "fac_c_dongzhimen13_e",
    "kind": "crossover",
    "stationId": "dongzhimen",
    "side": "east",
    "order": 0,
    "crossoverType": "scissors"
  },
  {
    "id": "fac_tail_dongzhimen13_e",
    "kind": "tail-track",
    "stationId": "dongzhimen",
    "side": "east",
    "order": 1,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true
  }
],
  depots: [
  {
    "id": "d_huilongguan",
    "name": "回龙观车辆段",
    "status": "运营中",
    "note": "霍营站东侧接轨，MTR图面可核",
    "anchor": {
      "type": "station",
      "stationId": "huoying",
      "side": "east",
      "leadType": "double",
      "ySide": "up",
      "yDistance": 90
    }
  }
],
  customTracks: [],
};

export const beijingLine13: SeedLine = {
  cityCode: 'beijing',
  code: "line13",
  name: "13号线",
  lineColor: "#F4DA40",
  logoUrl: null,
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(data),
  milestones: [
  {
    "eventDate": "2002-09-28",
    "title": "13号线西段开通试运营",
    "description": "西直门至霍营段开通试运营。",
    "targetType": "line",
    "sourceUrl": "https://m.bjnews.com.cn/detail/1754487437129262.html"
  }
],
};
