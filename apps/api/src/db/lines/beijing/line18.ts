import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// 北京地铁 18号线：马连洼—天通苑东，11 座车站。
// 站序按官网 lineStations 接口；上行开往 malianwa，下行开往 tiantongyuandong。
// 右侧行车，面对画布左→右站序，上行正线位于图上股，upRail = 'top'。
const data: LineDataInput = {
  topology: "linear",
  directions: {
  "up": "malianwa",
  "down": "tiantongyuandong",
  "upRail": "top"
},
  stations: [
  {
    "id": "malianwa",
    "name": "马连洼",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "16号线"
    ],
    "note": "2025-12-27 开通；地下岛式站台；换乘 16号线"
  },
  {
    "id": "shangdiruanjianyuan",
    "name": "上地软件园",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
      "note": "地下二层岛式站台；2025-12-27开通"
  },
  {
    "id": "dongbeiwang",
    "name": "东北旺",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
      "note": "地下二层岛式站台；2025-12-27开通"
  },
  {
    "id": "longzexi",
    "name": "龙泽西",
    "status": "运营中",
    "platformType": "double-island-4",
    "transferLines": [
      "13号线",
      "19号线"
    ],
    "note": "地下双岛四线站台；与13号线、19号线、东北环线换乘"
  },
  {
    "id": "huilongguanxidajie",
    "name": "回龙观西大街",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2025-12-27 开通；地下岛式站台"
  },
  {
    "id": "wenhualu",
    "name": "文华路",
    "status": "运营中",
    "platformType": "island-2side-3",
    "transferLines": [],
    "note": "地下一岛一侧式站台"
  },
  {
    "id": "huilongguandongdajie",
    "name": "回龙观东大街",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "8号线"
    ],
    "note": "2025-12-27 开通；地下岛式站台；换乘 8号线"
  },
  {
    "id": "huoyingdong",
    "name": "霍营东",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "小辛庄停车场接轨"
  },
  {
    "id": "tiantongyuan",
    "name": "天通苑",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "5号线"
    ],
    "note": "2025-12-27 开通；地下岛式站台；换乘 5号线"
  },
  {
    "id": "taipingzhuang",
    "name": "太平庄",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2025-12-27 开通；地下岛式站台"
  },
  {
    "id": "tiantongyuandong",
    "name": "天通苑东",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "17号线"
    ],
    "note": "东端终点，与17号线换乘"
  }
],
  segments: [
    ...buildDoubleSegments([
      [
  "malianwa",
  "shangdiruanjianyuan",
  "运营中",
  100
],
      [
  "shangdiruanjianyuan",
  "dongbeiwang",
  "运营中",
  100
],
      [
  "dongbeiwang",
  "longzexi",
  "运营中",
  100
],
      [
  "longzexi",
  "huilongguanxidajie",
  "运营中",
  100
],
      [
  "huilongguanxidajie",
  "wenhualu",
  "运营中",
  100
],
      [
  "wenhualu",
  "huilongguandongdajie",
  "运营中",
  100
],
      [
  "huilongguandongdajie",
  "huoyingdong",
  "运营中",
  100
],
      [
  "huoyingdong",
  "tiantongyuan",
  "运营中",
  100
],
      [
  "tiantongyuan",
  "taipingzhuang",
  "运营中",
  100
],
      [
  "taipingzhuang",
  "tiantongyuandong",
  "运营中",
  100
],
    ]),
  ],
  facilities: [
  {
    "id": "fac_c_malianwa_w",
    "kind": "crossover",
    "stationId": "malianwa",
    "side": "west",
    "order": 0,
    "crossoverType": "scissors"
  },
  {
    "id": "fac_tail_malianwa_w",
    "kind": "tail-track",
    "stationId": "malianwa",
    "side": "west",
    "order": 1,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true
  },
  {
    "id": "fac_c_tiantongyuandong_e",
    "kind": "crossover",
    "stationId": "tiantongyuandong",
    "side": "east",
    "order": 0,
    "crossoverType": "scissors"
  },
  {
    "id": "fac_tail_tiantongyuandong_e",
    "kind": "tail-track",
    "stationId": "tiantongyuandong",
    "side": "east",
    "order": 1,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true
  }
],
  depots: [
  {
    "id": "d_xiaoxinzhuang",
    "name": "小辛庄停车场",
    "status": "运营中",
    "note": "霍营东站东侧接轨，MTR图面可核",
    "anchor": {
      "type": "station",
      "stationId": "huoyingdong",
      "side": "east",
      "leadType": "double",
      "ySide": "up",
      "yDistance": 90
    }
  }
],
  customTracks: [],
};

export const beijingLine18: SeedLine = {
  cityCode: 'beijing',
  code: "line18",
  name: "18号线",
  lineColor: "#5753A2",
  logoUrl: null,
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(data),
  milestones: [
  {
    "eventDate": "2025-12-27",
    "title": "18号线一期开通试运营",
    "description": "马连洼至天通苑东段11座车站开通试运营。",
    "targetType": "line",
    "sourceUrl": "https://m.bjnews.com.cn/detail/1766805255129352.html"
  }
],
};
