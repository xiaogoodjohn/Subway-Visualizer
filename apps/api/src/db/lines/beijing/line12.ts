import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// 北京地铁 12号线：四季青桥—东坝北，20 座车站。
// 站序按官网 lineStations 接口；上行开往 dongbabei，下行开往 sijiqingqiao。
// 右侧行车，面对画布左→右站序，上行正线位于图下股，upRail = 'bottom'。
const data: LineDataInput = {
  topology: "linear",
  directions: {
  "up": "dongbabei",
  "down": "sijiqingqiao",
  "upRail": "bottom"
},
  stations: [
  {
    "id": "sijiqingqiao",
    "name": "四季青桥",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "西端终点；田村停车场接轨"
  },
  {
    "id": "landianchang",
    "name": "蓝靛厂",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2024-12-15 开通；地下岛式站台"
  },
  {
    "id": "changchunqiao",
    "name": "长春桥",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "10号线"
    ],
    "note": "2024-12-15 开通；地下岛式站台；换乘 10号线"
  },
  {
    "id": "suzhouqiao",
    "name": "苏州桥",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "16号线"
    ],
    "note": "2024-12-15 开通；地下岛式站台；换乘 16号线"
  },
  {
    "id": "renmindaxue",
    "name": "人民大学",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "4号线"
    ],
    "note": "地下分离岛式站台"
  },
  {
    "id": "dazhongsi",
    "name": "大钟寺",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "13号线"
    ],
    "note": "2024-12-15 开通；地下岛式站台；换乘 13号线"
  },
  {
    "id": "jimenqiao",
    "name": "蓟门桥",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "昌平线"
    ],
    "note": "2024-12-15 开通；地下岛式站台；换乘 昌平线"
  },
  {
    "id": "beitaipingzhuang",
    "name": "北太平庄",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "19号线"
    ],
    "note": "2024-12-15 开通；地下岛式站台；换乘 19号线"
  },
  {
    "id": "madianqiao",
    "name": "马甸桥",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2024-12-15 开通；地下岛式站台"
  },
  {
    "id": "anhuaqiao",
    "name": "安华桥",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "8号线"
    ],
    "note": "2024-12-15 开通；地下岛式站台；换乘 8号线"
  },
  {
    "id": "anzhenqiao",
    "name": "安贞桥",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "地下分离岛式站台"
  },
  {
    "id": "hepingxiqiao",
    "name": "和平西桥",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "5号线"
    ],
    "note": "地下分离岛式站台"
  },
  {
    "id": "guangximen",
    "name": "光熙门",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "13号线"
    ],
    "note": "2024-12-15 开通；地下岛式站台；换乘 13号线"
  },
  {
    "id": "xibahe",
    "name": "西坝河",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "17号线"
    ],
    "note": "2024-12-15 开通；地下岛式站台；换乘 17号线"
  },
  {
    "id": "sanyuanqiao",
    "name": "三元桥",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "10号线",
      "首都机场线"
    ],
    "note": "2024-12-15 开通；地下岛式站台；换乘 10号线、首都机场线"
  },
  {
    "id": "jiangtaixi",
    "name": "将台西",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2024-12-15 开通；地下岛式站台"
  },
  {
    "id": "gaojiayuan",
    "name": "高家园",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "14号线"
    ],
    "note": "2024-12-15 开通；地下岛式站台；换乘 14号线"
  },
  {
    "id": "tuofangying",
    "name": "驼房营",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2024-12-15 开通；地下侧式站台"
  },
  {
    "id": "dongbaxi",
    "name": "东坝西",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2024-12-15 开通；地下岛式站台"
  },
  {
    "id": "dongbabei",
    "name": "东坝北",
    "status": "运营中",
    "platformType": "double-island-4",
    "transferLines": [
      "3号线"
    ],
    "note": "地下双岛四线站台，与3号线同台换乘；东坝车辆段接轨"
  }
],
  segments: [
    ...buildDoubleSegments([
      [
  "sijiqingqiao",
  "landianchang",
  "运营中",
  100
],
      [
  "landianchang",
  "changchunqiao",
  "运营中",
  100
],
      [
  "changchunqiao",
  "suzhouqiao",
  "运营中",
  100
],
      [
  "suzhouqiao",
  "renmindaxue",
  "运营中",
  100
],
      [
  "renmindaxue",
  "dazhongsi",
  "运营中",
  100
],
      [
  "dazhongsi",
  "jimenqiao",
  "运营中",
  100
],
      [
  "jimenqiao",
  "beitaipingzhuang",
  "运营中",
  100
],
      [
  "beitaipingzhuang",
  "madianqiao",
  "运营中",
  100
],
      [
  "madianqiao",
  "anhuaqiao",
  "运营中",
  100
],
      [
  "anhuaqiao",
  "anzhenqiao",
  "运营中",
  100
],
      [
  "anzhenqiao",
  "hepingxiqiao",
  "运营中",
  100
],
      [
  "hepingxiqiao",
  "guangximen",
  "运营中",
  100
],
      [
  "guangximen",
  "xibahe",
  "运营中",
  100
],
      [
  "xibahe",
  "sanyuanqiao",
  "运营中",
  100
],
      [
  "sanyuanqiao",
  "jiangtaixi",
  "运营中",
  100
],
      [
  "jiangtaixi",
  "gaojiayuan",
  "运营中",
  100
],
      [
  "gaojiayuan",
  "tuofangying",
  "运营中",
  100
],
      [
  "tuofangying",
  "dongbaxi",
  "运营中",
  100
],
      [
  "dongbaxi",
  "dongbabei",
  "运营中",
  100
],
    ]),
  ],
  facilities: [
  {
    "id": "fac_c_sijiqingqiao_w",
    "kind": "crossover",
    "stationId": "sijiqingqiao",
    "side": "west",
    "order": 0,
    "crossoverType": "scissors"
  },
  {
    "id": "fac_tail_sijiqingqiao_w",
    "kind": "tail-track",
    "stationId": "sijiqingqiao",
    "side": "west",
    "order": 1,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true
  },
  {
    "id": "fac_c_dongbabei12_e",
    "kind": "crossover",
    "stationId": "dongbabei",
    "side": "east",
    "order": 0,
    "crossoverType": "scissors"
  },
  {
    "id": "fac_tail_dongbabei12_e",
    "kind": "tail-track",
    "stationId": "dongbabei",
    "side": "east",
    "order": 1,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true
  }
],
  depots: [
  {
    "id": "d_tiancun",
    "name": "田村停车场",
    "status": "运营中",
    "note": "四季青桥站西侧接轨，MTR图面可核",
    "anchor": {
      "type": "station",
      "stationId": "sijiqingqiao",
      "side": "west",
      "leadType": "double",
      "ySide": "down",
      "yDistance": 90
    }
  },
  {
    "id": "d_dongba12",
    "name": "东坝车辆段",
    "status": "运营中",
    "note": "与3号线共享；东坝北站西侧接轨",
    "anchor": {
      "type": "station",
      "stationId": "dongbabei",
      "side": "west",
      "leadType": "double",
      "ySide": "up",
      "yDistance": 90
    }
  }
],
  customTracks: [],
};

export const beijingLine12: SeedLine = {
  cityCode: 'beijing',
  code: "line12",
  name: "12号线",
  lineColor: "#9C5F22",
  logoUrl: null,
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(data),
  milestones: [
  {
    "eventDate": "2024-12-15",
    "title": "12号线一期开通试运营",
    "description": "四季青桥至东坝北段20座车站开通试运营。",
    "targetType": "line",
    "sourceUrl": "https://fgw.beijing.gov.cn/gzdt/fgzs/gzdt/202412/t20241218_3968202.htm"
  }
],
};
