import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// 北京地铁 昌平线：昌平西山口—蓟门桥，20 座车站。
// 站序按官网 lineStations 接口；上行开往 changpingxishankou，下行开往 jimenqiao。
// 右侧行车，面对画布左→右站序，上行正线位于图上股，upRail = 'top'。
const data: LineDataInput = {
  topology: "linear",
  directions: {
  "up": "changpingxishankou",
  "down": "jimenqiao",
  "upRail": "top"
},
  stations: [
  {
    "id": "changpingxishankou",
    "name": "昌平西山口",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "北端终点；十三陵车辆段接轨"
  },
  {
    "id": "shisanlingjingqu",
    "name": "十三陵景区",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2015-12-26 开通；地下岛式站台"
  },
  {
    "id": "changping",
    "name": "昌平",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2015-12-26 开通；地下岛式站台"
  },
  {
    "id": "changpingdongguan",
    "name": "昌平东关",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2015-12-26 开通；地下岛式站台"
  },
  {
    "id": "beishaowa",
    "name": "北邵洼",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2015-12-26 开通；地下岛式站台"
  },
  {
    "id": "nanshao",
    "name": "南邵",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2010-12-30 开通；地下岛式站台"
  },
  {
    "id": "shahegaojiaoyuan",
    "name": "沙河高教园",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2010-12-30 开通；高架岛式站台"
  },
  {
    "id": "shahe",
    "name": "沙河",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2010-12-30 开通；高架岛式站台"
  },
  {
    "id": "gonghuacheng",
    "name": "巩华城",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2010-12-30 开通；高架岛式站台"
  },
  {
    "id": "zhuxinzhuang",
    "name": "朱辛庄",
    "status": "运营中",
    "platformType": "double-island-4",
    "transferLines": [
      "8号线"
    ],
    "note": "高架双岛式站台；与8号线换乘；定泗路停车场接轨"
  },
  {
    "id": "shengmingkexueyuan",
    "name": "生命科学园",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2010-12-30 开通；高架岛式站台"
  },
  {
    "id": "xierqi",
    "name": "西二旗",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "13号线"
    ],
    "note": "2010-12-30 开通；高架侧式站台；换乘 13号线"
  },
  {
    "id": "qinghezhan",
    "name": "清河站",
    "status": "运营中",
    "platformType": "island",
    "transferLines": []
  },
  {
    "id": "zhufangbei",
    "name": "朱房北",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2024-12-15 开通；地下岛式站台"
  },
  {
    "id": "qinghexiaoyingqiao",
    "name": "清河小营桥",
    "status": "运营中",
    "platformType": "stacked",
    "transferLines": [],
    "note": "地下三、四层叠落岛式站台，车站共4层，对侧预留19号线轨行区；推定上层上行往昌平西山口、下层下行往蓟门桥，分层关系待核",
    "stackedUpperRail": "top",
    "stackedFloorLabels": [
      "B3",
      "B4"
    ]
  },
  {
    "id": "xuezhiyuan",
    "name": "学知园",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2023-02-04 开通；地下岛式站台"
  },
  {
    "id": "liudaokou",
    "name": "六道口",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "15号线"
    ],
    "note": "2023-02-04 开通；地下岛式站台；换乘 15号线"
  },
  {
    "id": "xueyuanqiao",
    "name": "学院桥",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "地下分离岛式站台"
  },
  {
    "id": "xitucheng",
    "name": "西土城",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "10号线"
    ],
    "note": "2023-02-04 开通；地下岛式站台；换乘 10号线"
  },
  {
    "id": "jimenqiao",
    "name": "蓟门桥",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "12号线"
    ],
    "note": "南端终点，2024-12-15开通"
  }
],
  segments: [
    ...buildDoubleSegments([
      [
  "changpingxishankou",
  "shisanlingjingqu",
  "运营中",
  100
],
      [
  "shisanlingjingqu",
  "changping",
  "运营中",
  100
],
      [
  "changping",
  "changpingdongguan",
  "运营中",
  100
],
      [
  "changpingdongguan",
  "beishaowa",
  "运营中",
  100
],
      [
  "beishaowa",
  "nanshao",
  "运营中",
  100
],
      [
  "nanshao",
  "shahegaojiaoyuan",
  "运营中",
  100
],
      [
  "shahegaojiaoyuan",
  "shahe",
  "运营中",
  100
],
      [
  "shahe",
  "gonghuacheng",
  "运营中",
  100
],
      [
  "gonghuacheng",
  "zhuxinzhuang",
  "运营中",
  100
],
      [
  "zhuxinzhuang",
  "shengmingkexueyuan",
  "运营中",
  100
],
      [
  "shengmingkexueyuan",
  "xierqi",
  "运营中",
  100
],
      [
  "xierqi",
  "qinghezhan",
  "运营中",
  100
],
      [
  "qinghezhan",
  "zhufangbei",
  "运营中",
  100
],
      [
  "zhufangbei",
  "qinghexiaoyingqiao",
  "运营中",
  100
],
      [
  "qinghexiaoyingqiao",
  "xuezhiyuan",
  "运营中",
  100
],
      [
  "xuezhiyuan",
  "liudaokou",
  "运营中",
  100
],
      [
  "liudaokou",
  "xueyuanqiao",
  "运营中",
  100
],
      [
  "xueyuanqiao",
  "xitucheng",
  "运营中",
  100
],
      [
  "xitucheng",
  "jimenqiao",
  "运营中",
  100
],
    ]),
  ],
  facilities: [
  {
    "id": "fac_c_changpingxishankou_w",
    "kind": "crossover",
    "stationId": "changpingxishankou",
    "side": "west",
    "order": 0,
    "crossoverType": "scissors"
  },
  {
    "id": "fac_tail_changpingxishankou_w",
    "kind": "tail-track",
    "stationId": "changpingxishankou",
    "side": "west",
    "order": 1,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true
  },
  {
    "id": "fac_c_jimenqiao_e",
    "kind": "crossover",
    "stationId": "jimenqiao",
    "side": "east",
    "order": 0,
    "crossoverType": "scissors"
  },
  {
    "id": "fac_tail_jimenqiao_e",
    "kind": "tail-track",
    "stationId": "jimenqiao",
    "side": "east",
    "order": 1,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true
  }
],
  depots: [
  {
    "id": "d_shisanling",
    "name": "十三陵车辆段",
    "status": "运营中",
    "note": "昌平西山口站西侧接轨",
    "anchor": {
      "type": "station",
      "stationId": "changpingxishankou",
      "side": "west",
      "leadType": "double",
      "ySide": "up",
      "yDistance": 90
    }
  },
  {
    "id": "d_dingsilu",
    "name": "定泗路停车场",
    "status": "运营中",
    "note": "朱辛庄站东侧接轨；MTR图面标注朱辛庄停车场",
    "anchor": {
      "type": "station",
      "stationId": "zhuxinzhuang",
      "side": "east",
      "leadType": "double",
      "ySide": "up",
      "yDistance": 90
    }
  }
],
  customTracks: [],
};

export const beijingLineChangping: SeedLine = {
  cityCode: 'beijing',
  code: "lineChangping",
  name: "昌平线",
  lineColor: "#D986BA",
  logoUrl: null,
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(data),
  milestones: [
  {
    "eventDate": "2023-02-04",
    "title": "昌平线南延一期开通",
    "description": "清河至西土城段5座车站开通试运营。",
    "targetType": "line",
    "sourceUrl": "https://m.bjnews.com.cn/detail/167532834514807.html"
  }
],
};
