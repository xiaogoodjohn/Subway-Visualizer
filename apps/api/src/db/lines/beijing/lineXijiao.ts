import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// 北京地铁 西郊线：香山—巴沟，6 座车站。
// 站序按官网 lineStations 接口；上行开往 bagou，下行开往 xiangshan。
// 右侧行车，面对画布左→右站序，上行正线位于图下股，upRail = 'bottom'。
const data: LineDataInput = {
  topology: "linear",
  directions: {
  "up": "bagou",
  "down": "xiangshan",
  "upRail": "bottom"
},
  stations: [
  {
    "id": "xiangshan",
    "name": "香山",
    "status": "运营中",
    "platformType": "single",
    "transferLines": [],
    "note": "地面单侧式站台；西端终点"
  },
  {
    "id": "guojiazhiwuyuan",
    "name": "国家植物园",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2017-12-30 开通；地面侧式站台"
  },
  {
    "id": "wanan",
    "name": "万安",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2017-12-30 开通；地面侧式站台"
  },
  {
    "id": "chapeng",
    "name": "茶棚",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2017-12-30 开通；地面侧式站台"
  },
  {
    "id": "yiheyuanximen",
    "name": "颐和园西门",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2017-12-30 开通；地面侧式站台"
  },
  {
    "id": "bagou",
    "name": "巴沟",
    "status": "运营中",
    "platformType": "single",
    "transferLines": [
      "10号线"
    ],
    "note": "地面单侧式站台；与10号线出站换乘；巴沟车辆段接轨"
  }
],
  segments: [
    ...buildDoubleSegments([
      [
  "xiangshan",
  "guojiazhiwuyuan",
  "运营中",
  100
],
      [
  "guojiazhiwuyuan",
  "wanan",
  "运营中",
  100
],
      [
  "wanan",
  "chapeng",
  "运营中",
  100
],
      [
  "chapeng",
  "yiheyuanximen",
  "运营中",
  100
],
      [
  "yiheyuanximen",
  "bagou",
  "运营中",
  100
],
    ]),
  ],
  facilities: [
  {
    "id": "fac_c_xiangshan_w",
    "kind": "crossover",
    "stationId": "xiangshan",
    "side": "west",
    "order": 0,
    "crossoverType": "scissors"
  },
  {
    "id": "fac_tail_xiangshan_w",
    "kind": "tail-track",
    "stationId": "xiangshan",
    "side": "west",
    "order": 1,
    "trackCount": 1,
    "length": 56,
    "hasBufferStop": true
  },
  {
    "id": "fac_c_bagou_e",
    "kind": "crossover",
    "stationId": "bagou",
    "side": "east",
    "order": 0,
    "crossoverType": "scissors"
  },
  {
    "id": "fac_tail_bagou_e",
    "kind": "tail-track",
    "stationId": "bagou",
    "side": "east",
    "order": 1,
    "trackCount": 1,
    "length": 56,
    "hasBufferStop": true
  }
],
  depots: [
  {
    "id": "d_bagou",
    "name": "巴沟车辆段",
    "status": "运营中",
    "note": "巴沟站东侧接轨",
    "anchor": {
      "type": "station",
      "stationId": "bagou",
      "side": "east",
      "leadType": "single",
      "ySide": "up",
      "yDistance": 80
    }
  }
],
  customTracks: [],
};

export const beijingLineXijiao: SeedLine = {
  cityCode: 'beijing',
  code: "lineXijiao",
  name: "西郊线",
  lineColor: "#E20621",
  logoUrl: null,
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(data),
  milestones: [
  {
    "eventDate": "2017-12-30",
    "title": "西郊线开通试运营",
    "description": "现代有轨电车西郊线巴沟至香山段开通试运营。",
    "targetType": "line",
    "sourceUrl": "http://jtw.beijing.gov.cn/xxgk/tpxw/201801/t20180108_342268.html"
  }
],
};
