import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// 北京地铁 房山线：东管头南—阎村东，16 座车站。
// 站序按官网 lineStations 接口；上行开往 dongguantounan，下行开往 yancundong。
// 右侧行车，面对画布左→右站序，上行正线位于图上股，upRail = 'top'。
const data: LineDataInput = {
  topology: "linear",
  directions: {
  "up": "dongguantounan",
  "down": "yancundong",
  "upRail": "top"
},
  stations: [
  {
    "id": "dongguantounan",
    "name": "东管头南",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "16号线"
    ],
    "note": "北端终点，2020-12-31开通"
  },
  {
    "id": "shoujingmao",
    "name": "首经贸",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "10号线"
    ],
    "note": "2020-12-31 开通；地下岛式站台；换乘 10号线"
  },
  {
    "id": "huaxiangdongqiao",
    "name": "花乡东桥",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2020-12-31 开通；地下岛式站台"
  },
  {
    "id": "baipenyao",
    "name": "白盆窑",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2020-12-31 开通；地下侧式站台"
  },
  {
    "id": "guogongzhuang",
    "name": "郭公庄",
    "status": "运营中",
    "platformType": "double-island-4",
    "transferLines": [
      "9号线"
    ],
    "note": "地下双岛式站台；与9号线跨线运营"
  },
  {
    "id": "dabaotai",
    "name": "大葆台",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "半地下侧式站台"
  },
  {
    "id": "daotian",
    "name": "稻田",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2010-12-30 开通；高架岛式站台"
  },
  {
    "id": "zhangyang",
    "name": "长阳",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2010-12-30 开通；高架岛式站台"
  },
  {
    "id": "libafang",
    "name": "篱笆房",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2010-12-30 开通；高架岛式站台"
  },
  {
    "id": "guangyangcheng",
    "name": "广阳城",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2010-12-30 开通；高架岛式站台"
  },
  {
    "id": "liangxiangdaxuechengbei",
    "name": "良乡大学城北",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2010-12-30 开通；高架岛式站台"
  },
  {
    "id": "liangxiangdaxuecheng",
    "name": "良乡大学城",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2010-12-30 开通；高架岛式站台"
  },
  {
    "id": "liangxiangdaxuechengxi",
    "name": "良乡大学城西",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2010-12-30 开通；高架岛式站台"
  },
  {
    "id": "liangxiangnanguan",
    "name": "良乡南关",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2010-12-30 开通；高架侧式站台"
  },
  {
    "id": "suzhuang",
    "name": "苏庄",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2010-12-30 开通；高架侧式站台"
  },
  {
    "id": "yancundong",
    "name": "阎村东",
    "status": "运营中",
    "platformType": "double-island-4",
    "transferLines": [
      "燕房线"
    ],
    "note": "高架双岛式站台；与燕房线同台换乘；阎村车辆段接轨"
  }
],
  segments: [
    ...buildDoubleSegments([
      [
  "dongguantounan",
  "shoujingmao",
  "运营中",
  100
],
      [
  "shoujingmao",
  "huaxiangdongqiao",
  "运营中",
  100
],
      [
  "huaxiangdongqiao",
  "baipenyao",
  "运营中",
  100
],
      [
  "baipenyao",
  "guogongzhuang",
  "运营中",
  100
],
      [
  "guogongzhuang",
  "dabaotai",
  "运营中",
  100
],
      [
  "dabaotai",
  "daotian",
  "运营中",
  100
],
      [
  "daotian",
  "zhangyang",
  "运营中",
  100
],
      [
  "zhangyang",
  "libafang",
  "运营中",
  100
],
      [
  "libafang",
  "guangyangcheng",
  "运营中",
  100
],
      [
  "guangyangcheng",
  "liangxiangdaxuechengbei",
  "运营中",
  100
],
      [
  "liangxiangdaxuechengbei",
  "liangxiangdaxuecheng",
  "运营中",
  100
],
      [
  "liangxiangdaxuecheng",
  "liangxiangdaxuechengxi",
  "运营中",
  100
],
      [
  "liangxiangdaxuechengxi",
  "liangxiangnanguan",
  "运营中",
  100
],
      [
  "liangxiangnanguan",
  "suzhuang",
  "运营中",
  100
],
      [
  "suzhuang",
  "yancundong",
  "运营中",
  100
],
    ]),
  ],
  facilities: [
  {
    "id": "fac_c_dongguantounan_w",
    "kind": "crossover",
    "stationId": "dongguantounan",
    "side": "west",
    "order": 0,
    "crossoverType": "scissors"
  },
  {
    "id": "fac_tail_dongguantounan_w",
    "kind": "tail-track",
    "stationId": "dongguantounan",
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
    "id": "d_yancun",
    "name": "阎村车辆段",
    "status": "运营中",
    "note": "阎村东站东侧接轨",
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

export const beijingLineFangshan: SeedLine = {
  cityCode: 'beijing',
  code: "lineFangshan",
  name: "房山线",
  lineColor: "#D86018",
  logoUrl: null,
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(data),
  milestones: [
  {
    "eventDate": "2020-12-31",
    "title": "房山线北延开通试运营",
    "description": "房山线北延至东管头南站开通。",
    "targetType": "line",
      "sourceUrl": "https://www.bjfsh.gov.cn/zhxw/fsdt/202012/t20201231_40012134.shtml"
  }
],
};
