import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// 北京地铁 亦庄T1线：定海园—屈庄，15 座车站。
// 站序按官网 lineStations 接口；上行开往 dinghaiyuan，下行开往 quzhuang。
// 右侧行车，面对画布左→右站序，上行正线位于图上股，upRail = 'top'。
const data: LineDataInput = {
  topology: "linear",
  directions: {
  "up": "dinghaiyuan",
  "down": "quzhuang",
  "upRail": "top"
},
  stations: [
  {
    "id": "dinghaiyuan",
    "name": "定海园",
    "status": "运营中",
    "platformType": "island",
    "transferLines": []
  },
  {
    "id": "dinghaiyuanxi",
    "name": "定海园西",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "交错侧式站台"
  },
  {
    "id": "jinghaiyilu",
    "name": "经海一路",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "交错侧式站台"
  },
  {
    "id": "yichuanghuizhanzhongxin",
    "name": "亦创会展中心",
    "status": "运营中",
    "platformType": "island",
    "transferLines": []
  },
  {
    "id": "rongchangdongjie",
    "name": "荣昌东街",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "亦庄线"
    ],
    "note": "换乘 亦庄线"
  },
  {
    "id": "yizhuangtongren",
    "name": "亦庄同仁",
    "status": "运营中",
    "platformType": "island",
    "transferLines": []
  },
  {
    "id": "luquandong",
    "name": "鹿圈东",
    "status": "运营中",
    "platformType": "island",
    "transferLines": []
  },
  {
    "id": "taihelu",
    "name": "泰河路",
    "status": "运营中",
    "platformType": "island",
    "transferLines": []
  },
  {
    "id": "jiuhaocun",
    "name": "九号村",
    "status": "运营中",
    "platformType": "island",
    "transferLines": []
  },
  {
    "id": "sihaizhuang",
    "name": "四海庄",
    "status": "运营中",
    "platformType": "island",
    "transferLines": []
  },
  {
    "id": "taiheqiaobei",
    "name": "太和桥北",
    "status": "运营中",
    "platformType": "island",
    "transferLines": []
  },
  {
    "id": "ruihezhuang",
    "name": "瑞合庄",
    "status": "运营中",
    "platformType": "island",
    "transferLines": []
  },
  {
    "id": "rongxingjie",
    "name": "融兴街",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "地面侧式站台"
  },
  {
    "id": "quzhuang",
    "name": "屈庄",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "地面侧式站台；目前运营南端终点，老观里车辆段临时接轨"
  },
  {
    "id": "laoguanli",
    "name": "老观里",
    "status": "暂缓开通",
    "platformType": "island",
    "transferLines": [],
    "note": "永久搁置暂缓开通；老观里车辆段位于起点附近"
  }
],
  segments: [
    ...buildDoubleSegments([
      [
  "dinghaiyuan",
  "dinghaiyuanxi",
  "运营中",
  100
],
      [
  "dinghaiyuanxi",
  "jinghaiyilu",
  "运营中",
  100
],
      [
  "jinghaiyilu",
  "yichuanghuizhanzhongxin",
  "运营中",
  100
],
      [
  "yichuanghuizhanzhongxin",
  "rongchangdongjie",
  "运营中",
  100
],
      [
  "rongchangdongjie",
  "yizhuangtongren",
  "运营中",
  100
],
      [
  "yizhuangtongren",
  "luquandong",
  "运营中",
  100
],
      [
  "luquandong",
  "taihelu",
  "运营中",
  100
],
      [
  "taihelu",
  "jiuhaocun",
  "运营中",
  100
],
      [
  "jiuhaocun",
  "sihaizhuang",
  "运营中",
  100
],
      [
  "sihaizhuang",
  "taiheqiaobei",
  "运营中",
  100
],
      [
  "taiheqiaobei",
  "ruihezhuang",
  "运营中",
  100
],
      [
  "ruihezhuang",
  "rongxingjie",
  "运营中",
  100
],
      [
  "rongxingjie",
  "quzhuang",
  "运营中",
  100
],
      [
  "quzhuang",
  "laoguanli",
  "未施工",
  100
],
    ]),
  ],
  facilities: [
  {
    "id": "fac_c_dinghaiyuan_w",
    "kind": "crossover",
    "stationId": "dinghaiyuan",
    "side": "west",
    "order": 0,
    "crossoverType": "scissors"
  },
  {
    "id": "fac_tail_dinghaiyuan_w",
    "kind": "tail-track",
    "stationId": "dinghaiyuan",
    "side": "west",
    "order": 1,
    "trackCount": 1,
    "length": 56,
    "hasBufferStop": true
  },
  {
    "id": "fac_c_quzhuang_e",
    "kind": "crossover",
    "stationId": "quzhuang",
    "side": "east",
    "order": 0,
    "crossoverType": "scissors"
  },
  {
    "id": "fac_tail_quzhuang_e",
    "kind": "tail-track",
    "stationId": "quzhuang",
    "side": "east",
    "order": 1,
    "trackCount": 1,
    "length": 56,
    "hasBufferStop": true
  }
],
  depots: [
  {
    "id": "d_laoguanli",
    "name": "老观里车辆段",
    "status": "运营中",
    "note": "老观里站暂缓开通，车辆段经屈庄站东侧临时停车场接轨",
    "anchor": {
      "type": "station",
      "stationId": "quzhuang",
      "side": "east",
      "leadType": "single",
      "ySide": "down",
      "yDistance": 80
    }
  }
],
  customTracks: [],
};

export const beijingLineT1: SeedLine = {
  cityCode: 'beijing',
  code: "lineT1",
  name: "亦庄T1线",
  lineColor: "#E6081B",
  logoUrl: null,
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(data),
  milestones: [
  {
    "eventDate": "2020-12-31",
    "title": "亦庄T1线开通试运营",
    "description": "亦庄新城现代有轨电车T1线开通试运营，老观里站暂缓。",
    "targetType": "line",
    "sourceUrl": "https://epaper.gmw.cn/gmrb/html/2021-01/02/nw.D110000gmrb_20210102_6-02.htm"
  }
],
};
