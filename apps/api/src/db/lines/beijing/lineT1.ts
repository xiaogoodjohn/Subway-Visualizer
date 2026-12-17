import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// 北京地铁 亦庄T1线：定海园—屈庄（老观里暂缓），15 座车站。
// 站序按官网 lineStations 接口；上行开往 dinghaiyuan，下行开往 quzhuang。
// 右侧行车，面对画布左→右站序（定海园→屈庄→老观里），上行正线位于图上股，upRail = 'top'。
// 配线以 .cankao/MTR2.8.0.pdf 黑色配线实绘为准（tmp/lt1_*.png）：
//   定海园站东剪刀、站西双股尽头尾轨 + 图上股引出「×4~6」单股尽头存车线；
//   亦创会展中心站西（\）、泰河路站东（\）、瑞合庄站西（\）各一单渡线；
//   屈庄站东两组剪刀 + 双股尽头尾轨，两组剪刀之间图下股引出「临时停车场」单引线；
//   老观里站及老观里车辆段暂缓/未施工。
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
    "transferLines": [],
    "note": "北端终点；站东交叉渡线、站西双股尽头尾轨及图上股引出「×4~6」单股存车线"
  },
  {
    "id": "dinghaiyuanxi",
    "name": "定海园西",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "交错侧式站台；站东预留道岔通往亦庄有轨T2线（规划）"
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
    "transferLines": [],
    "note": "站西单渡线；站西预留道岔通往亦庄有轨T2线、T3线（规划）"
  },
  {
    "id": "rongchangdongjie",
    "name": "荣昌东街",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "亦庄线"
    ],
    "note": "换乘 亦庄线；与亦庄线立体交越、无轨道联络"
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
    "transferLines": [],
    "note": "站东单渡线；站西预留道岔通往亦庄有轨T4线（规划）"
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
    "platformType": "side",
    "transferLines": [],
    "note": "交错侧式站台；站西单渡线"
  },
  {
    "id": "rongxingjie",
    "name": "融兴街",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "交错侧式站台"
  },
  {
    "id": "quzhuang",
    "name": "屈庄",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "交错侧式站台；目前运营南端终点；站东两组交叉渡线+双股尽头尾轨，两组剪刀之间图下股引出「临时停车场」（已建接轨）；屈庄—老观里区间未施工"
  },
  {
    "id": "laoguanli",
    "name": "老观里",
    "status": "暂缓开通",
    "platformType": "island",
    "transferLines": [],
    "note": "暂缓开通；老观里站及老观里车辆段均暂缓/未施工（配线图未绘老观里车辆段本体，现有运营线于屈庄站东接轨临时停车场）"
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
    "id": "fac_c_dinghaiyuan_e",
    "kind": "crossover",
    "stationId": "dinghaiyuan",
    "side": "east",
    "order": 0,
    "crossoverType": "scissors",
    "note": "站东交叉渡线（PDF 实绘 X 位于站台与定海园西之间）"
  },
  {
    "id": "fac_sid_dinghaiyuan_w",
    "kind": "siding",
    "stationId": "dinghaiyuan",
    "side": "west",
    "order": 0,
    "fromTrack": "up",
    "direction": "out-up",
    "sidingType": "siding",
    "hasBufferStop": true,
    "length": 68,
    "label": "存车线 ×4~6",
    "note": "站西单股尽头存车线：自图面上股（往定海园上行）台尾前分岔向图外上方引出并向西延伸，尽头设车挡，可停放4~6列"
  },
  {
    "id": "fac_tail_dinghaiyuan_w",
    "kind": "tail-track",
    "stationId": "dinghaiyuan",
    "side": "west",
    "order": 1,
    "trackCount": 2,
    "length": 28,
    "extendPastFacilities": false,
    "hasBufferStop": true,
    "note": "站西双股尽头尾轨（台尾设车挡；上股外侧另引出「×4~6」存车线）"
  },
  {
    "id": "fac_c_yichuang_w",
    "kind": "crossover",
    "stationId": "yichuanghuizhanzhongxin",
    "side": "west",
    "order": 0,
    "crossoverType": "up-down",
    "note": "站西单渡线（展开为 \\）；站西另有灰色预留道岔通往T2/T3（规划）"
  },
  {
    "id": "fac_c_taihelu_e",
    "kind": "crossover",
    "stationId": "taihelu",
    "side": "east",
    "order": 0,
    "crossoverType": "up-down",
    "note": "站东单渡线（展开为 \\）；站西另有灰色预留道岔通往T4（规划）"
  },
  {
    "id": "fac_c_ruihezhuang_w",
    "kind": "crossover",
    "stationId": "ruihezhuang",
    "side": "west",
    "order": 0,
    "crossoverType": "up-down",
    "note": "站西单渡线（近站端接图面下股/下行，远站端接图面上股/上行，展开为 \\）"
  },
  {
    "id": "fac_c_quzhuang_e",
    "kind": "crossover",
    "stationId": "quzhuang",
    "side": "east",
    "order": 0,
    "crossoverType": "scissors",
    "note": "站东第一组交叉渡线（近站台）"
  },
  {
    "id": "fac_c_quzhuang_e2",
    "kind": "crossover",
    "stationId": "quzhuang",
    "side": "east",
    "order": 1,
    "crossoverType": "scissors",
    "note": "站东第二组交叉渡线（近尾轨）；临时停车场单引线自两组剪刀之间图面下股引出"
  },
  {
    "id": "fac_tail_quzhuang_e",
    "kind": "tail-track",
    "stationId": "quzhuang",
    "side": "east",
    "order": 2,
    "trackCount": 2,
    "length": 56,
    "hasBufferStop": true,
    "note": "站东双股尽头尾轨（运营南端车挡；其外方接老观里未施工区间）"
  }
],
  depots: [
  {
    "id": "d_quzhuang_temp",
    "name": "临时停车场",
    "status": "运营中",
    "note": "临时停车场（已建接轨，位于屈庄站东）：自第一、二组交叉渡线之间图面下股（y+10）向图下侧引出；区别于暂缓/未施工的老观里站及老观里车辆段",
    "anchor": {
      "type": "station",
      "stationId": "quzhuang",
      "side": "east",
      "leadType": "single",
      "ySide": "down",
      "customLeadTrackIds": ["ct_quzhuang_temp_lead"]
    }
  }
],
  customTracks: [
  {
    "id": "ct_quzhuang_temp_lead",
    "status": "运营中",
    "style": "dashed",
    "note": "屈庄站东临时停车场单股引线：自第一、二组交叉渡线之间图面下股（dx=60, trackSlot=1）向图下侧45°引出至临时停车场（已建接轨，PDF 呈实线起岔过渡虚线）",
    "points": [
      { "stationId": "quzhuang", "dx": 60, "trackSlot": 1 },
      { "stationId": "quzhuang", "dx": 10, "trackSlot": 6 }
    ]
  }
],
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
    "eventDate": "2017-05-09",
    "title": "亦庄T1线全线进场施工",
    "description": "亦庄新城现代有轨电车T1线全线进场施工（北京建工集团承建）。",
    "targetType": "line",
    "sourceUrl": "https://www.cnr.cn/bj/jrbj/20170510/t20170510_523747433.shtml"
  },
  {
    "eventDate": "2020-05-08",
    "title": "亦庄T1线启动空载试运行",
    "description": "T1线启动为期3个月的空载试运行（开发区官网当日发布安全注意事项公告）。",
    "targetType": "line",
    "sourceUrl": "https://www.163.com/dy/article/G26L6MSI0511T04N.html"
  },
  {
    "eventDate": "2020-12-31",
    "title": "亦庄T1线开通试运营",
    "description": "亦庄新城现代有轨电车T1线开通试运营，老观里站暂缓。",
    "targetType": "line",
    "sourceUrl": "https://epaper.gmw.cn/gmrb/html/2021-01/02/nw.D110000gmrb_20210102_6-02.htm"
  }
],
};
