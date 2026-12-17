import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// 北京地铁 大兴机场线（北京市轨道交通运营管理有限公司运营）：大兴机场—草桥，全长约 41.36 公里，3 座车站。
// 站序按官网 lineStations 接口；BJMOA 首末车表与延时公告证实上行开往草桥（进城为上），下行开往大兴机场。
// 面对画布左→右站序（大兴机场→大兴新城→草桥），上行正线位于图下股，upRail = 'bottom'；图面西=PDF 北=画布右。
// MTR2.8.0 配线核对：草桥站北（画布东）剪刀+双股尾轨车挡、站南（画布西）单渡线；大兴新城站南（画布西）
// 双线出入段线接磁各庄车辆段，出岔后夹于两正线间南行再折向图面上侧，立体跨过上股正线（无道岔，设桥跨断口）；
// 大兴新城—大兴机场区间设临时停车场（两侧双端接轨存车线+两端正线间剪刀）；大兴机场站北（画布东）单渡线、
// 站南（画布西）剪刀+双股尾轨车挡（MTR 注「挡×2」）。大兴机场北停车场仅规划预留，一期无接轨，不臆画。
// 北延（草桥—丽泽商务区，3.5 km）在建、官方口径 2027 年前后投用，接轨配线未披露，不纳入 stations，仅记里程碑与站注。
const data: LineDataInput = {
  topology: "linear",
  directions: {
  "up": "caoqiao",
  "down": "daxingjichang",
  "upRail": "bottom"
},
  stations: [
  {
    "id": "daxingjichang",
    "name": "大兴机场",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "2019-09-26 开通；地下两座侧式站台夹两股正线；站南（画布西）剪刀+双股尽头尾轨车挡，站北（画布东）单渡线；大兴机场北停车场仅规划预留，一期无车辆段接轨"
  },
  {
    "id": "daxingxincheng",
    "name": "大兴新城",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2019-09-26 开通；工程名磁各庄站；地下岛式站台；站南（画布西）咽喉双道岔接磁各庄车辆段双线出入段线，引线立体跨越图面上股正线（无道岔）；规划换乘 S6 线"
  },
  {
    "id": "caoqiao",
    "name": "草桥",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "10号线",
      "19号线"
    ],
    "note": "2019-09-26 开通；地下两座侧式站台；与10号线、19号线换乘；草桥城市航站楼 2019-09-25 启用值机与行李托运；站北（画布东）剪刀+双股尽头尾轨车挡，站南（画布西）单渡线；北延丽泽商务区站在建"
  }
],
  segments: [
    ...buildDoubleSegments([
      [
  "daxingjichang",
  "daxingxincheng",
  "运营中",
  100
],
      [
  "daxingxincheng",
  "caoqiao",
  "运营中",
  100
],
    ]),
  ],
  facilities: [
  {
    "id": "fac_c_daxingjichang_e",
    "kind": "crossover",
    "stationId": "daxingjichang",
    "side": "east",
    "order": 0,
    "crossoverType": "down-up",
    "note": "大兴机场站北（画布东）单渡线，西轨北端接东轨南端（MTR2.8.0 实测）"
  },
  {
    "id": "fac_c_daxingjichang_w",
    "kind": "crossover",
    "stationId": "daxingjichang",
    "side": "west",
    "order": 0,
    "crossoverType": "scissors",
    "note": "大兴机场站南（画布西）交叉渡线，衔接站后双股尾轨"
  },
  {
    "id": "fac_tail_daxingjichang_w",
    "kind": "tail-track",
    "stationId": "daxingjichang",
    "side": "west",
    "order": 1,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true,
    "note": "大兴机场站南双股尽头尾轨，MTR 注「挡×2」"
  },
  {
    "id": "fac_c_caoqiao_w",
    "kind": "crossover",
    "stationId": "caoqiao",
    "side": "west",
    "order": 0,
    "crossoverType": "down-up",
    "note": "草桥站南（画布西）单渡线，图面上股北端接图下股南端（MTR2.8.0 实测）"
  },
  {
    "id": "fac_c_caoqiao_e",
    "kind": "crossover",
    "stationId": "caoqiao",
    "side": "east",
    "order": 0,
    "crossoverType": "scissors",
    "note": "草桥站北（画布东）交叉渡线，衔接站后双股尾轨"
  },
  {
    "id": "fac_tail_caoqiao_e",
    "kind": "tail-track",
    "stationId": "caoqiao",
    "side": "east",
    "order": 1,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true,
    "note": "草桥站北双股尽头尾轨，尽头设车挡；北延贯通后将被改造"
  }
],
  depots: [
  {
    "id": "d_cigezhuang",
    "name": "磁各庄车辆段",
    "status": "运营中",
    "note": "MTR 注「磁各庄车辆段」（又称大兴新城车辆段），接轨于大兴新城站；双线出入段线自站南（画布西）咽喉两正线各接一岔，出岔后夹于两正线间南行，再折向图面上侧立体跨越上股正线（无道岔）入段",
    "anchor": {
      "type": "station",
      "stationId": "daxingxincheng",
      "side": "west",
      "leadType": "double",
      "ySide": "up",
      "customLeadTrackIds": [
        "ct_cigezhuang_lead_top",
        "ct_cigezhuang_lead_bottom"
      ]
    }
  }
],
  customTracks: [
  {
    "id": "ct_cigezhuang_lead_top",
    "status": "运营中",
    "hasBridgeGap": true,
    "note": "磁各庄车辆段上侧出入段线：自图面上股（下行）正线站南端外接岔，斜入两正线间南行，再折向图面上侧立体跨越上股正线入段",
    "points": [
      {
        "stationId": "daxingxincheng",
        "dx": -24,
        "trackSlot": -1
      },
      {
        "stationId": "daxingxincheng",
        "dx": -36,
        "trackSlot": 0.35
      },
      {
        "stationId": "daxingxincheng",
        "dx": -64,
        "trackSlot": 0.35
      },
      {
        "stationId": "daxingxincheng",
        "dx": -80,
        "trackSlot": -3.2
      },
      {
        "stationId": "daxingxincheng",
        "dx": -80,
        "trackSlot": -5.5
      }
    ]
  },
  {
    "id": "ct_cigezhuang_lead_bottom",
    "status": "运营中",
    "hasBridgeGap": true,
    "note": "磁各庄车辆段下侧出入段线：自图下股（上行）正线站南端外接岔，斜入两正线间南行（与上侧引线交叉），再与上侧引线保持间距并行折向图面上侧立体跨越上股正线入段",
    "points": [
      {
        "stationId": "daxingxincheng",
        "dx": -24,
        "trackSlot": 1
      },
      {
        "stationId": "daxingxincheng",
        "dx": -36,
        "trackSlot": -0.35
      },
      {
        "stationId": "daxingxincheng",
        "dx": -76,
        "trackSlot": -0.35
      },
      {
        "stationId": "daxingxincheng",
        "dx": -92,
        "trackSlot": -3.2
      },
      {
        "stationId": "daxingxincheng",
        "dx": -92,
        "trackSlot": -5.5
      }
    ]
  },
  {
    "id": "ct_temp_yard_w_scissors_1",
    "status": "运营中",
    "note": "临时停车场西端（大兴机场侧）正线间交叉渡线对角线一",
    "points": [
      {
        "stationId": "daxingjichang",
        "dx": 74,
        "trackSlot": -1
      },
      {
        "stationId": "daxingjichang",
        "dx": 94,
        "trackSlot": 1
      }
    ]
  },
  {
    "id": "ct_temp_yard_w_scissors_2",
    "status": "运营中",
    "note": "临时停车场西端（大兴机场侧）正线间交叉渡线对角线二",
    "points": [
      {
        "stationId": "daxingjichang",
        "dx": 74,
        "trackSlot": 1
      },
      {
        "stationId": "daxingjichang",
        "dx": 94,
        "trackSlot": -1
      }
    ]
  },
  {
    "id": "ct_temp_yard_top",
    "status": "运营中",
    "bufferStopAt": "both",
    "label": "临时停车场",
    "labelPlacement": "above-mid",
    "note": "临时停车场图面上侧存车线：两端设尽端车挡短 stub 并经道岔回接图面上股正线",
    "points": [
      {
        "stationId": "daxingjichang",
        "dx": 112,
        "trackSlot": -2.4
      },
      {
        "stationId": "daxingjichang",
        "dx": 202,
        "trackSlot": -2.4
      }
    ]
  },
  {
    "id": "ct_temp_yard_top_w_turnout",
    "status": "运营中",
    "note": "临时停车场图面上侧存车线西端回接图面上股正线道岔",
    "points": [
      {
        "stationId": "daxingjichang",
        "dx": 142,
        "trackSlot": -1
      },
      {
        "stationId": "daxingjichang",
        "dx": 128,
        "trackSlot": -2.4
      }
    ]
  },
  {
    "id": "ct_temp_yard_top_e_turnout",
    "status": "运营中",
    "note": "临时停车场图面上侧存车线东端回接图面上股正线道岔",
    "points": [
      {
        "stationId": "daxingjichang",
        "dx": 170,
        "trackSlot": -1
      },
      {
        "stationId": "daxingjichang",
        "dx": 186,
        "trackSlot": -2.4
      }
    ]
  },
  {
    "id": "ct_temp_yard_bottom",
    "status": "运营中",
    "bufferStopAt": "both",
    "note": "临时停车场图下侧存车线：两端设尽端车挡短 stub 并经道岔回接图下股正线",
    "points": [
      {
        "stationId": "daxingjichang",
        "dx": 112,
        "trackSlot": 2.4
      },
      {
        "stationId": "daxingjichang",
        "dx": 202,
        "trackSlot": 2.4
      }
    ]
  },
  {
    "id": "ct_temp_yard_bottom_w_turnout",
    "status": "运营中",
    "note": "临时停车场图下侧存车线西端回接图下股正线道岔",
    "points": [
      {
        "stationId": "daxingjichang",
        "dx": 142,
        "trackSlot": 1
      },
      {
        "stationId": "daxingjichang",
        "dx": 128,
        "trackSlot": 2.4
      }
    ]
  },
  {
    "id": "ct_temp_yard_bottom_e_turnout",
    "status": "运营中",
    "note": "临时停车场图下侧存车线东端回接图下股正线道岔",
    "points": [
      {
        "stationId": "daxingjichang",
        "dx": 170,
        "trackSlot": 1
      },
      {
        "stationId": "daxingjichang",
        "dx": 186,
        "trackSlot": 2.4
      }
    ]
  },
  {
    "id": "ct_temp_yard_e_scissors_1",
    "status": "运营中",
    "note": "临时停车场东端（大兴新城侧）正线间交叉渡线对角线一",
    "points": [
      {
        "stationId": "daxingjichang",
        "dx": 220,
        "trackSlot": -1
      },
      {
        "stationId": "daxingjichang",
        "dx": 240,
        "trackSlot": 1
      }
    ]
  },
  {
    "id": "ct_temp_yard_e_scissors_2",
    "status": "运营中",
    "note": "临时停车场东端（大兴新城侧）正线间交叉渡线对角线二",
    "points": [
      {
        "stationId": "daxingjichang",
        "dx": 220,
        "trackSlot": 1
      },
      {
        "stationId": "daxingjichang",
        "dx": 240,
        "trackSlot": -1
      }
    ]
  }
],
};

export const beijingLineDaxingAirport: SeedLine = {
  cityCode: 'beijing',
  code: "lineDaxingAirport",
  name: "大兴机场线",
  lineColor: "#004A9C",
  logoUrl: null,
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(data),
  milestones: [
  {
    "eventDate": "2016-12-26",
    "title": "新机场线全面开工建设",
    "description": "2016 年 12 月 26 日新机场线北段 2 号区间风井开工仪式举行，标志全线全面开工。",
    "targetType": "line",
    "sourceUrl": "https://www.chinanews.com.cn/m/sh/2016/12-27/8105517.shtml"
  },
  {
    "eventDate": "2019-09-25",
    "title": "草桥城市航站楼启用值机与行李托运",
    "description": "大兴机场草桥城市航站楼于 2019 年 9 月 25 日启用，可办理值机与行李托运。",
    "targetType": "station",
    "targetId": "caoqiao",
    "sourceUrl": "https://xinwen.bjd.com.cn/content/s616153dde4b08aed9d826e00.html"
  },
  {
    "eventDate": "2019-09-26",
    "title": "大兴机场线开通试运营",
    "description": "草桥至大兴机场段开通试运营。",
    "targetType": "line",
    "sourceUrl": "https://xinwen.bjd.com.cn/content/s65b26df1e4b09ed1ddfacf26.html"
  },
  {
    "eventDate": "2020-12-18",
    "title": "北延一体化工程开工建设",
    "description": "丽泽城市航站楼及新机场线北延一体化工程于 2020 年 12 月 18 日动员开工，北延自草桥向北 3.5 km 设丽泽商务区站。",
    "targetType": "line",
    "sourceUrl": "https://m.bjnews.com.cn/detail/160826435015824.html"
  },
  {
    "eventDate": "2024-06-19",
    "title": "草桥城市航站楼开启国际行李托运",
    "description": "2024 年 6 月 19 日草桥城市航站楼在海关远程监管下开启国际行李托运业务。",
    "targetType": "station",
    "targetId": "caoqiao",
    "sourceUrl": "https://m.bjnews.com.cn/detail/1718952905129772.html"
  }
],
};
