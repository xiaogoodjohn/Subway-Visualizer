import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// 北京地铁 5号线：宋家庄—天通苑北，23 座车站。
// 站序按官网 lineStations 接口；上行开往 tiantongyuanbei，下行开往 songjiazhuang。
// 右侧行车，面对画布左→右站序，上行正线位于图下股，upRail = 'bottom'。
const data: LineDataInput = {
  topology: "linear",
  directions: {
  "up": "tiantongyuanbei",
  "down": "songjiazhuang",
  "upRail": "bottom"
},
  stations: [
  {
    "id": "songjiazhuang",
    "name": "宋家庄",
    "status": "运营中",
    "platformType": "island-2side-3",
    "transferLines": [
      "10号线",
      "亦庄线"
    ],
    "note": "地下一岛一侧式站台；与10号线、亦庄线换乘"
  },
  {
    "id": "liujiayao",
    "name": "刘家窑",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2007-10-07 开通；地下岛式站台"
  },
  {
    "id": "puhuangyu",
    "name": "蒲黄榆",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "14号线"
    ],
    "note": "2007-10-07 开通；地下岛式站台；换乘 14号线"
  },
  {
    "id": "tiantandongmen",
    "name": "天坛东门",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2007-10-07 开通；地下岛式站台"
  },
  {
    "id": "ciqikou",
    "name": "磁器口",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "7号线"
    ],
    "note": "2007-10-07 开通；地下岛式站台；换乘 7号线"
  },
  {
    "id": "chongwenmen",
    "name": "崇文门",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "2号线"
    ],
    "note": "2007-10-07 开通；地下岛式站台；换乘 2号线"
  },
  {
    "id": "dongdan",
    "name": "东单",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "1号线"
    ],
    "note": "2007-10-07 开通；地下岛式站台；换乘 1号线"
  },
  {
    "id": "dengshikou",
    "name": "灯市口",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2007-10-07 开通；地下岛式站台"
  },
  {
    "id": "dongsi",
    "name": "东四",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "6号线"
    ],
    "note": "2007-10-07 开通；地下岛式站台；换乘 6号线"
  },
  {
    "id": "zhangzizhonglu",
    "name": "张自忠路",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2007-10-07 开通；地下岛式站台"
  },
  {
    "id": "beixinqiao",
    "name": "北新桥",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "首都机场线"
    ],
    "note": "2007-10-07 开通；地下岛式站台；换乘 首都机场线"
  },
  {
    "id": "yonghegong",
    "name": "雍和宫",
    "status": "运营中",
    "platformType": "stacked",
    "stackedUpperRail": "bottom",
    "stackedFloorLabels": ["B3较高层", "B3较低层"],
    "transferLines": [
      "2号线"
    ],
    "note": "地下三层错层岛式站台；较高层东侧站台上行往天通苑北，较低层西侧站台下行往宋家庄，高差约1米"
  },
  {
    "id": "hepinglibeijie",
    "name": "和平里北街",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2007-10-07 开通；地下岛式站台"
  },
  {
    "id": "hepingxiqiao",
    "name": "和平西桥",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "12号线"
    ],
    "note": "2007-10-07 开通；地下岛式站台；换乘 12号线"
  },
  {
    "id": "huixinxijienankou",
    "name": "惠新西街南口",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "10号线"
    ],
    "note": "2007-10-07 开通；地下岛式站台；换乘 10号线"
  },
  {
    "id": "huixinxijiebeikou",
    "name": "惠新西街北口",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2007-10-07 开通；地下侧式站台"
  },
  {
    "id": "datunludong",
    "name": "大屯路东",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "15号线"
    ],
    "note": "2007-10-07 开通；高架侧式站台；换乘 15号线"
  },
  {
    "id": "beiyuanlubei",
    "name": "北苑路北",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2007-10-07 开通；高架侧式站台"
  },
  {
    "id": "lishuiqiaonan",
    "name": "立水桥南",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2007-10-07 开通；高架侧式站台"
  },
  {
    "id": "lishuiqiao",
    "name": "立水桥",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "13号线"
    ],
    "note": "地面侧式站台；与13号线换乘，市郊铁路东北环线出站换乘"
  },
  {
    "id": "tiantongyuannan",
    "name": "天通苑南",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2007-10-07 开通；高架侧式站台"
  },
  {
    "id": "tiantongyuan",
    "name": "天通苑",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "18号线"
    ],
    "note": "2007-10-07 开通；高架侧式站台；换乘 18号线"
  },
  {
    "id": "tiantongyuanbei",
    "name": "天通苑北",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "高架侧式站台；北端终点，太平庄车辆段接轨"
  }
],
  segments: [
    ...buildDoubleSegments([
      [
  "songjiazhuang",
  "liujiayao",
  "运营中",
  100
],
      [
  "liujiayao",
  "puhuangyu",
  "运营中",
  100
],
      [
  "puhuangyu",
  "tiantandongmen",
  "运营中",
  100
],
      [
  "tiantandongmen",
  "ciqikou",
  "运营中",
  100
],
      [
  "ciqikou",
  "chongwenmen",
  "运营中",
  100
],
      [
  "chongwenmen",
  "dongdan",
  "运营中",
  100
],
      [
  "dongdan",
  "dengshikou",
  "运营中",
  100
],
      [
  "dengshikou",
  "dongsi",
  "运营中",
  100
],
      [
  "dongsi",
  "zhangzizhonglu",
  "运营中",
  100
],
      [
  "zhangzizhonglu",
  "beixinqiao",
  "运营中",
  100
],
      [
  "beixinqiao",
  "yonghegong",
  "运营中",
  100
],
      [
  "yonghegong",
  "hepinglibeijie",
  "运营中",
  100
],
      [
  "hepinglibeijie",
  "hepingxiqiao",
  "运营中",
  100
],
      [
  "hepingxiqiao",
  "huixinxijienankou",
  "运营中",
  100
],
      [
  "huixinxijienankou",
  "huixinxijiebeikou",
  "运营中",
  100
],
      [
  "huixinxijiebeikou",
  "datunludong",
  "运营中",
  100
],
      [
  "datunludong",
  "beiyuanlubei",
  "运营中",
  100
],
      [
  "beiyuanlubei",
  "lishuiqiaonan",
  "运营中",
  100
],
      [
  "lishuiqiaonan",
  "lishuiqiao",
  "运营中",
  100
],
      [
  "lishuiqiao",
  "tiantongyuannan",
  "运营中",
  100
],
      [
  "tiantongyuannan",
  "tiantongyuan",
  "运营中",
  100
],
      [
  "tiantongyuan",
  "tiantongyuanbei",
  "运营中",
  100
],
    ]),
  ],
  facilities: [
  {
    "id": "fac_c_songjiazhuang_w",
    "kind": "crossover",
    "stationId": "songjiazhuang",
    "side": "west",
    "order": 0,
    "crossoverType": "scissors",
    "note": "宋家庄站南交叉渡线"
  },
  {
    "id": "fac_tail_songjiazhuang_w",
    "kind": "tail-track",
    "stationId": "songjiazhuang",
    "side": "west",
    "order": 1,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true
  },
  {
    "id": "fac_c_tiantongyuanbei_e",
    "kind": "crossover",
    "stationId": "tiantongyuanbei",
    "side": "east",
    "order": 0,
    "crossoverType": "scissors",
    "note": "天通苑北站北交叉渡线"
  },
  {
    "id": "fac_tail_tiantongyuanbei_e",
    "kind": "tail-track",
    "stationId": "tiantongyuanbei",
    "side": "east",
    "order": 1,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true
  }
],
  depots: [
  {
    "id": "d_songjiazhuang",
    "name": "宋家庄停车场",
    "status": "运营中",
    "note": "宋家庄站南侧接轨，MTR图面可核",
    "anchor": {
      "type": "station",
      "stationId": "songjiazhuang",
      "side": "west",
      "leadType": "double",
      "ySide": "down",
      "yDistance": 90
    }
  },
  {
    "id": "d_taipingzhuang",
    "name": "太平庄车辆段",
    "status": "运营中",
    "note": "天通苑北站北侧接轨，MTR图面可核",
    "anchor": {
      "type": "station",
      "stationId": "tiantongyuanbei",
      "side": "east",
      "leadType": "double",
      "ySide": "up",
      "yDistance": 90
    }
  }
],
  customTracks: [],
};

export const beijingLine5: SeedLine = {
  cityCode: 'beijing',
  code: "line5",
  name: "5号线",
  lineColor: "#AA0061",
  logoUrl: null,
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(data),
  milestones: [
  {
    "eventDate": "2007-10-07",
    "title": "5号线开通试运营",
    "description": "宋家庄至天通苑北段23座车站开通试运营。",
    "targetType": "line",
    "sourceUrl": "https://m.bjnews.com.cn/detail/155089333614168.html"
  }
],
};
