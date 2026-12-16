import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// 北京地铁 3号线：东四十条—东坝北，10 座车站。
// 站序按官网 lineStations 接口；上行开往 dongbabei，下行开往 dongsishitiao。
// 右侧行车，面对画布左→右站序，上行正线位于图下股，upRail = 'bottom'。
const data: LineDataInput = {
  topology: "linear",
  directions: {
  "up": "dongbabei",
  "down": "dongsishitiao",
  "upRail": "bottom"
},
  stations: [
  {
    "id": "dongsishitiao",
    "name": "东四十条",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [
      "2号线"
    ],
    "note": "地下分离岛式站台；与2号线通道换乘，2号线预留站台改造为换乘平台"
  },
  {
    "id": "gongrentiyuchang",
    "name": "工人体育场",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "17号线"
    ],
    "note": "2024-12-15 开通；地下岛式站台；换乘 17号线"
  },
  {
    "id": "tuanjiehu",
    "name": "团结湖",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "10号线"
    ],
    "note": "2024-12-15 开通；地下岛式站台；换乘 10号线"
  },
  {
    "id": "chaoyanggongyuan",
    "name": "朝阳公园",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "14号线"
    ],
    "note": "2024-12-15 开通；地下岛式站台；换乘 14号线"
  },
  {
    "id": "shifoying",
    "name": "石佛营",
    "status": "运营中",
    "platformType": "side",
    "transferLines": [],
    "note": "地下分离岛式站台"
  },
  {
    "id": "chaoyangzhan",
    "name": "朝阳站",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "与国铁北京朝阳站、市郊铁路东北环线出站换乘"
  },
  {
    "id": "yaojiayuan",
    "name": "姚家园",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2024-12-15 开通；地下岛式站台"
  },
  {
    "id": "dongbanan",
    "name": "东坝南",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2024-12-15 开通；地下岛式站台"
  },
  {
    "id": "dongba",
    "name": "东坝",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2024-12-15 开通；地下岛式站台"
  },
  {
    "id": "dongbabei",
    "name": "东坝北",
    "status": "运营中",
    "platformType": "double-island-4",
    "transferLines": [
      "12号线"
    ],
    "note": "地下双岛四线站台，与12号线同台换乘；3号线一期东端终点"
  }
],
  segments: [
    ...buildDoubleSegments([
      [
  "dongsishitiao",
  "gongrentiyuchang",
  "运营中",
  100
],
      [
  "gongrentiyuchang",
  "tuanjiehu",
  "运营中",
  100
],
      [
  "tuanjiehu",
  "chaoyanggongyuan",
  "运营中",
  100
],
      [
  "chaoyanggongyuan",
  "shifoying",
  "运营中",
  100
],
      [
  "shifoying",
  "chaoyangzhan",
  "运营中",
  100
],
      [
  "chaoyangzhan",
  "yaojiayuan",
  "运营中",
  100
],
      [
  "yaojiayuan",
  "dongbanan",
  "运营中",
  100
],
      [
  "dongbanan",
  "dongba",
  "运营中",
  100
],
      [
  "dongba",
  "dongbabei",
  "运营中",
  100
],
    ]),
  ],
  facilities: [
  {
    "id": "fac_c_dongsishitiao_w",
    "kind": "crossover",
    "stationId": "dongsishitiao",
    "side": "west",
    "order": 0,
    "crossoverType": "scissors",
    "note": "东四十条站西交叉渡线，MTR2.8.0局部放大可核"
  },
  {
    "id": "fac_tail_dongsishitiao_w",
    "kind": "tail-track",
    "stationId": "dongsishitiao",
    "side": "west",
    "order": 1,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true,
    "note": "站后双股折返尾轨"
  },
  {
    "id": "fac_c_dongbaobei_w",
    "kind": "crossover",
    "stationId": "dongbabei",
    "side": "west",
    "order": 0,
    "crossoverType": "scissors",
    "note": "东坝北站西交叉渡线"
  },
  {
    "id": "fac_tail_dongbaobei_e",
    "kind": "tail-track",
    "stationId": "dongbabei",
    "side": "east",
    "order": 0,
    "trackCount": 2,
    "length": 68,
    "hasBufferStop": true,
    "note": "站后双股尾轨，预留延伸条件"
  }
],
  depots: [
  {
    "id": "d_dongba",
    "name": "东坝车辆段",
    "status": "运营中",
    "note": "3号线与12号线共享车辆基地；出入段线于东坝北站西侧接轨，MTR图面可核",
    "anchor": {
      "type": "station",
      "stationId": "dongbabei",
      "side": "west",
      "leadType": "double",
      "ySide": "up",
      "yDistance": 90
    }
  }
],
  customTracks: [],
};

export const beijingLine3: SeedLine = {
  cityCode: 'beijing',
  code: "line3",
  name: "3号线",
  lineColor: "#C8102E",
  logoUrl: null,
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(data),
  milestones: [
  {
    "eventDate": "2024-12-15",
    "title": "3号线一期开通试运营",
    "description": "东四十条至东坝北段10座车站开通试运营。",
    "targetType": "line",
    "sourceUrl": "https://peking.bjd.com.cn/content/s675d47cee4b06b0a56243b3e.html"
  }
],
};
