import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// 北京地铁 大兴机场线：大兴机场—草桥，3 座车站。
// 站序按官网 lineStations 接口；上行开往 caoqiao，下行开往 daxingjichang。
// 右侧行车，面对画布左→右站序，上行正线位于图下股，upRail = 'bottom'。
const data: LineDataInput = {
  topology: "linear",
  directions: {
  "up": "caoqiao",
  "down": "daxingjichang",
  "upRail": "bottom"
},
  stations: [
  {
    "id": "daxingjichang",
    "name": "大兴机场",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "地下侧式站台；南端终点，大兴机场停车场接轨"
  },
  {
    "id": "daxingxincheng",
    "name": "大兴新城",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "地下岛式站台；磁各庄车辆段接轨"
  },
  {
    "id": "caoqiao",
    "name": "草桥",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "10号线",
      "19号线"
    ],
    "note": "地下侧式站台；与10号线、19号线换乘"
  }
],
  segments: [
    ...buildDoubleSegments([
      [
  "daxingjichang",
  "daxingxincheng",
  "运营中",
  100
],
      [
  "daxingxincheng",
  "caoqiao",
  "运营中",
  100
],
    ]),
  ],
  facilities: [
  {
    "id": "fac_c_daxingjichang_w",
    "kind": "crossover",
    "stationId": "daxingjichang",
    "side": "west",
    "order": 0,
    "crossoverType": "scissors"
  },
  {
    "id": "fac_tail_daxingjichang_w",
    "kind": "tail-track",
    "stationId": "daxingjichang",
    "side": "west",
    "order": 1,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true
  },
  {
    "id": "fac_c_caoqiao_e",
    "kind": "crossover",
    "stationId": "caoqiao",
    "side": "east",
    "order": 0,
    "crossoverType": "scissors"
  },
  {
    "id": "fac_tail_caoqiao_e",
    "kind": "tail-track",
    "stationId": "caoqiao",
    "side": "east",
    "order": 1,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true
  }
],
  depots: [
  {
    "id": "d_cigezhuang",
    "name": "磁各庄车辆段",
    "status": "运营中",
    "note": "大兴新城站西侧接轨",
    "anchor": {
      "type": "station",
      "stationId": "daxingxincheng",
      "side": "west",
      "leadType": "double",
      "ySide": "down",
      "yDistance": 90
    }
  },
  {
    "id": "d_daxingjichang",
    "name": "大兴机场停车场",
    "status": "运营中",
    "note": "大兴机场站西侧接轨",
    "anchor": {
      "type": "station",
      "stationId": "daxingjichang",
      "side": "west",
      "leadType": "double",
      "ySide": "down",
      "yDistance": 90
    }
  }
],
  customTracks: [],
};

export const beijingLineDaxingAirport: SeedLine = {
  cityCode: 'beijing',
  code: "lineDaxingAirport",
  name: "大兴机场线",
  lineColor: "#004A9C",
  logoUrl: null,
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(data),
  milestones: [
  {
    "eventDate": "2019-09-26",
    "title": "大兴机场线开通试运营",
    "description": "草桥至大兴机场段开通试运营。",
    "targetType": "line",
    "sourceUrl": "https://xinwen.bjd.com.cn/content/s65b26df1e4b09ed1ddfacf26.html"
  }
],
};
