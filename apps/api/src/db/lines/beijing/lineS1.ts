import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// 北京地铁 S1线：石厂—苹果园，8 座车站。
// 站序按官网 lineStations 接口；上行开往 pingguoyuan，下行开往 shichang。
// 右侧行车，面对画布左→右站序，上行正线位于图下股，upRail = 'bottom'。
const data: LineDataInput = {
  topology: "linear",
  directions: {
  "up": "pingguoyuan",
  "down": "shichang",
  "upRail": "bottom"
},
  stations: [
  {
    "id": "shichang",
    "name": "石厂",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "西端终点；石门营车辆段接轨"
  },
  {
    "id": "xiaoyuan",
    "name": "小园",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2017-12-30 开通；高架侧式站台"
  },
  {
    "id": "liyuanzhuang",
    "name": "栗园庄",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2017-12-30 开通；高架侧式站台"
  },
  {
    "id": "shangan",
    "name": "上岸",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2017-12-30 开通；高架侧式站台"
  },
  {
    "id": "qiaohuying",
    "name": "桥户营",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2017-12-30 开通；高架侧式站台"
  },
  {
    "id": "sidaoqiao",
    "name": "四道桥",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2017-12-30 开通；高架侧式站台"
  },
  {
    "id": "jinanqiao",
    "name": "金安桥",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "6号线",
      "11号线"
    ],
    "note": "2017-12-30 开通；高架侧式站台；换乘 6号线、11号线"
  },
  {
    "id": "pingguoyuan",
    "name": "苹果园",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "1号线",
      "6号线"
    ],
    "note": "高架侧式站台；2021-12-31开通，与1号线、6号线换乘"
  }
],
  segments: [
    ...buildDoubleSegments([
      [
  "shichang",
  "xiaoyuan",
  "运营中",
  100
],
      [
  "xiaoyuan",
  "liyuanzhuang",
  "运营中",
  100
],
      [
  "liyuanzhuang",
  "shangan",
  "运营中",
  100
],
      [
  "shangan",
  "qiaohuying",
  "运营中",
  100
],
      [
  "qiaohuying",
  "sidaoqiao",
  "运营中",
  100
],
      [
  "sidaoqiao",
  "jinanqiao",
  "运营中",
  100
],
      [
  "jinanqiao",
  "pingguoyuan",
  "运营中",
  100
],
    ]),
  ],
  facilities: [
  {
    "id": "fac_c_shichang_w",
    "kind": "crossover",
    "stationId": "shichang",
    "side": "west",
    "order": 0,
    "crossoverType": "scissors"
  },
  {
    "id": "fac_tail_shichang_w",
    "kind": "tail-track",
    "stationId": "shichang",
    "side": "west",
    "order": 1,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true
  },
  {
    "id": "fac_c_pingguoyuan_s1_e",
    "kind": "crossover",
    "stationId": "pingguoyuan",
    "side": "east",
    "order": 0,
    "crossoverType": "scissors"
  },
  {
    "id": "fac_tail_pingguoyuan_s1_e",
    "kind": "tail-track",
    "stationId": "pingguoyuan",
    "side": "east",
    "order": 1,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true
  }
],
  depots: [
  {
    "id": "d_shimenying",
    "name": "石门营车辆段",
    "status": "运营中",
    "note": "石厂站北侧接轨",
    "anchor": {
      "type": "station",
      "stationId": "shichang",
      "side": "west",
      "leadType": "double",
      "ySide": "up",
      "yDistance": 90
    }
  }
],
  customTracks: [],
};

export const beijingLineS1: SeedLine = {
  cityCode: 'beijing',
  code: "lineS1",
  name: "S1线",
  lineColor: "#A45A2A",
  logoUrl: null,
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(data),
  milestones: [
  {
    "eventDate": "2017-12-30",
    "title": "S1线开通试运营",
    "description": "磁浮S1线石厂至金安桥段开通试运营。",
    "targetType": "line",
    "sourceUrl": "https://jtw.beijing.gov.cn/xxgk/xwfbh/201912/t20191209_1007565.html"
  },
  {
    "eventDate": "2021-12-31",
    "title": "S1线苹果园站开通",
    "description": "S1线剩余段苹果园站开通，与1号线、6号线换乘。",
    "targetType": "station",
    "targetId": "pingguoyuan",
    "sourceUrl": "https://xinwen.bjd.com.cn/content/s61cd1e24e4b0b9f572bbc2a6.html"
  }
],
};
