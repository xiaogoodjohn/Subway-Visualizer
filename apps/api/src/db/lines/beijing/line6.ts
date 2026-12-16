import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// 北京地铁 6号线：金安桥—潞阳，36 座车站。
// 站序按官网 lineStations 接口；上行开往 luyang，下行开往 jinanqiao。
// 右侧行车，面对画布左→右站序，上行正线位于图下股，upRail = 'bottom'。
const data: LineDataInput = {
  topology: "linear",
  directions: {
  "up": "luyang",
  "down": "jinanqiao",
  "upRail": "bottom"
},
  stations: [
  {
    "id": "jinanqiao",
    "name": "金安桥",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "S1线",
      "11号线"
    ],
    "note": "2018-12-30 开通；地下岛式站台；换乘 S1线、11号线"
  },
  {
    "id": "pingguoyuan",
    "name": "苹果园",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "1号线",
      "S1线"
    ],
    "note": "2021-12-31 开通；地下岛式站台；换乘 1号线、S1线"
  },
  {
    "id": "yangzhuang",
    "name": "杨庄",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2018-12-30 开通；地下岛式站台"
  },
  {
    "id": "xihuangcun",
    "name": "西黄村",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2018-12-30 开通；地下岛式站台"
  },
  {
    "id": "liaogongzhuang",
    "name": "廖公庄",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2018-12-30 开通；地下岛式站台"
  },
  {
    "id": "tiancun",
    "name": "田村",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2018-12-30 开通；地下岛式站台"
  },
  {
    "id": "haidianwuluju",
    "name": "海淀五路居",
    "status": "运营中",
    "platformType": "island-2side-3",
    "transferLines": [],
    "note": "地下一岛两侧式站台；本站2号及3号站台停用，五路停车场接轨"
  },
  {
    "id": "cishousi",
    "name": "慈寿寺",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "10号线"
    ],
    "note": "2012-12-30 开通；地下岛式站台；换乘 10号线"
  },
  {
    "id": "huayuanqiao",
    "name": "花园桥",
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
      "9号线"
    ],
    "note": "2012-12-30 开通；地下岛式站台；换乘 9号线"
  },
  {
    "id": "erligou",
    "name": "二里沟",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "16号线"
    ],
    "note": "2012-12-30 开通；地下侧式站台；换乘 16号线"
  },
  {
    "id": "chegongzhuangxi",
    "name": "车公庄西",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2012-12-30 开通；地下岛式站台"
  },
  {
    "id": "chegongzhuang",
    "name": "车公庄",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "2号线"
    ],
    "note": "地下分离岛式站台；与2号线T形通道换乘"
  },
  {
    "id": "pinganli",
    "name": "平安里",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "4号线",
      "19号线"
    ],
    "note": "2012-12-30 开通；地下岛式站台；换乘 4号线、19号线"
  },
  {
    "id": "beihaibei",
    "name": "北海北",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2012-12-30 开通；地下岛式站台"
  },
  {
    "id": "nanluoguxiang",
    "name": "南锣鼓巷",
    "status": "运营中",
    "platformType": "stacked",
    "transferLines": [
      "8号线"
    ],
    "note": "地下叠落岛式站台；B2上层下行往金安桥，B3下层上行往潞阳；与8号线换乘",
    "stackedUpperRail": "top",
    "stackedFloorLabels": [
      "B2",
      "B3"
    ]
  },
  {
    "id": "dongsi",
    "name": "东四",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "5号线"
    ],
    "note": "2012-12-30 开通；地下岛式站台；换乘 5号线"
  },
  {
    "id": "chaoyangmen",
    "name": "朝阳门",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "2号线"
    ],
    "note": "2012-12-30 开通；地下岛式站台；换乘 2号线"
  },
  {
    "id": "dongdaqiao",
    "name": "东大桥",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "17号线"
    ],
    "note": "2012-12-30 开通；地下岛式站台；换乘 17号线"
  },
  {
    "id": "hujialou",
    "name": "呼家楼",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "10号线"
    ],
    "note": "2012-12-30 开通；地下侧式站台；换乘 10号线"
  },
  {
    "id": "jintailu",
    "name": "金台路",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "14号线"
    ],
    "note": "2012-12-30 开通；地下岛式站台；换乘 14号线"
  },
  {
    "id": "shilipu",
    "name": "十里堡",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2012-12-30 开通；地下岛式站台"
  },
  {
    "id": "qingnianlu",
    "name": "青年路",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2012-12-30 开通；地下岛式站台"
  },
  {
    "id": "dalianpo",
    "name": "褡裢坡",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2012-12-30 开通；地下岛式站台"
  },
  {
    "id": "huangqu",
    "name": "黄渠",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2012-12-30 开通；地下岛式站台"
  },
  {
    "id": "changying",
    "name": "常营",
    "status": "运营中",
    "platformType": "double-island-4",
    "transferLines": [],
    "note": "地下双岛四线越行站"
  },
  {
    "id": "caofang",
    "name": "草房",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2012-12-30 开通；地下岛式站台"
  },
  {
    "id": "wuzixueyuanlu",
    "name": "物资学院路",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2014-12-28 开通；地下岛式站台"
  },
  {
    "id": "tongzhoubeiguan",
    "name": "通州北关",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2014-12-28 开通；地下岛式站台"
  },
  {
    "id": "tongyunmen",
    "name": "通运门",
    "status": "运营中",
    "platformType": "double-island-4",
    "transferLines": [],
    "note": "地下双岛四线越行站；2026-06-30开通"
  },
  {
    "id": "beiyunhexi",
    "name": "北运河西",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2014-12-28 开通；地下岛式站台"
  },
  {
    "id": "beiyunhedong",
    "name": "北运河东",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2018-12-30 开通；地下岛式站台"
  },
  {
    "id": "haojiafu",
    "name": "郝家府",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2014-12-28 开通；地下岛式站台"
  },
  {
    "id": "dongxiayuan",
    "name": "东夏园",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2014-12-28 开通；地下岛式站台"
  },
  {
    "id": "lucheng",
    "name": "潞城",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2014-12-28 开通；地下岛式站台"
  },
  {
    "id": "luyang",
    "name": "潞阳",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "6号线南延东端终点，2025-12-27开通；东小营车辆段接轨"
  }
],
  segments: [
    ...buildDoubleSegments([
      [
  "jinanqiao",
  "pingguoyuan",
  "运营中",
  100
],
      [
  "pingguoyuan",
  "yangzhuang",
  "运营中",
  100
],
      [
  "yangzhuang",
  "xihuangcun",
  "运营中",
  100
],
      [
  "xihuangcun",
  "liaogongzhuang",
  "运营中",
  100
],
      [
  "liaogongzhuang",
  "tiancun",
  "运营中",
  100
],
      [
  "tiancun",
  "haidianwuluju",
  "运营中",
  100
],
      [
  "haidianwuluju",
  "cishousi",
  "运营中",
  100
],
      [
  "cishousi",
  "huayuanqiao",
  "运营中",
  100
],
      [
  "huayuanqiao",
  "baishiqiaonan",
  "运营中",
  100
],
      [
  "baishiqiaonan",
  "erligou",
  "运营中",
  100
],
      [
  "erligou",
  "chegongzhuangxi",
  "运营中",
  100
],
      [
  "chegongzhuangxi",
  "chegongzhuang",
  "运营中",
  100
],
      [
  "chegongzhuang",
  "pinganli",
  "运营中",
  100
],
      [
  "pinganli",
  "beihaibei",
  "运营中",
  100
],
      [
  "beihaibei",
  "nanluoguxiang",
  "运营中",
  100
],
      [
  "nanluoguxiang",
  "dongsi",
  "运营中",
  100
],
      [
  "dongsi",
  "chaoyangmen",
  "运营中",
  100
],
      [
  "chaoyangmen",
  "dongdaqiao",
  "运营中",
  100
],
      [
  "dongdaqiao",
  "hujialou",
  "运营中",
  100
],
      [
  "hujialou",
  "jintailu",
  "运营中",
  100
],
      [
  "jintailu",
  "shilipu",
  "运营中",
  100
],
      [
  "shilipu",
  "qingnianlu",
  "运营中",
  100
],
      [
  "qingnianlu",
  "dalianpo",
  "运营中",
  100
],
      [
  "dalianpo",
  "huangqu",
  "运营中",
  100
],
      [
  "huangqu",
  "changying",
  "运营中",
  100
],
      [
  "changying",
  "caofang",
  "运营中",
  100
],
      [
  "caofang",
  "wuzixueyuanlu",
  "运营中",
  100
],
      [
  "wuzixueyuanlu",
  "tongzhoubeiguan",
  "运营中",
  100
],
      [
  "tongzhoubeiguan",
  "tongyunmen",
  "运营中",
  100
],
      [
  "tongyunmen",
  "beiyunhexi",
  "运营中",
  100
],
      [
  "beiyunhexi",
  "beiyunhedong",
  "运营中",
  100
],
      [
  "beiyunhedong",
  "haojiafu",
  "运营中",
  100
],
      [
  "haojiafu",
  "dongxiayuan",
  "运营中",
  100
],
      [
  "dongxiayuan",
  "lucheng",
  "运营中",
  100
],
      [
  "lucheng",
  "luyang",
  "运营中",
  100
],
    ]),
  ],
  facilities: [
  {
    "id": "fac_c_jinanqiao_w",
    "kind": "crossover",
    "stationId": "jinanqiao",
    "side": "west",
    "order": 0,
    "crossoverType": "scissors"
  },
  {
    "id": "fac_tail_jinanqiao_w",
    "kind": "tail-track",
    "stationId": "jinanqiao",
    "side": "west",
    "order": 1,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true
  },
  {
    "id": "fac_pass_changying",
    "kind": "passing-loop",
    "stationId": "changying",
    "side": "east",
    "sides": "both",
    "length": 72,
    "note": "常营站外侧越行线，MTR图面双岛四线"
  },
  {
    "id": "fac_pass_tongyunmen",
    "kind": "passing-loop",
    "stationId": "tongyunmen",
    "side": "east",
    "sides": "both",
    "length": 72,
    "note": "通运门站外侧越行线"
  },
  {
    "id": "fac_c_luyang_w",
    "kind": "crossover",
    "stationId": "luyang",
    "side": "west",
    "order": 0,
    "crossoverType": "scissors",
    "note": "潞阳站北交叉渡线"
  },
  {
    "id": "fac_tail_luyang_e",
    "kind": "tail-track",
    "stationId": "luyang",
    "side": "east",
    "order": 0,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true
  }
],
  depots: [
  {
    "id": "d_wulu",
    "name": "五路停车场",
    "status": "运营中",
    "note": "海淀五路居站东侧接轨，MTR图面可核",
    "anchor": {
      "type": "station",
      "stationId": "haidianwuluju",
      "side": "east",
      "leadType": "double",
      "ySide": "up",
      "yDistance": 90
    }
  },
  {
    "id": "d_dongxiaoying",
    "name": "东小营车辆段",
    "status": "运营中",
    "note": "潞城—潞阳区间接轨，锚定潞阳站西侧",
    "anchor": {
      "type": "station",
      "stationId": "luyang",
      "side": "west",
      "leadType": "double",
      "ySide": "up",
      "yDistance": 90
    }
  }
],
  customTracks: [],
};

export const beijingLine6: SeedLine = {
  cityCode: 'beijing',
  code: "line6",
  name: "6号线",
  lineColor: "#B58500",
  logoUrl: null,
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(data),
  milestones: [
  {
    "eventDate": "2012-12-30",
    "title": "6号线一期开通试运营",
    "description": "海淀五路居至草房段开通试运营。",
    "targetType": "line",
    "sourceUrl": "http://paper.people.com.cn/rmrbhwb/html/2013-01/04/content_1180092.htm"
  },
  {
    "eventDate": "2025-12-27",
    "title": "6号线南延潞阳站开通",
    "description": "6号线南延一站一区间开通，潞阳站投入运营。",
    "targetType": "station",
    "targetId": "luyang",
    "sourceUrl": "https://news.bjd.com.cn/2025/12/26/11487902.shtml"
  }
],
};
