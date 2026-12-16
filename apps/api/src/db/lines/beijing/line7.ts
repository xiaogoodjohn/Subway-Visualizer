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
    "transferLines": ["9号线"],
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
    "platformType": "double-island-3",
    "transferLines": [],
    "note": "地下双岛三线；中央3道两端接正线，站东咽喉接焦化厂车辆段"
  },
  {
    "id": "jiaohuachang",
    "name": "焦化厂",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "地下侧式站台；西咽喉单渡线、东咽喉交叉渡线；焦化厂车辆段经双合站接轨"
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
    "platformType": "double-island-3",
    "transferLines": [],
    "note": "地下双岛三线；中央3道两端接正线，站东咽喉接张家湾停车场"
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
    "note": "7号线东端终点；站前与1号线有联络线，站后双股折返线及双股正线尾轨"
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
    // 北京西站：两股先分别向外联通 9 号线，再经剪刀渡线至双股车挡尾轨。
    { id: 'sid_beijingxizhan_line9_up', kind: 'siding', stationId: 'beijingxizhan', side: 'west', order: 0, fromTrack: 'up', direction: 'out-up', sidingType: 'connecting', targetLineName: '9号线', length: 14 },
    { id: 'sid_beijingxizhan_line9_down', kind: 'siding', stationId: 'beijingxizhan', side: 'west', order: 1, fromTrack: 'down', direction: 'out-down', sidingType: 'connecting', targetLineName: '9号线', length: 14 },
    { id: 'fac_c_beijingxizhan_w', kind: 'crossover', stationId: 'beijingxizhan', side: 'west', order: 2, crossoverType: 'scissors' },
    { id: 'fac_tail_beijingxizhan_w', kind: 'tail-track', stationId: 'beijingxizhan', side: 'west', order: 3, trackCount: 2, length: 68, hasBufferStop: true },
    { id: 'c_wanzi_w', kind: 'crossover', stationId: 'wanzi', side: 'west', crossoverType: 'up-down' },
    { id: 'ctr_daguanying_e', kind: 'center-track', stationId: 'daguanying', side: 'east', trackLayout: 'single-stub', length: 60, note: '达官营东侧中央存车线，两股接入，远端回接图上股并设车挡' },
    { id: 'ctr_hufangqiao_e', kind: 'center-track', stationId: 'hufangqiao', side: 'east', trackLayout: 'single-stub', length: 60, note: '虎坊桥东侧中央存车线，两股接入，远端回接图上股并设车挡' },
    { id: 'sid_zhushikou_line8', kind: 'siding', stationId: 'zhushikou', side: 'east', order: 0, fromTrack: 'down', direction: 'out-down', facing: 'toward-station', sidingType: 'connecting', targetLineName: '8号线', length: 22 },
    { id: 'c_zhushikou_e', kind: 'crossover', stationId: 'zhushikou', side: 'east', order: 1, crossoverType: 'down-up' },
    { id: 'sid_ciqikou_line5', kind: 'siding', stationId: 'ciqikou', side: 'east', order: 0, fromTrack: 'down', direction: 'out-down', facing: 'toward-station', sidingType: 'connecting', targetLineName: '5号线', length: 22 },
    { id: 'c_ciqikou_e', kind: 'crossover', stationId: 'ciqikou', side: 'east', order: 1, crossoverType: 'down-up' },
    { id: 'ctr_guangqumenwai_e', kind: 'center-track', stationId: 'guangqumenwai', side: 'east', trackLayout: 'single-stub', length: 60, note: '广渠门外东侧中央存车线，两股接入，远端回接图上股并设车挡' },
    { id: 'c_jiulongshan_w', kind: 'crossover', stationId: 'jiulongshan', side: 'west', crossoverType: 'down-up' },
    { id: 'ctr_huagong_e', kind: 'center-track', stationId: 'huagong', side: 'east', trackLayout: 'double-stub', length: 65, note: '化工东侧双股存车线，近端剪刀渡线，远端各自回接邻侧正线并设车挡' },
    { id: 'ctr_shuanghe', kind: 'center-track', stationId: 'shuanghe', side: 'east', placement: 'in-station', trackLayout: 'through', length: 58, note: '双合站内中央3道，两端接上下正线，向东另引出焦化厂车辆段联络线' },
    { id: 'c_jiaohuachang_w', kind: 'crossover', stationId: 'jiaohuachang', side: 'west', crossoverType: 'down-up' },
    { id: 'c_jiaohuachang_e', kind: 'crossover', stationId: 'jiaohuachang', side: 'east', crossoverType: 'scissors' },
    { id: 'ctr_heizhuanghu_e', kind: 'center-track', stationId: 'heizhuanghu', side: 'east', trackLayout: 'double-stub', length: 65, note: '黑庄户东侧双股存车线，近端剪刀渡线，远端各自回接邻侧正线并设车挡' },
    { id: 'c_wanshengdong_w', kind: 'crossover', stationId: 'wanshengdong', side: 'west', crossoverType: 'up-down' },
    { id: 'ctr_gaoloujin', kind: 'center-track', stationId: 'gaoloujin', side: 'east', placement: 'in-station', trackLayout: 'through', length: 58, note: '高楼金站内中央3道，两端接上下正线，向东另引出张家湾停车场联络线' },
    { id: 'c_huanqiudujiaqu_w', kind: 'crossover', stationId: 'huanqiudujiaqu', side: 'west', order: 0, crossoverType: 'down-up' },
    { id: 'sid_huanqiudujiaqu_line1', kind: 'siding', stationId: 'huanqiudujiaqu', side: 'west', order: 1, fromTrack: 'up', direction: 'out-up', facing: 'toward-station', sidingType: 'connecting', targetLineName: '1号线', length: 22 },
    { id: 'ctr_huanqiudujiaqu_e', kind: 'center-track', stationId: 'huanqiudujiaqu', side: 'east', order: 0, trackLayout: 'double-stub', length: 64, note: '环球度假区站后双股中央折返线，近端剪刀渡线，两股均有车挡' },
    { id: 'fac_tail_huanqiudujiaqu_e', kind: 'tail-track', stationId: 'huanqiudujiaqu', side: 'east', order: 1, trackCount: 2, length: 82, extendPastFacilities: false, hasBufferStop: true },
  ],
  depots: [
    {
      id: 'd_jiaohuachang',
      name: '焦化厂车辆段',
      status: '运营中',
      note: '双合站东咽喉两根出入段线，分别接站内中央3道与图上股正线；与正线立体交越不接轨',
      anchor: {
        type: 'station',
        stationId: 'shuanghe',
        side: 'east',
        leadType: 'double',
        ySide: 'up',
        customLeadTrackIds: ['ct_shuanghe_depot_up', 'ct_shuanghe_depot_center'],
      },
    },
    {
      id: 'd_zhangjiawan',
      name: '张家湾停车场',
      status: '运营中',
      note: '原图标张家湾车辆段；高楼金站东咽喉两根出入场线，分别接站内中央3道与图上股正线，另有回转立体交越',
      anchor: {
        type: 'station',
        stationId: 'gaoloujin',
        side: 'east',
        leadType: 'double',
        ySide: 'down',
        customLeadTrackIds: ['ct_gaoloujin_depot_up', 'ct_gaoloujin_depot_center'],
      },
    },
  ],
  customTracks: [
    // 远端回接独立于停车线车挡，保留尽头短段。
    ...(['daguanying', 'hufangqiao', 'guangqumenwai'] as const).map((stationId) => ({
      id: `ct_${stationId}_return_up`,
      points: [{ stationId, dx: 104, trackSlot: 0 }, { stationId, dx: 114, trackSlot: -1 }],
      status: '运营中',
      note: '中央存车线远端回接图上股',
    })),
    ...(['huagong', 'heizhuanghu'] as const).flatMap((stationId) =>
      ([-1, 1] as const).map((sign) => ({
        id: `ct_${stationId}_return_${sign === -1 ? 'up' : 'down'}`,
        points: [{ stationId, dx: 110, trackSlot: sign * 0.35 }, { stationId, dx: 116.5, trackSlot: sign }],
        status: '运营中',
        note: '双股存车线远端回接相邻正线',
      })),
    ),
    // 车场双线一根从站内3道引出，另一根在其回接道岔之外从图上股分岔。
    {
      id: 'ct_shuanghe_depot_up',
      points: [
        { stationId: 'shuanghe', dx: 62, trackSlot: -1 },
        { stationId: 'shuanghe', dx: 112, trackSlot: -6 },
      ],
      status: '运营中',
    },
    {
      id: 'ct_shuanghe_depot_center',
      points: [
        { stationId: 'shuanghe', dx: 35, trackSlot: 0 },
        { stationId: 'shuanghe', dx: 68, trackSlot: 0 },
        { stationId: 'shuanghe', dx: 128, trackSlot: -6 },
      ],
      hasBridgeGap: true,
      status: '运营中',
    },
    // 张家湾两股引线先偏向图上，随后回转跨越两股正线再进入停车场。
    {
      id: 'ct_gaoloujin_depot_up',
      points: [
        { stationId: 'gaoloujin', dx: 62, trackSlot: -1 },
        { stationId: 'gaoloujin', dx: 92, trackSlot: -4 },
        { stationId: 'gaoloujin', dx: 114, trackSlot: -4 },
        { stationId: 'gaoloujin', dx: 214, trackSlot: 6 },
      ],
      hasBridgeGap: true,
      status: '运营中',
    },
    {
      id: 'ct_gaoloujin_depot_center',
      points: [
        { stationId: 'gaoloujin', dx: 35, trackSlot: 0 },
        { stationId: 'gaoloujin', dx: 60, trackSlot: 0 },
        { stationId: 'gaoloujin', dx: 90, trackSlot: -3 },
        { stationId: 'gaoloujin', dx: 102, trackSlot: -3 },
        { stationId: 'gaoloujin', dx: 192, trackSlot: 6 },
      ],
      hasBridgeGap: true,
      status: '运营中',
    },
  ],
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
    "sourceUrl": "https://jtgl.beijing.gov.cn/jgj/jgxx/94246/95332/347962/index.html"
  },
  {
    "eventDate": "2019-12-28",
    "title": "7号线东延开通试运营",
    "description": "7号线东延至花庄段开通，双井站同步启用换乘。",
    "targetType": "line",
    "sourceUrl": "https://m.cnr.cn/news/20191229/t20191229_524917437.html"
  }
],
};
