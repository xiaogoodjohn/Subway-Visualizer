import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// 北京地铁 亦庄线：宋家庄—亦庄火车站，14 座车站。
// 站序按官网 lineStations 接口；上行开往 songjiazhuang，下行开往 yizhuanghuochezhan。
// 右侧行车，面对画布左→右站序，上行正线位于图上股，upRail = 'top'。
const data: LineDataInput = {
  topology: "linear",
  directions: {
  "up": "songjiazhuang",
  "down": "yizhuanghuochezhan",
  "upRail": "top"
},
  stations: [
  {
    "id": "songjiazhuang",
    "name": "宋家庄",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "5号线",
      "10号线"
    ],
    "note": "2010-12-30 开通；地下岛式站台；换乘 5号线、10号线"
  },
  {
    "id": "xiaocun",
    "name": "肖村",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2010-12-30 开通；地下岛式站台"
  },
  {
    "id": "xiaohongmen",
    "name": "小红门",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2010-12-30 开通；地下岛式站台"
  },
  {
    "id": "jiugong",
    "name": "旧宫",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2010-12-30 开通；高架侧式站台"
  },
  {
    "id": "yizhuangqiao",
    "name": "亦庄桥",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2010-12-30 开通；高架侧式站台"
  },
  {
    "id": "yizhuangwenhuayuan",
    "name": "亦庄文化园",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2010-12-30 开通；高架侧式站台"
  },
  {
    "id": "wanyuanjie",
    "name": "万源街",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2010-12-30 开通；高架侧式站台"
  },
  {
    "id": "rongjingdongjie",
    "name": "荣京东街",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2010-12-30 开通；高架侧式站台"
  },
  {
    "id": "rongchangdongjie",
    "name": "荣昌东街",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "亦庄T1线"
    ],
    "note": "与亦庄T1线换乘"
  },
  {
    "id": "tongjinanlu",
    "name": "同济南路",
    "status": "运营中",
    "platformType": "island-2side-3",
    "transferLines": [],
    "note": "高架一岛一侧式站台"
  },
  {
    "id": "jinghailu",
    "name": "经海路",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2010-12-30 开通；高架侧式站台"
  },
  {
    "id": "ciqunan",
    "name": "次渠南",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2010-12-30 开通；地下岛式站台"
  },
  {
    "id": "ciqu",
    "name": "次渠",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "17号线"
    ],
    "note": "2010-12-30 开通；地下岛式站台；换乘 17号线"
  },
  {
    "id": "yizhuanghuochezhan",
    "name": "亦庄火车站",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "东端终点，2018-12-30开通；台湖车辆段接轨"
  }
],
  segments: [
    ...buildDoubleSegments([
      [
  "songjiazhuang",
  "xiaocun",
  "运营中",
  100
],
      [
  "xiaocun",
  "xiaohongmen",
  "运营中",
  100
],
      [
  "xiaohongmen",
  "jiugong",
  "运营中",
  100
],
      [
  "jiugong",
  "yizhuangqiao",
  "运营中",
  100
],
      [
  "yizhuangqiao",
  "yizhuangwenhuayuan",
  "运营中",
  100
],
      [
  "yizhuangwenhuayuan",
  "wanyuanjie",
  "运营中",
  100
],
      [
  "wanyuanjie",
  "rongjingdongjie",
  "运营中",
  100
],
      [
  "rongjingdongjie",
  "rongchangdongjie",
  "运营中",
  100
],
      [
  "rongchangdongjie",
  "tongjinanlu",
  "运营中",
  100
],
      [
  "tongjinanlu",
  "jinghailu",
  "运营中",
  100
],
      [
  "jinghailu",
  "ciqunan",
  "运营中",
  100
],
      [
  "ciqunan",
  "ciqu",
  "运营中",
  100
],
      [
  "ciqu",
  "yizhuanghuochezhan",
  "运营中",
  100
],
    ]),
  ],
  facilities: [
  {
    "id": "fac_c_songjiazhuang_yizhuang_w",
    "kind": "crossover",
    "stationId": "songjiazhuang",
    "side": "west",
    "order": 0,
    "crossoverType": "scissors"
  },
  {
    "id": "fac_tail_songjiazhuang_yizhuang_w",
    "kind": "tail-track",
    "stationId": "songjiazhuang",
    "side": "west",
    "order": 1,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true
  },
  {
    "id": "fac_c_yizhuanghuochezhan_e",
    "kind": "crossover",
    "stationId": "yizhuanghuochezhan",
    "side": "east",
    "order": 0,
    "crossoverType": "scissors"
  },
  {
    "id": "fac_tail_yizhuanghuochezhan_e",
    "kind": "tail-track",
    "stationId": "yizhuanghuochezhan",
    "side": "east",
    "order": 1,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true
  }
],
  depots: [
  {
    "id": "d_taihu",
    "name": "台湖车辆段",
    "status": "运营中",
    "note": "亦庄火车站站西侧接轨",
    "anchor": {
      "type": "station",
      "stationId": "yizhuanghuochezhan",
      "side": "west",
      "leadType": "double",
      "ySide": "up",
      "yDistance": 90
    }
  },
  {
    "id": "d_songjiazhuang_yizhuang",
    "name": "宋家庄停车场",
    "status": "运营中",
    "note": "宋家庄站西侧接轨",
    "anchor": {
      "type": "station",
      "stationId": "songjiazhuang",
      "side": "west",
      "leadType": "double",
      "ySide": "down",
      "yDistance": 90
    }
  }
],
  customTracks: [],
};

export const beijingLineYizhuang: SeedLine = {
  cityCode: 'beijing',
  code: "lineYizhuang",
  name: "亦庄线",
  lineColor: "#D0006F",
  logoUrl: null,
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(data),
  milestones: [
  {
    "eventDate": "2010-12-30",
    "title": "亦庄线开通试运营",
    "description": "宋家庄至次渠段开通试运营。",
    "targetType": "line",
    "sourceUrl": "https://epaper.gmw.cn/gmrb/html/2011-01/04/nw.D110000gmrb_20110104_1-05.htm"
  }
],
};
