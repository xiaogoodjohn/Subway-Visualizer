import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// 北京地铁 燕房线：燕山—阎村东，9 座车站。
// 站序按官网 lineStations 接口；上行开往 yancundong，下行开往 yanshan。
// 右侧行车，面对画布左→右站序，上行正线位于图下股，upRail = 'bottom'。
const data: LineDataInput = {
  topology: "linear",
  directions: {
  "up": "yancundong",
  "down": "yanshan",
  "upRail": "bottom"
},
  stations: [
  {
    "id": "yanshan",
    "name": "燕山",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "西端终点"
  },
  {
    "id": "fangshanchengguan",
    "name": "房山城关",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2017-12-30 开通；高架岛式站台"
  },
  {
    "id": "raoyuefu",
    "name": "饶乐府",
    "status": "运营中",
    "platformType": "island-2side-3",
    "transferLines": [],
    "note": "高架一岛一侧式站台"
  },
  {
    "id": "magezhuang",
    "name": "马各庄",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2017-12-30 开通；高架岛式站台"
  },
  {
    "id": "dashihedong",
    "name": "大石河东",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2017-12-30 开通；高架侧式站台"
  },
  {
    "id": "xingcheng",
    "name": "星城",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2017-12-30 开通；高架岛式站台"
  },
  {
    "id": "yancun",
    "name": "阎村",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2017-12-30 开通；高架岛式站台"
  },
  {
    "id": "zicaowu",
    "name": "紫草坞",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2017-12-30 开通；高架岛式站台"
  },
  {
    "id": "yancundong",
    "name": "阎村东",
    "status": "运营中",
    "platformType": "double-island-4",
    "transferLines": [
      "房山线"
    ],
    "note": "高架双岛式站台；与房山线同台换乘；阎村北停车场接轨"
  }
],
  segments: [
    ...buildDoubleSegments([
      [
  "yanshan",
  "fangshanchengguan",
  "运营中",
  100
],
      [
  "fangshanchengguan",
  "raoyuefu",
  "运营中",
  100
],
      [
  "raoyuefu",
  "magezhuang",
  "运营中",
  100
],
      [
  "magezhuang",
  "dashihedong",
  "运营中",
  100
],
      [
  "dashihedong",
  "xingcheng",
  "运营中",
  100
],
      [
  "xingcheng",
  "yancun",
  "运营中",
  100
],
      [
  "yancun",
  "zicaowu",
  "运营中",
  100
],
      [
  "zicaowu",
  "yancundong",
  "运营中",
  100
],
    ]),
  ],
  facilities: [
  {
    "id": "fac_c_yanshan_w",
    "kind": "crossover",
    "stationId": "yanshan",
    "side": "west",
    "order": 0,
    "crossoverType": "scissors"
  },
  {
    "id": "fac_tail_yanshan_w",
    "kind": "tail-track",
    "stationId": "yanshan",
    "side": "west",
    "order": 1,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true
  },
  {
    "id": "fac_c_yancundong_e",
    "kind": "crossover",
    "stationId": "yancundong",
    "side": "east",
    "order": 0,
    "crossoverType": "scissors"
  },
  {
    "id": "fac_tail_yancundong_e",
    "kind": "tail-track",
    "stationId": "yancundong",
    "side": "east",
    "order": 1,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true
  }
],
  depots: [
  {
    "id": "d_yancunbei",
    "name": "阎村北停车场",
    "status": "运营中",
    "note": "阎村东站附近接轨",
    "anchor": {
      "type": "station",
      "stationId": "yancundong",
      "side": "east",
      "leadType": "double",
      "ySide": "up",
      "yDistance": 90
    }
  }
],
  customTracks: [],
};

export const beijingLineYanfang: SeedLine = {
  cityCode: 'beijing',
  code: "lineYanfang",
  name: "燕房线",
  lineColor: "#D86018",
  logoUrl: null,
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(data),
  milestones: [
  {
    "eventDate": "2017-12-30",
    "title": "燕房线开通试运营",
    "description": "燕房线及房山线阎村东至苏庄一站一区间开通试运营。",
    "targetType": "line",
    "sourceUrl": "https://jtw.beijing.gov.cn/xxgk/xwfbh/201912/t20191209_1007565.html"
  }
],
};
