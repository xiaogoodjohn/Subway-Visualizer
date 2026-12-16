import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// 北京地铁 7号线：北京西站—环球度假区，30 座车站。
// 站序按官网 lineStations 接口；上行开往 huanqiudujiaqu，下行开往 beijingxizhan。
// 右侧行车，面对画布左→右站序，上行正线位于图下股，upRail = 'bottom'。
const data: LineDataInput = {
  topology: "linear",
  directions: {
  "up": "huanqiudujiaqu",
  "down": "beijingxizhan",
  "upRail": "bottom"
},
  stations: [
  {
    "id": "beijingxizhan",
    "name": "北京西站",
    "status": "运营中",
    "platformType": "double-island-4",
    "transferLines": [],
    "note": "地下双岛四线站台；与9号线、城市副中心线换乘"
  },
  {
    "id": "wanzi",
    "name": "湾子",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2014-12-28 开通；地下侧式站台"
  },
  {
    "id": "daguanying",
    "name": "达官营",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "16号线"
    ],
    "note": "2014-12-28 开通；地下岛式站台；换乘 16号线"
  },
  {
    "id": "guanganmennei",
    "name": "广安门内",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "19号线"
    ],
    "note": "2014-12-28 开通；地下岛式站台；换乘 19号线"
  },
  {
    "id": "caishikou",
    "name": "菜市口",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "4号线"
    ],
    "note": "2014-12-28 开通；地下岛式站台；换乘 4号线"
  },
  {
    "id": "hufangqiao",
    "name": "虎坊桥",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2014-12-28 开通；地下岛式站台"
  },
  {
    "id": "zhushikou",
    "name": "珠市口",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "8号线"
    ],
    "note": "2014-12-28 开通；地下岛式站台；换乘 8号线"
  },
  {
    "id": "qiaowan",
    "name": "桥湾",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2014-12-28 开通；地下岛式站台"
  },
  {
    "id": "ciqikou",
    "name": "磁器口",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "5号线"
    ],
    "note": "2014-12-28 开通；地下岛式站台；换乘 5号线"
  },
  {
    "id": "guangqumennei",
    "name": "广渠门内",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2014-12-28 开通；地下岛式站台"
  },
  {
    "id": "guangqumenwai",
    "name": "广渠门外",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "17号线"
    ],
    "note": "2014-12-28 开通；地下岛式站台；换乘 17号线"
  },
  {
    "id": "shuangjing",
    "name": "双井",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "10号线"
    ],
    "note": "2019-12-28 开通；地下岛式站台；换乘 10号线"
  },
  {
    "id": "jiulongshan",
    "name": "九龙山",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "14号线"
    ],
    "note": "2014-12-28 开通；地下岛式站台；换乘 14号线"
  },
  {
    "id": "dajiaoting",
    "name": "大郊亭",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2014-12-28 开通；地下岛式站台"
  },
  {
    "id": "baiziwan",
    "name": "百子湾",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2014-12-28 开通；地下岛式站台"
  },
  {
    "id": "huagong",
    "name": "化工",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2014-12-28 开通；地下岛式站台"
  },
  {
    "id": "nanlouzizhuang",
    "name": "南楼梓庄",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2014-12-28 开通；地下岛式站台"
  },
  {
    "id": "huanlegujingqu",
    "name": "欢乐谷景区",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2014-12-28 开通；地下岛式站台"
  },
  {
    "id": "fatou",
    "name": "垡头",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2018-12-30 开通；地下岛式站台"
  },
  {
    "id": "shuanghe",
    "name": "双合",
    "status": "运营中",
    "platformType": "double-island-4",
    "transferLines": [],
    "note": "地下双岛四线越行站"
  },
  {
    "id": "jiaohuachang",
    "name": "焦化厂",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "地下侧式站台；焦化厂车辆段接轨"
  },
  {
    "id": "huangchang",
    "name": "黄厂",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2019-12-28 开通；地下岛式站台"
  },
  {
    "id": "langxinzhuang",
    "name": "郎辛庄",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2019-12-28 开通；地下岛式站台"
  },
  {
    "id": "heizhuanghu",
    "name": "黑庄户",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2019-12-28 开通；地下岛式站台"
  },
  {
    "id": "wanshengxi",
    "name": "万盛西",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2019-12-28 开通；地下岛式站台"
  },
  {
    "id": "wanshengdong",
    "name": "万盛东",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2019-12-28 开通；地下岛式站台"
  },
  {
    "id": "qunfang",
    "name": "群芳",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2019-12-28 开通；地下岛式站台"
  },
  {
    "id": "gaoloujin",
    "name": "高楼金",
    "status": "运营中",
    "platformType": "double-island-4",
    "transferLines": [],
    "note": "地下双岛四线越行站"
  },
  {
    "id": "huazhuang",
    "name": "花庄",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "1号线"
    ],
    "note": "2019-12-28 开通；地下岛式站台；换乘 1号线"
  },
  {
    "id": "huanqiudujiaqu",
    "name": "环球度假区",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "1号线"
    ],
    "note": "7号线东端终点，与1号线换乘；张家湾车辆段接轨"
  }
],
  segments: [
    ...buildDoubleSegments([
      [
  "beijingxizhan",
  "wanzi",
  "运营中",
  100
],
      [
  "wanzi",
  "daguanying",
  "运营中",
  100
],
      [
  "daguanying",
  "guanganmennei",
  "运营中",
  100
],
      [
  "guanganmennei",
  "caishikou",
  "运营中",
  100
],
      [
  "caishikou",
  "hufangqiao",
  "运营中",
  100
],
      [
  "hufangqiao",
  "zhushikou",
  "运营中",
  100
],
      [
  "zhushikou",
  "qiaowan",
  "运营中",
  100
],
      [
  "qiaowan",
  "ciqikou",
  "运营中",
  100
],
      [
  "ciqikou",
  "guangqumennei",
  "运营中",
  100
],
      [
  "guangqumennei",
  "guangqumenwai",
  "运营中",
  100
],
      [
  "guangqumenwai",
  "shuangjing",
  "运营中",
  100
],
      [
  "shuangjing",
  "jiulongshan",
  "运营中",
  100
],
      [
  "jiulongshan",
  "dajiaoting",
  "运营中",
  100
],
      [
  "dajiaoting",
  "baiziwan",
  "运营中",
  100
],
      [
  "baiziwan",
  "huagong",
  "运营中",
  100
],
      [
  "huagong",
  "nanlouzizhuang",
  "运营中",
  100
],
      [
  "nanlouzizhuang",
  "huanlegujingqu",
  "运营中",
  100
],
      [
  "huanlegujingqu",
  "fatou",
  "运营中",
  100
],
      [
  "fatou",
  "shuanghe",
  "运营中",
  100
],
      [
  "shuanghe",
  "jiaohuachang",
  "运营中",
  100
],
      [
  "jiaohuachang",
  "huangchang",
  "运营中",
  100
],
      [
  "huangchang",
  "langxinzhuang",
  "运营中",
  100
],
      [
  "langxinzhuang",
  "heizhuanghu",
  "运营中",
  100
],
      [
  "heizhuanghu",
  "wanshengxi",
  "运营中",
  100
],
      [
  "wanshengxi",
  "wanshengdong",
  "运营中",
  100
],
      [
  "wanshengdong",
  "qunfang",
  "运营中",
  100
],
      [
  "qunfang",
  "gaoloujin",
  "运营中",
  100
],
      [
  "gaoloujin",
  "huazhuang",
  "运营中",
  100
],
      [
  "huazhuang",
  "huanqiudujiaqu",
  "运营中",
  100
],
    ]),
  ],
  facilities: [
  {
    "id": "fac_c_beijingxizhan_w",
    "kind": "crossover",
    "stationId": "beijingxizhan",
    "side": "west",
    "order": 0,
    "crossoverType": "scissors"
  },
  {
    "id": "fac_tail_beijingxizhan_w",
    "kind": "tail-track",
    "stationId": "beijingxizhan",
    "side": "west",
    "order": 1,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true
  },
  {
    "id": "fac_pass_shuanghe",
    "kind": "passing-loop",
    "stationId": "shuanghe",
    "side": "east",
    "sides": "both",
    "length": 72,
    "note": "双合站外侧越行线"
  },
  {
    "id": "fac_pass_gaoloujin",
    "kind": "passing-loop",
    "stationId": "gaoloujin",
    "side": "east",
    "sides": "both",
    "length": 72,
    "note": "高楼金站外侧越行线"
  },
  {
    "id": "fac_c_huanqiudujiaqu_e",
    "kind": "crossover",
    "stationId": "huanqiudujiaqu",
    "side": "east",
    "order": 0,
    "crossoverType": "scissors"
  },
  {
    "id": "fac_tail_huanqiudujiaqu_e",
    "kind": "tail-track",
    "stationId": "huanqiudujiaqu",
    "side": "east",
    "order": 1,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true
  }
],
  depots: [
  {
    "id": "d_jiaohuachang",
    "name": "焦化厂车辆段",
    "status": "运营中",
    "note": "双合—焦化厂区间接轨，锚定焦化厂站西侧",
    "anchor": {
      "type": "station",
      "stationId": "jiaohuachang",
      "side": "west",
      "leadType": "double",
      "ySide": "up",
      "yDistance": 90
    }
  },
  {
    "id": "d_zhangjiawan",
    "name": "张家湾车辆段",
    "status": "运营中",
    "note": "环球度假区站西侧接轨，MTR图面可核",
    "anchor": {
      "type": "station",
      "stationId": "huanqiudujiaqu",
      "side": "west",
      "leadType": "double",
      "ySide": "up",
      "yDistance": 90
    }
  }
],
  customTracks: [],
};

export const beijingLine7: SeedLine = {
  cityCode: 'beijing',
  code: "line7",
  name: "7号线",
  lineColor: "#FFC56E",
  logoUrl: null,
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(data),
  milestones: [
  {
    "eventDate": "2014-12-28",
    "title": "7号线一期开通试运营",
    "description": "北京西站至焦化厂段开通试运营。",
    "targetType": "line",
    "sourceUrl": "https://m.bjnews.com.cn/detail/155148624314682.html"
  },
  {
    "eventDate": "2019-12-28",
    "title": "7号线东延开通试运营",
    "description": "7号线东延至花庄段开通，双井站同步启用换乘。",
    "targetType": "line",
    "sourceUrl": "http://m.cnr.cn/news/20191229/t20191229_524917437.html"
  }
],
};
