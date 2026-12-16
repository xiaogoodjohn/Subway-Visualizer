import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// 北京地铁 8号线：朱辛庄—瀛海，35 座车站。
// 站序按官网 lineStations 接口；上行开往 zhuxinzhuang，下行开往 yinghai。
// 右侧行车，面对画布左→右站序，上行正线位于图上股，upRail = 'top'。
const data: LineDataInput = {
  topology: "linear",
  directions: {
  "up": "zhuxinzhuang",
  "down": "yinghai",
  "upRail": "top"
},
  stations: [
  {
    "id": "zhuxinzhuang",
    "name": "朱辛庄",
    "status": "运营中",
    "platformType": "double-island-4",
    "transferLines": [
      "昌平线"
    ],
    "note": "高架双岛四线站台，与昌平线换乘；北端终点"
  },
  {
    "id": "yuzhilu",
    "name": "育知路",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2013-12-28 开通；地下侧式站台"
  },
  {
    "id": "pingxifu",
    "name": "平西府",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "地下侧式站台；平西府车辆段接轨"
  },
  {
    "id": "huilongguandongdajie",
    "name": "回龙观东大街",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "18号线"
    ],
    "note": "2011-12-31 开通；地下岛式站台；换乘 18号线"
  },
  {
    "id": "huoying",
    "name": "霍营",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "13号线"
    ],
    "note": "2011-12-31 开通；地下岛式站台；换乘 13号线"
  },
  {
    "id": "yuxin",
    "name": "育新",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2011-12-31 开通；地下岛式站台"
  },
  {
    "id": "xixiaokou",
    "name": "西小口",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2011-12-31 开通；地下岛式站台"
  },
  {
    "id": "yongtaizhuang",
    "name": "永泰庄",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2011-12-31 开通；地下岛式站台"
  },
  {
    "id": "lincuiqiao",
    "name": "林萃桥",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2011-12-31 开通；地下岛式站台"
  },
  {
    "id": "senlingongyuannanmen",
    "name": "森林公园南门",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2008-07-19 开通；地下岛式站台"
  },
  {
    "id": "aolinpikegongyuan",
    "name": "奥林匹克公园",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "15号线"
    ],
    "note": "2008-07-19 开通；地下岛式站台；换乘 15号线"
  },
  {
    "id": "aotizhongxin",
    "name": "奥体中心",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2008-10-09 开通；地下岛式站台"
  },
  {
    "id": "beitucheng",
    "name": "北土城",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "10号线"
    ],
    "note": "2008-07-19 开通；地下岛式站台；换乘 10号线"
  },
  {
    "id": "anhuaqiao",
    "name": "安华桥",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "12号线"
    ],
    "note": "2012-12-30 开通；地下岛式站台；换乘 12号线"
  },
  {
    "id": "andelibeijie",
    "name": "安德里北街",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2015-12-26 开通；地下岛式站台"
  },
  {
    "id": "guloudajie",
    "name": "鼓楼大街",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "2号线"
    ],
    "note": "2012-12-30 开通；地下岛式站台；换乘 2号线"
  },
  {
    "id": "shenshahai",
    "name": "什刹海",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2013-12-28 开通；地下岛式站台"
  },
  {
    "id": "nanluoguxiang",
    "name": "南锣鼓巷",
    "status": "运营中",
    "platformType": "stacked",
    "transferLines": [
      "6号线"
    ],
    "note": "地下叠落侧式站台；B3上层上行往朱辛庄，B4下层下行往瀛海；与6号线同层换乘",
    "stackedUpperRail": "top",
    "stackedFloorLabels": [
      "B3",
      "B4"
    ]
  },
  {
    "id": "zhongguomeishuguan",
    "name": "中国美术馆",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "地下分离岛式站台"
  },
  {
    "id": "jinyuhutong",
    "name": "金鱼胡同",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2021-12-31 开通；地下岛式站台"
  },
  {
    "id": "wangfujing",
    "name": "王府井",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "1号线"
    ],
    "note": "2021-12-31 开通；地下岛式站台；换乘 1号线"
  },
  {
    "id": "qianmen",
    "name": "前门",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "2号线"
    ],
    "note": "2021-12-31 开通；地下岛式站台；换乘 2号线"
  },
  {
    "id": "zhushikou",
    "name": "珠市口",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "7号线"
    ],
    "note": "2018-12-30 开通；地下岛式站台；换乘 7号线"
  },
  {
    "id": "tianqiao",
    "name": "天桥",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2018-12-30 开通；地下岛式站台"
  },
  {
    "id": "yongdingmenwai",
    "name": "永定门外",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "14号线"
    ],
    "note": "2018-12-30 开通；地下岛式站台；换乘 14号线"
  },
  {
    "id": "muxiyuan",
    "name": "木樨园",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2018-12-30 开通；地下岛式站台"
  },
  {
    "id": "haihutun",
    "name": "海户屯",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2018-12-30 开通；地下岛式站台"
  },
  {
    "id": "dahongmen",
    "name": "大红门",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "10号线"
    ],
    "note": "2025-11-08开通，与10号线换乘"
  },
  {
    "id": "dahongmennan",
    "name": "大红门南",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2018-12-30 开通；地下岛式站台"
  },
  {
    "id": "heyi",
    "name": "和义",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2018-12-30 开通；地下岛式站台"
  },
  {
    "id": "donggaodi",
    "name": "东高地",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2018-12-30 开通；地下岛式站台"
  },
  {
    "id": "huojianwanyuan",
    "name": "火箭万源",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2018-12-30 开通；地下岛式站台"
  },
  {
    "id": "wufutang",
    "name": "五福堂",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2018-12-30 开通；地下岛式站台"
  },
  {
    "id": "demao",
    "name": "德茂",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2018-12-30 开通；高架岛式站台"
  },
  {
    "id": "yinghai",
    "name": "瀛海",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "南端终点，瀛海车辆段接轨"
  }
],
  segments: [
    ...buildDoubleSegments([
      [
  "zhuxinzhuang",
  "yuzhilu",
  "运营中",
  100
],
      [
  "yuzhilu",
  "pingxifu",
  "运营中",
  100
],
      [
  "pingxifu",
  "huilongguandongdajie",
  "运营中",
  100
],
      [
  "huilongguandongdajie",
  "huoying",
  "运营中",
  100
],
      [
  "huoying",
  "yuxin",
  "运营中",
  100
],
      [
  "yuxin",
  "xixiaokou",
  "运营中",
  100
],
      [
  "xixiaokou",
  "yongtaizhuang",
  "运营中",
  100
],
      [
  "yongtaizhuang",
  "lincuiqiao",
  "运营中",
  100
],
      [
  "lincuiqiao",
  "senlingongyuannanmen",
  "运营中",
  100
],
      [
  "senlingongyuannanmen",
  "aolinpikegongyuan",
  "运营中",
  100
],
      [
  "aolinpikegongyuan",
  "aotizhongxin",
  "运营中",
  100
],
      [
  "aotizhongxin",
  "beitucheng",
  "运营中",
  100
],
      [
  "beitucheng",
  "anhuaqiao",
  "运营中",
  100
],
      [
  "anhuaqiao",
  "andelibeijie",
  "运营中",
  100
],
      [
  "andelibeijie",
  "guloudajie",
  "运营中",
  100
],
      [
  "guloudajie",
  "shenshahai",
  "运营中",
  100
],
      [
  "shenshahai",
  "nanluoguxiang",
  "运营中",
  100
],
      [
  "nanluoguxiang",
  "zhongguomeishuguan",
  "运营中",
  100
],
      [
  "zhongguomeishuguan",
  "jinyuhutong",
  "运营中",
  100
],
      [
  "jinyuhutong",
  "wangfujing",
  "运营中",
  100
],
      [
  "wangfujing",
  "qianmen",
  "运营中",
  100
],
      [
  "qianmen",
  "zhushikou",
  "运营中",
  100
],
      [
  "zhushikou",
  "tianqiao",
  "运营中",
  100
],
      [
  "tianqiao",
  "yongdingmenwai",
  "运营中",
  100
],
      [
  "yongdingmenwai",
  "muxiyuan",
  "运营中",
  100
],
      [
  "muxiyuan",
  "haihutun",
  "运营中",
  100
],
      [
  "haihutun",
  "dahongmen",
  "运营中",
  100
],
      [
  "dahongmen",
  "dahongmennan",
  "运营中",
  100
],
      [
  "dahongmennan",
  "heyi",
  "运营中",
  100
],
      [
  "heyi",
  "donggaodi",
  "运营中",
  100
],
      [
  "donggaodi",
  "huojianwanyuan",
  "运营中",
  100
],
      [
  "huojianwanyuan",
  "wufutang",
  "运营中",
  100
],
      [
  "wufutang",
  "demao",
  "运营中",
  100
],
      [
  "demao",
  "yinghai",
  "运营中",
  100
],
    ]),
  ],
  facilities: [
  {
    "id": "fac_c_zhuxinzhuang_w",
    "kind": "crossover",
    "stationId": "zhuxinzhuang",
    "side": "west",
    "order": 0,
    "crossoverType": "scissors"
  },
  {
    "id": "fac_tail_zhuxinzhuang_w",
    "kind": "tail-track",
    "stationId": "zhuxinzhuang",
    "side": "west",
    "order": 1,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true
  },
  {
    "id": "fac_c_yinghai_e",
    "kind": "crossover",
    "stationId": "yinghai",
    "side": "east",
    "order": 0,
    "crossoverType": "scissors"
  },
  {
    "id": "fac_tail_yinghai_e",
    "kind": "tail-track",
    "stationId": "yinghai",
    "side": "east",
    "order": 1,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true
  }
],
  depots: [
  {
    "id": "d_pingxifu",
    "name": "平西府车辆段",
    "status": "运营中",
    "note": "平西府站东侧接轨，MTR图面可核",
    "anchor": {
      "type": "station",
      "stationId": "pingxifu",
      "side": "east",
      "leadType": "double",
      "ySide": "up",
      "yDistance": 90
    }
  },
  {
    "id": "d_yinghai",
    "name": "瀛海车辆段",
    "status": "运营中",
    "note": "瀛海站南侧接轨，MTR图面可核",
    "anchor": {
      "type": "station",
      "stationId": "yinghai",
      "side": "east",
      "leadType": "double",
      "ySide": "down",
      "yDistance": 90
    }
  }
],
  customTracks: [],
};

export const beijingLine8: SeedLine = {
  cityCode: 'beijing',
  code: "line8",
  name: "8号线",
  lineColor: "#009B77",
  logoUrl: null,
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(data),
  milestones: [
  {
    "eventDate": "2021-12-31",
    "title": "8号线三期北段开通",
    "description": "金鱼胡同至前门段开通，8号线地下中轴线贯通运营。",
    "targetType": "line",
    "sourceUrl": "https://m.bjnews.com.cn/detail/164090491714141.html"
  },
  {
    "eventDate": "2025-11-08",
    "title": "8号线大红门站开通换乘",
    "description": "大红门站启用，实现与10号线换乘。",
    "targetType": "station",
    "targetId": "dahongmen",
    "sourceUrl": "https://m.bjnews.com.cn/detail/1762571860129059.html"
  }
],
};
