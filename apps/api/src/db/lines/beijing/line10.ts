import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// 北京地铁 10号线：巴沟—火器营，45 座车站。
// 站序按官网 lineStations 接口；上行开往 bagou，下行开往 huoqiying。
// 右侧行车，面对画布左→右站序，上行正线位于图上股，upRail = 'top'。
const data: LineDataInput = {
  topology: "loop",
  directions: {
  "up": "bagou",
  "down": "huoqiying",
  "upRail": "top"
},
  stations: [
  {
    "id": "bagou",
    "name": "巴沟",
    "status": "运营中",
    "platformType": "double-island-4",
    "transferLines": [
      "西郊线"
    ],
    "note": "地下双岛式站台；与西郊线出站换乘；万柳车辆段接轨"
  },
  {
    "id": "suzhoujie",
    "name": "苏州街",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "16号线"
    ],
    "note": "2008-07-19 开通；地下侧式站台；换乘 16号线"
  },
  {
    "id": "haidianhuangzhuang",
    "name": "海淀黄庄",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "4号线"
    ],
    "note": "2008-07-19 开通；地下侧式站台；换乘 4号线"
  },
  {
    "id": "zhichunli",
    "name": "知春里",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2008-07-19 开通；地下岛式站台"
  },
  {
    "id": "zhichunlu",
    "name": "知春路",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "13号线"
    ],
    "note": "2008-07-19 开通；地下分离岛式站台；换乘 13号线"
  },
  {
    "id": "xitucheng",
    "name": "西土城",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "昌平线"
    ],
    "note": "2008-07-19 开通；地下岛式站台；换乘 昌平线"
  },
  {
    "id": "mudanyuan",
    "name": "牡丹园",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "19号线"
    ],
    "note": "2008-07-19 开通；地下岛式站台；换乘 19号线"
  },
  {
    "id": "jiandemen",
    "name": "健德门",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2008-07-19 开通；地下岛式站台"
  },
  {
    "id": "beitucheng",
    "name": "北土城",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "8号线"
    ],
    "note": "2008-07-19 开通；地下岛式站台；换乘 8号线"
  },
  {
    "id": "anzhenmen",
    "name": "安贞门",
    "status": "运营中",
    "platformType": "island-2side-3",
    "transferLines": [],
    "note": "地下一岛一侧式站台"
  },
  {
    "id": "huixinxijienankou",
    "name": "惠新西街南口",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "5号线"
    ],
    "note": "2008-07-19 开通；地下侧式站台；换乘 5号线"
  },
  {
    "id": "shaoyaoju",
    "name": "芍药居",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "13号线"
    ],
    "note": "2008-07-19 开通；地下岛式站台；换乘 13号线"
  },
  {
    "id": "taiyanggong",
    "name": "太阳宫",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "17号线"
    ],
    "note": "2008-07-19 开通；地下岛式站台；换乘 17号线"
  },
  {
    "id": "sanyuanqiao",
    "name": "三元桥",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "12号线",
      "首都机场线"
    ],
    "note": "2008-07-19 开通；地下岛式站台；换乘 12号线、首都机场线"
  },
  {
    "id": "liangmaqiao",
    "name": "亮马桥",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2008-07-19 开通；地下岛式站台"
  },
  {
    "id": "nongyezhanlanguan",
    "name": "农业展览馆",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2008-07-19 开通；地下岛式站台"
  },
  {
    "id": "tuanjiehu",
    "name": "团结湖",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "3号线"
    ],
    "note": "2008-07-19 开通；地下分离岛式站台；换乘 3号线"
  },
  {
    "id": "hujialou",
    "name": "呼家楼",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "6号线"
    ],
    "note": "2008-07-19 开通；地下分离岛式站台；换乘 6号线"
  },
  {
    "id": "jintaixizhao",
    "name": "金台夕照",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "22号线",
      "28号线"
    ],
    "note": "2008-07-19 开通；地下分离岛式站台；换乘 22号线、28号线"
  },
  {
    "id": "guomao",
    "name": "国贸",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "1号线"
    ],
    "note": "2008-07-19 开通；地下分离岛式站台；换乘 1号线"
  },
  {
    "id": "shuangjing",
    "name": "双井",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "7号线"
    ],
    "note": "2008-07-19 开通；地下岛式站台；换乘 7号线"
  },
  {
    "id": "jingsong",
    "name": "劲松",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2008-07-19 开通；地下岛式站台"
  },
  {
    "id": "panjiayuan",
    "name": "潘家园",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2012-12-30 开通；地下岛式站台"
  },
  {
    "id": "shilihe",
    "name": "十里河",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "14号线",
      "17号线"
    ],
    "note": "2012-12-30 开通；地下岛式站台；换乘 14号线、17号线"
  },
  {
    "id": "fenzhongsi",
    "name": "分钟寺",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2012-12-30 开通；地下岛式站台"
  },
  {
    "id": "chengshousi",
    "name": "成寿寺",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2012-12-30 开通；地下岛式站台"
  },
  {
    "id": "songjiazhuang",
    "name": "宋家庄",
    "status": "运营中",
    "platformType": "double-island-4",
    "transferLines": [
      "5号线",
      "亦庄线"
    ],
    "note": "地下双岛式站台；与5号线、亦庄线换乘；宋家庄停车场接轨"
  },
  {
    "id": "shiliuzhuang",
    "name": "石榴庄",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2013-05-05 开通；地下岛式站台"
  },
  {
    "id": "dahongmen",
    "name": "大红门",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "8号线"
    ],
    "note": "2013-05-05 开通；地下岛式站台；换乘 8号线"
  },
  {
    "id": "jiaomendong",
    "name": "角门东",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2013-05-05 开通；地下岛式站台"
  },
  {
    "id": "jiaomenxi",
    "name": "角门西",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "4号线"
    ],
    "note": "2013-05-05 开通；地下岛式站台；换乘 4号线"
  },
  {
    "id": "caoqiao",
    "name": "草桥",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "19号线",
      "大兴机场线"
    ],
    "note": "2012-12-30 开通；地下岛式站台；换乘 19号线、大兴机场线"
  },
  {
    "id": "jijiamiao",
    "name": "纪家庙",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2012-12-30 开通；地下岛式站台"
  },
  {
    "id": "shoujingmao",
    "name": "首经贸",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "房山线"
    ],
    "note": "2013-05-05 开通；地下岛式站台；换乘 房山线"
  },
  {
    "id": "fengtaizhan",
    "name": "丰台站",
    "status": "运营中",
    "platformType": "island",
    "transferLines": []
  },
  {
    "id": "niwa",
    "name": "泥洼",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2013-05-05 开通；地下岛式站台"
  },
  {
    "id": "xiju",
    "name": "西局",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "14号线"
    ],
    "note": "2012-12-30 开通；地下岛式站台；换乘 14号线"
  },
  {
    "id": "liuliqiao",
    "name": "六里桥",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "9号线"
    ],
    "note": "2012-12-30 开通；地下岛式站台；换乘 9号线"
  },
  {
    "id": "lianhuaqiao",
    "name": "莲花桥",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2012-12-30 开通；地下岛式站台"
  },
  {
    "id": "gongzhufen",
    "name": "公主坟",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "1号线"
    ],
    "note": "2012-12-30 开通；地下分离岛式站台；换乘 1号线"
  },
  {
    "id": "xidiaoyutai",
    "name": "西钓鱼台",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2012-12-30 开通；地下岛式站台"
  },
  {
    "id": "cishousi",
    "name": "慈寿寺",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "6号线"
    ],
    "note": "2012-12-30 开通；地下岛式站台；换乘 6号线"
  },
  {
    "id": "chedaogou",
    "name": "车道沟",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2012-12-30 开通；地下分离岛式站台"
  },
  {
    "id": "changchunqiao",
    "name": "长春桥",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "12号线"
    ],
    "note": "2012-12-30 开通；地下岛式站台；换乘 12号线"
  },
  {
    "id": "huoqiying",
    "name": "火器营",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2012-12-30 开通；地下岛式站台"
  }
],
  segments: [
    ...buildDoubleSegments([
      [
  "bagou",
  "suzhoujie",
  "运营中",
  100
],
      [
  "suzhoujie",
  "haidianhuangzhuang",
  "运营中",
  100
],
      [
  "haidianhuangzhuang",
  "zhichunli",
  "运营中",
  100
],
      [
  "zhichunli",
  "zhichunlu",
  "运营中",
  100
],
      [
  "zhichunlu",
  "xitucheng",
  "运营中",
  100
],
      [
  "xitucheng",
  "mudanyuan",
  "运营中",
  100
],
      [
  "mudanyuan",
  "jiandemen",
  "运营中",
  100
],
      [
  "jiandemen",
  "beitucheng",
  "运营中",
  100
],
      [
  "beitucheng",
  "anzhenmen",
  "运营中",
  100
],
      [
  "anzhenmen",
  "huixinxijienankou",
  "运营中",
  100
],
      [
  "huixinxijienankou",
  "shaoyaoju",
  "运营中",
  100
],
      [
  "shaoyaoju",
  "taiyanggong",
  "运营中",
  100
],
      [
  "taiyanggong",
  "sanyuanqiao",
  "运营中",
  100
],
      [
  "sanyuanqiao",
  "liangmaqiao",
  "运营中",
  100
],
      [
  "liangmaqiao",
  "nongyezhanlanguan",
  "运营中",
  100
],
      [
  "nongyezhanlanguan",
  "tuanjiehu",
  "运营中",
  100
],
      [
  "tuanjiehu",
  "hujialou",
  "运营中",
  100
],
      [
  "hujialou",
  "jintaixizhao",
  "运营中",
  100
],
      [
  "jintaixizhao",
  "guomao",
  "运营中",
  100
],
      [
  "guomao",
  "shuangjing",
  "运营中",
  100
],
      [
  "shuangjing",
  "jingsong",
  "运营中",
  100
],
      [
  "jingsong",
  "panjiayuan",
  "运营中",
  100
],
      [
  "panjiayuan",
  "shilihe",
  "运营中",
  100
],
      [
  "shilihe",
  "fenzhongsi",
  "运营中",
  100
],
      [
  "fenzhongsi",
  "chengshousi",
  "运营中",
  100
],
      [
  "chengshousi",
  "songjiazhuang",
  "运营中",
  100
],
      [
  "songjiazhuang",
  "shiliuzhuang",
  "运营中",
  100
],
      [
  "shiliuzhuang",
  "dahongmen",
  "运营中",
  100
],
      [
  "dahongmen",
  "jiaomendong",
  "运营中",
  100
],
      [
  "jiaomendong",
  "jiaomenxi",
  "运营中",
  100
],
      [
  "jiaomenxi",
  "caoqiao",
  "运营中",
  100
],
      [
  "caoqiao",
  "jijiamiao",
  "运营中",
  100
],
      [
  "jijiamiao",
  "shoujingmao",
  "运营中",
  100
],
      [
  "shoujingmao",
  "fengtaizhan",
  "运营中",
  100
],
      [
  "fengtaizhan",
  "niwa",
  "运营中",
  100
],
      [
  "niwa",
  "xiju",
  "运营中",
  100
],
      [
  "xiju",
  "liuliqiao",
  "运营中",
  100
],
      [
  "liuliqiao",
  "lianhuaqiao",
  "运营中",
  100
],
      [
  "lianhuaqiao",
  "gongzhufen",
  "运营中",
  100
],
      [
  "gongzhufen",
  "xidiaoyutai",
  "运营中",
  100
],
      [
  "xidiaoyutai",
  "cishousi",
  "运营中",
  100
],
      [
  "cishousi",
  "chedaogou",
  "运营中",
  100
],
      [
  "chedaogou",
  "changchunqiao",
  "运营中",
  100
],
      [
  "changchunqiao",
  "huoqiying",
  "运营中",
  100
],
      [
  "huoqiying",
  "bagou",
  "运营中",
  100
],
    ]),
  ],
  facilities: [],
  depots: [
  {
    "id": "d_wanliu",
    "name": "万柳车辆段",
    "status": "运营中",
    "note": "巴沟站东侧接轨；环线展开起点巴沟—火器营区间无配线",
    "anchor": {
      "type": "station",
      "stationId": "bagou",
      "side": "east",
      "leadType": "double",
      "ySide": "up",
      "yDistance": 90
    }
  },
  {
    "id": "d_songjiazhuang10",
    "name": "宋家庄停车场",
    "status": "运营中",
    "note": "宋家庄站南侧接轨",
    "anchor": {
      "type": "station",
      "stationId": "songjiazhuang",
      "side": "east",
      "leadType": "double",
      "ySide": "down",
      "yDistance": 90
    }
  },
  {
    "id": "d_wulu10",
    "name": "五路停车场",
    "status": "运营中",
    "note": "车道沟站西侧接轨；与6号线五路停车场共址，MTR局部放大可核",
    "anchor": {
      "type": "station",
      "stationId": "chedaogou",
      "side": "west",
      "leadType": "double",
      "ySide": "down",
      "yDistance": 90
    }
  }
],
  customTracks: [],
};

export const beijingLine10: SeedLine = {
  cityCode: 'beijing',
  code: "line10",
  name: "10号线",
  lineColor: "#0092BC",
  logoUrl: null,
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(data),
  milestones: [
  {
    "eventDate": "2012-12-30",
    "title": "10号线二期成环运营",
    "description": "10号线二期开通，与一期贯通形成环线。",
    "targetType": "line",
    "sourceUrl": "http://paper.people.com.cn/rmrbhwb/html/2013-01/04/content_1180092.htm"
  }
],
};
