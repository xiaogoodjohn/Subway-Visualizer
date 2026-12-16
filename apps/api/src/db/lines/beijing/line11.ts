import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// 北京地铁 11号线：模式口—新首钢，4 座车站。
// 站序按官网 lineStations 接口；上行开往 xinshougang，下行开往 moshikou。
// 右侧行车，面对画布左→右站序，上行正线位于图下股，upRail = 'bottom'。
const data: LineDataInput = {
  topology: "linear",
  directions: {
  "up": "xinshougang",
  "down": "moshikou",
  "upRail": "bottom"
},
  stations: [
  {
    "id": "moshikou",
    "name": "模式口",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "地下侧式站台；2023-12-30开通"
  },
  {
    "id": "jinanqiao",
    "name": "金安桥",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "6号线",
      "S1线"
    ],
    "note": "2021-12-31 开通；地下岛式站台；换乘 6号线、S1线"
  },
  {
    "id": "beixinan",
    "name": "北辛安",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2021-12-31 开通；地下岛式站台"
  },
  {
    "id": "xinshougang",
    "name": "新首钢",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "一期西端终点；二期车辆基地规划中"
  }
],
  segments: [
    ...buildDoubleSegments([
      [
  "moshikou",
  "jinanqiao",
  "运营中",
  100
],
      [
  "jinanqiao",
  "beixinan",
  "运营中",
  100
],
      [
  "beixinan",
  "xinshougang",
  "运营中",
  100
],
    ]),
  ],
  facilities: [
  {
    "id": "fac_c_moshikou_w",
    "kind": "crossover",
    "stationId": "moshikou",
    "side": "west",
    "order": 0,
    "crossoverType": "scissors"
  },
  {
    "id": "fac_tail_moshikou_w",
    "kind": "tail-track",
    "stationId": "moshikou",
    "side": "west",
    "order": 1,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true
  },
  {
    "id": "fac_c_xinshougang_e",
    "kind": "crossover",
    "stationId": "xinshougang",
    "side": "east",
    "order": 0,
    "crossoverType": "scissors"
  },
  {
    "id": "fac_tail_xinshougang_e",
    "kind": "tail-track",
    "stationId": "xinshougang",
    "side": "east",
    "order": 1,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true
  }
],
  depots: [],
  customTracks: [],
};

export const beijingLine11: SeedLine = {
  cityCode: 'beijing',
  code: "line11",
  name: "11号线",
  lineColor: "#ED796B",
  logoUrl: null,
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(data),
  milestones: [
  {
    "eventDate": "2023-12-30",
    "title": "11号线模式口站开通",
    "description": "11号线西段剩余段模式口站开通，一期4站全部运营。",
    "targetType": "station",
    "targetId": "moshikou",
    "sourceUrl": "https://m.bjnews.com.cn/detail/1703911260129219.html"
  }
],
};
