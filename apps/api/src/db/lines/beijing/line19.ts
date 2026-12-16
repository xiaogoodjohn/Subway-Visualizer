import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// 北京地铁 19号线：牡丹园—新宫，10 座车站。
// 站序按官网 lineStations 接口；上行开往 mudanyuan，下行开往 xingong。
// 右侧行车，面对画布左→右站序，上行正线位于图上股，upRail = 'top'。
const data: LineDataInput = {
  topology: "linear",
  directions: {
  "up": "mudanyuan",
  "down": "xingong",
  "upRail": "top"
},
  stations: [
  {
    "id": "mudanyuan",
    "name": "牡丹园",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "10号线"
    ],
    "note": "北端终点"
  },
  {
    "id": "beitaipingzhuang",
    "name": "北太平庄",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "12号线"
    ],
    "note": "2022-07-30 开通；地下岛式站台；换乘 12号线"
  },
  {
    "id": "jishuitan",
    "name": "积水潭",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "2号线"
    ],
    "note": "2021-12-31 开通；地下岛式站台；换乘 2号线"
  },
  {
    "id": "pinganli",
    "name": "平安里",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "4号线",
      "6号线"
    ],
    "note": "2022-07-30 开通；地下岛式站台；换乘 4号线、6号线"
  },
  {
    "id": "taipingqiao",
    "name": "太平桥",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "1号线",
      "2号线"
    ],
    "note": "2022-07-30 开通；地下岛式站台；换乘 1号线、2号线"
  },
  {
    "id": "niujie",
    "name": "牛街",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "7号线"
    ],
    "note": "2021-12-31 开通；地下岛式站台；换乘 7号线"
  },
  {
    "id": "jingfengmen",
    "name": "景风门",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "14号线"
    ],
    "note": "2022-07-30 开通；地下岛式站台；换乘 14号线"
  },
  {
    "id": "caoqiao",
    "name": "草桥",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "10号线",
      "大兴机场线"
    ],
    "note": "2021-12-31 开通；地下岛式站台；换乘 10号线、大兴机场线"
  },
  {
    "id": "xinfadi",
    "name": "新发地",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2021-12-31 开通；地下岛式站台"
  },
  {
    "id": "xingong",
    "name": "新宫",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "4号线"
    ],
    "note": "南端终点；新宫车辆段接轨"
  }
],
  segments: [
    ...buildDoubleSegments([
      [
  "mudanyuan",
  "beitaipingzhuang",
  "运营中",
  100
],
      [
  "beitaipingzhuang",
  "jishuitan",
  "运营中",
  100
],
      [
  "jishuitan",
  "pinganli",
  "运营中",
  100
],
      [
  "pinganli",
  "taipingqiao",
  "运营中",
  100
],
      [
  "taipingqiao",
  "niujie",
  "运营中",
  100
],
      [
  "niujie",
  "jingfengmen",
  "运营中",
  100
],
      [
  "jingfengmen",
  "caoqiao",
  "运营中",
  100
],
      [
  "caoqiao",
  "xinfadi",
  "运营中",
  100
],
      [
  "xinfadi",
  "xingong",
  "运营中",
  100
],
    ]),
  ],
  facilities: [
  {
    "id": "fac_c_mudanyuan_w",
    "kind": "crossover",
    "stationId": "mudanyuan",
    "side": "west",
    "order": 0,
    "crossoverType": "scissors"
  },
  {
    "id": "fac_tail_mudanyuan_w",
    "kind": "tail-track",
    "stationId": "mudanyuan",
    "side": "west",
    "order": 1,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true
  },
  {
    "id": "fac_c_xingong_e",
    "kind": "crossover",
    "stationId": "xingong",
    "side": "east",
    "order": 0,
    "crossoverType": "scissors"
  },
  {
    "id": "fac_tail_xingong_e",
    "kind": "tail-track",
    "stationId": "xingong",
    "side": "east",
    "order": 1,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true
  }
],
  depots: [
  {
    "id": "d_xingong",
    "name": "新宫车辆段",
    "status": "运营中",
    "note": "新宫站西侧接轨",
    "anchor": {
      "type": "station",
      "stationId": "xingong",
      "side": "west",
      "leadType": "double",
      "ySide": "up",
      "yDistance": 90
    }
  }
],
  customTracks: [],
};

export const beijingLine19: SeedLine = {
  cityCode: 'beijing',
  code: "line19",
  name: "19号线",
  lineColor: "#D3A6C8",
  logoUrl: null,
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(data),
  milestones: [
  {
    "eventDate": "2021-12-31",
    "title": "19号线一期开通试运营",
    "description": "新宫至牡丹园段开通试运营。",
    "targetType": "line",
    "sourceUrl": "https://m.bjnews.com.cn/detail/164090491714141.html"
  }
],
};
