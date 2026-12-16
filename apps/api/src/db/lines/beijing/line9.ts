import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// 北京地铁 9号线：郭公庄—国家图书馆，13 座车站。
// 站序按官网 lineStations 接口；上行开往 guojiatushuguan，下行开往 guogongzhuang。
// 右侧行车，面对画布左→右站序，上行正线位于图下股，upRail = 'bottom'。
const data: LineDataInput = {
  topology: "linear",
  directions: {
  "up": "guojiatushuguan",
  "down": "guogongzhuang",
  "upRail": "bottom"
},
  stations: [
  {
    "id": "guogongzhuang",
    "name": "郭公庄",
    "status": "运营中",
    "platformType": "double-island-4",
    "transferLines": [
      "房山线"
    ],
    "note": "地下双岛四线站台；与房山线跨线运营，郭公庄车辆段接轨"
  },
  {
    "id": "fengtaikejiyuan",
    "name": "丰台科技园",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2011-12-31 开通；地下岛式站台"
  },
  {
    "id": "keyilu",
    "name": "科怡路",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2011-12-31 开通；地下岛式站台"
  },
  {
    "id": "fengtainanlu",
    "name": "丰台南路",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "16号线"
    ],
    "note": "2011-12-31 开通；地下岛式站台；换乘 16号线"
  },
  {
    "id": "fengtaidongdajie",
    "name": "丰台东大街",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2012-10-12 开通；地下岛式站台"
  },
  {
    "id": "qilizhuang",
    "name": "七里庄",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "14号线"
    ],
    "note": "2011-12-31 开通；地下岛式站台；换乘 14号线"
  },
  {
    "id": "liuliqiao",
    "name": "六里桥",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "10号线"
    ],
    "note": "2011-12-31 开通；地下侧式站台；换乘 10号线"
  },
  {
    "id": "liuliqiaodong",
    "name": "六里桥东",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2011-12-31 开通；地下岛式站台"
  },
  {
    "id": "beijingxizhan",
    "name": "北京西站",
    "status": "运营中",
    "platformType": "double-island-4",
    "transferLines": [],
    "note": "地下双岛四线站台；与7号线、城市副中心线换乘"
  },
  {
    "id": "junshibowuguan",
    "name": "军事博物馆",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "1号线"
    ],
    "note": "2013-12-21 开通；地下岛式站台；换乘 1号线"
  },
  {
    "id": "baiduizi",
    "name": "白堆子",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2012-12-30 开通；地下岛式站台"
  },
  {
    "id": "baishiqiaonan",
    "name": "白石桥南",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "6号线"
    ],
    "note": "2012-12-30 开通；地下岛式站台；换乘 6号线"
  },
  {
    "id": "guojiatushuguan",
    "name": "国家图书馆",
    "status": "运营中",
    "platformType": "double-island-4",
    "transferLines": [
      "4号线",
      "16号线"
    ],
    "note": "地下双岛四线站台；与4号线、16号线换乘"
  }
],
  segments: [
    ...buildDoubleSegments([
      [
  "guogongzhuang",
  "fengtaikejiyuan",
  "运营中",
  100
],
      [
  "fengtaikejiyuan",
  "keyilu",
  "运营中",
  100
],
      [
  "keyilu",
  "fengtainanlu",
  "运营中",
  100
],
      [
  "fengtainanlu",
  "fengtaidongdajie",
  "运营中",
  100
],
      [
  "fengtaidongdajie",
  "qilizhuang",
  "运营中",
  100
],
      [
  "qilizhuang",
  "liuliqiao",
  "运营中",
  100
],
      [
  "liuliqiao",
  "liuliqiaodong",
  "运营中",
  100
],
      [
  "liuliqiaodong",
  "beijingxizhan",
  "运营中",
  100
],
      [
  "beijingxizhan",
  "junshibowuguan",
  "运营中",
  100
],
      [
  "junshibowuguan",
  "baiduizi",
  "运营中",
  100
],
      [
  "baiduizi",
  "baishiqiaonan",
  "运营中",
  100
],
      [
  "baishiqiaonan",
  "guojiatushuguan",
  "运营中",
  100
],
    ]),
  ],
  facilities: [
  {
    "id": "fac_c_guogongzhuang_w",
    "kind": "crossover",
    "stationId": "guogongzhuang",
    "side": "west",
    "order": 0,
    "crossoverType": "scissors"
  },
  {
    "id": "fac_tail_guogongzhuang_w",
    "kind": "tail-track",
    "stationId": "guogongzhuang",
    "side": "west",
    "order": 1,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": false,
    "targetLineName": "房山线",
    "note": "郭公庄站与房山线跨线贯通直连"
  },
  {
    "id": "fac_c_guojiatushuguan_e",
    "kind": "crossover",
    "stationId": "guojiatushuguan",
    "side": "east",
    "order": 0,
    "crossoverType": "scissors"
  },
  {
    "id": "fac_tail_guojiatushuguan_e",
    "kind": "tail-track",
    "stationId": "guojiatushuguan",
    "side": "east",
    "order": 1,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true
  }
],
  depots: [
  {
    "id": "d_guogongzhuang",
    "name": "郭公庄车辆段",
    "status": "运营中",
    "note": "郭公庄站南侧接轨；房山线跨线车借用停放",
    "anchor": {
      "type": "station",
      "stationId": "guogongzhuang",
      "side": "west",
      "leadType": "double",
      "ySide": "down",
      "yDistance": 90
    }
  }
],
  customTracks: [],
};

export const beijingLine9: SeedLine = {
  cityCode: 'beijing',
  code: "line9",
  name: "9号线",
  lineColor: "#97D700",
  logoUrl: null,
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(data),
  milestones: [
  {
    "eventDate": "2011-12-31",
    "title": "9号线南段开通试运营",
    "description": "郭公庄至北京西站段开通试运营。",
    "targetType": "line",
    "sourceUrl": "https://jtgl.beijing.gov.cn/jgj/jgxx/94246/mtlj/152916/index.html"
  }
],
};
