import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// 北京地铁 首都机场线：北新桥—2号航站楼，6 座车站。
// 站序按官网 lineStations 接口；上行开往 beixinqiao，下行开往 2haozhanlou。
// 右侧行车，面对画布左→右站序，上行正线位于图上股，upRail = 'top'。
const data: LineDataInput = {
  topology: "branch",
  directions: {
  "up": "beixinqiao",
  "down": "2haozhanlou",
  "upRail": "top"
},
  stations: [
  {
    "id": "beixinqiao",
    "name": "北新桥",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "5号线"
    ],
    "note": "地下侧式站台；2021-12-31开通，与5号线换乘"
  },
  {
    "id": "dongzhimen",
    "name": "东直门",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "2号线",
      "13号线"
    ],
    "note": "地下侧式站台；与2号线、13号线出站换乘"
  },
  {
    "id": "sanyuanqiao",
    "name": "三元桥",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "10号线",
      "12号线"
    ],
    "note": "2008-07-19 开通；地下岛式站台；换乘 10号线、12号线"
  },
  {
    "id": "wangjingnan",
    "name": "望京南",
    "status": "暂缓开通",
    "platformType": "side",
    "transferLines": [
      "14号线"
    ],
    "note": "加站工程在建，暂缓开通"
  },
  {
    "id": "3haozhanlou",
    "name": "3号航站楼",
    "status": "运营中",
    "platformType": "island-2side-3",
    "transferLines": [],
    "note": "高架岛式侧式站台；天竺车辆段接轨"
  },
  {
    "id": "2haozhanlou",
    "name": "2号航站楼",
    "status": "运营中",
    "platformType": "single",
    "transferLines": [],
    "yLevel": 1,
    "branchId": "airport",
    "note": "地下单线侧式站台；机场端支线终点"
  }
],
  segments: [
    ...buildDoubleSegments([
      [
  "beixinqiao",
  "dongzhimen",
  "运营中",
  100
],
      [
  "dongzhimen",
  "sanyuanqiao",
  "运营中",
  100
],
      [
  "sanyuanqiao",
  "wangjingnan",
  "运营中",
  100
],
      [
  "wangjingnan",
  "3haozhanlou",
  "运营中",
  100
],
      [
  "3haozhanlou",
  "2haozhanlou",
  "运营中",
  100
],
    ]),
  ],
  facilities: [
  {
    "id": "fac_tail_3haozhanlou_e",
    "kind": "tail-track",
    "stationId": "3haozhanlou",
    "side": "east",
    "order": 0,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true
  },
  {
    "id": "fac_tail_2haozhanlou_e",
    "kind": "tail-track",
    "stationId": "2haozhanlou",
    "side": "east",
    "order": 0,
    "trackCount": 1,
    "length": 56,
    "hasBufferStop": true
  }
],
  depots: [
  {
    "id": "d_tianzhu",
    "name": "天竺车辆段",
    "status": "运营中",
    "note": "3号航站楼站西侧接轨",
    "anchor": {
      "type": "station",
      "stationId": "3haozhanlou",
      "side": "west",
      "leadType": "double",
      "ySide": "up",
      "yDistance": 90
    }
  }
],
  customTracks: [],
};

export const beijingLineCapitalAirport: SeedLine = {
  cityCode: 'beijing',
  code: "lineCapitalAirport",
  name: "首都机场线",
  lineColor: "#A192B2",
  logoUrl: null,
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(data),
  milestones: [
  {
    "eventDate": "2008-07-19",
    "title": "首都机场线开通试运营",
    "description": "东直门至2号航站楼段开通试运营。",
    "targetType": "line",
    "sourceUrl": "https://epaper.gmw.cn/gmrb/html/2011-01/04/nw.D110000gmrb_20110104_1-05.htm"
  },
  {
    "eventDate": "2021-12-31",
    "title": "首都机场线北新桥站开通",
    "description": "首都机场线西延北新桥站开通，与5号线换乘。",
    "targetType": "station",
    "targetId": "beixinqiao",
    "sourceUrl": "https://www.beijing.gov.cn/renwen/lsfm/202201/t20220107_2585509.html"
  }
],
};
