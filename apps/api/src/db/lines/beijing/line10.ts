import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

function points(stationId: string, slots: ReadonlyArray<readonly [number, number]>) {
  return slots.map(([dx, trackSlot]) => ({ stationId, dx, trackSlot }));
}

// 近端接两股正线，远端只有指定一股道岔，存车股本身仍保留车挡。
function pocketReturn(stationId: string, direction: 1 | -1, farRail: 1 | -1, behindCrossover = false) {
  const end = (behindCrossover ? 142 : 114) * direction;
  return {
    id: `return_${stationId}`,
    status: '运营中',
    note: '中央折返存车股远端回接正线，存车股端部保留车挡',
    points: points(stationId, [[end - 15 * direction, 0], [end - 5 * direction, farRail]]),
  };
}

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
    "note": "地下双岛四线；与西郊线出站换乘；西咽喉正线交叉渡线；东咽喉两条站台外股分别回接正线并引出万柳车辆段"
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
    "platformType": "side",
    "transferLines": [],
    "note": "地下一岛一侧三线；一岛一侧暂用两块站台图符，图下外股为3号股道，西端接8号线联络线"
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
    "platformType": "double-island-3",
    "transferLines": [
      "5号线",
      "亦庄线"
    ],
    "note": "地下双岛三线（中间为3号股道）；与5号线、亦庄线换乘；宋家庄停车场引线位于成寿寺方向"
  },
  {
    "id": "shiliuzhuang",
    "name": "石榴庄",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [],
    "note": "2012-12-30 开通；地下岛式站台"
  },
  {
    "id": "dahongmen",
    "name": "大红门",
    "status": "运营中",
    "platformType": "island",
    "transferLines": [
      "8号线"
    ],
    "note": "2012-12-30 开通；地下岛式站台；2025-11-08 起换乘 8号线"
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
    "note": "2012-12-30 开通；地下岛式站台；换乘 4号线"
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
    "note": "2012-12-30 开通；地下岛式站台；换乘 房山线"
  },
  {
    "id": "fengtaizhan",
    "name": "丰台站",
    "status": "运营中",
    "platformType": "island",
    "transferLines": ["16号线"],
    "note": "2013-05-05 开通；地下岛式站台；换乘 16号线"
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
  facilities: [
    { id: 'c_bagou_w', kind: 'crossover', stationId: 'bagou', side: 'west', crossoverType: 'scissors', note: '巴沟向火器营侧，正线间交叉渡线' },
    { id: 'pl_bagou', kind: 'passing-loop', stationId: 'bagou', side: 'east', sides: 'both', length: 72, note: '巴沟两条站台外股，两端各自回接同侧正线' },
    { id: 'c_haidianhuangzhuang_w', kind: 'crossover', stationId: 'haidianhuangzhuang', side: 'west', crossoverType: 'up-down', note: '海淀黄庄向苏州街侧单渡线' },
    { id: 's_haidianhuangzhuang_4', kind: 'siding', stationId: 'haidianhuangzhuang', side: 'west', fromTrack: 'down', direction: 'out-down', facing: 'toward-station', sidingType: 'connecting', targetLineName: '4号线', note: '海淀黄庄10号线下行正线接入4号线' },
    { id: 'c_mudanyuan_e', kind: 'crossover', stationId: 'mudanyuan', side: 'east', crossoverType: 'up-down', note: '牡丹园向健德门侧单渡线，与中央存车线同咽喉' },
    { id: 'p_mudanyuan_e', kind: 'center-track', stationId: 'mudanyuan', side: 'east', order: 1, trackLayout: 'single-stub', length: 60, note: '牡丹园向健德门侧中央单股存车线' },
    { id: 'c_anzhenmen_w', kind: 'crossover', stationId: 'anzhenmen', side: 'west', crossoverType: 'up-down', note: '安贞门向北土城侧单渡线' },
    { id: 's_anzhenmen_8', kind: 'siding', stationId: 'anzhenmen', side: 'west', order: 1, fromTrack: 'up', direction: 'out-up', sidingType: 'connecting', targetLineName: '8号线', note: '安贞门西咽喉上行股通往8号线北土城站北；第二股经站台外股另行引出' },
    { id: 'c_huixinxijienankou_e', kind: 'crossover', stationId: 'huixinxijienankou', side: 'east', order: 1, crossoverType: 'down-up', note: '惠新西街南口向芍药居侧单渡线' },
    { id: 's_huixinxijienankou_5', kind: 'siding', stationId: 'huixinxijienankou', side: 'east', fromTrack: 'down', direction: 'out-down', facing: 'toward-station', sidingType: 'connecting', targetLineName: '5号线', note: '惠新西街南口5/10号线联络线，自10号线下行股接出' },
    { id: 'p_taiyanggong_e', kind: 'center-track', stationId: 'taiyanggong', side: 'east', trackLayout: 'single-stub', length: 60, note: '太阳宫向三元桥侧中央单股存车线' },
    { id: 'p_nongyezhanlanguan_e', kind: 'center-track', stationId: 'nongyezhanlanguan', side: 'east', trackLayout: 'single-stub', length: 60, note: '农业展览馆向团结湖侧中央单股存车线' },
    { id: 'c_jingsong_e', kind: 'crossover', stationId: 'jingsong', side: 'east', crossoverType: 'up-down', note: '劲松向潘家园侧单渡线，与一期终点折返存车股同咽喉' },
    { id: 'p_jingsong_e', kind: 'center-track', stationId: 'jingsong', side: 'east', order: 1, trackLayout: 'single-stub', length: 60, note: '劲松向潘家园侧中央单股折返存车线' },
    { id: 'c_dahongmen_e', kind: 'crossover', stationId: 'dahongmen', side: 'east', crossoverType: 'up-down', note: '大红门向角门东侧单渡线' },
    { id: 's_dahongmen_8', kind: 'siding', stationId: 'dahongmen', side: 'east', order: 1, fromTrack: 'down', direction: 'out-down', facing: 'toward-station', sidingType: 'connecting', targetLineName: '8号线', note: '大红门10号线下行正线接8号线北侧' },
    { id: 'p_shoujingmao_e', kind: 'center-track', stationId: 'shoujingmao', side: 'east', trackLayout: 'single-stub', length: 60, note: '首经贸向丰台站侧中央单股折返存车线' },
    { id: 's_xiju_14', kind: 'siding', stationId: 'xiju', side: 'west', fromTrack: 'down', direction: 'out-down', facing: 'toward-station', sidingType: 'connecting', targetLineName: '14号线', note: '西局向泥洼侧的10/14号线联络线' },
    { id: 'c_xiju_w', kind: 'crossover', stationId: 'xiju', side: 'west', order: 1, crossoverType: 'up-down', note: '西局向泥洼侧单渡线，位于14号线联络岔外方' },
    { id: 's_liuliqiao_9', kind: 'siding', stationId: 'liuliqiao', side: 'west', fromTrack: 'down', direction: 'out-down', facing: 'toward-station', sidingType: 'connecting', targetLineName: '9号线', note: '六里桥向西局侧的9/10号线联络线' },
    { id: 'p_lianhuaqiao_e', kind: 'center-track', stationId: 'lianhuaqiao', side: 'east', trackLayout: 'single-stub', length: 60, note: '莲花桥向公主坟侧中央单股存车线' },
    { id: 's_chedaogou_abandoned', kind: 'siding', stationId: 'chedaogou', side: 'west', fromTrack: 'up', direction: 'out-up', length: 22, sidingType: 'abandoned', status: '废弃', note: '车道沟向慈寿寺侧的预留联络岔，原图标注规划变更已废弃；不与其他线路相接' },
    { id: 'c_huoqiying_w', kind: 'crossover', stationId: 'huoqiying', side: 'west', crossoverType: 'up-down', note: '火器营向长春桥侧单渡线，不在环线断开展开区间内' },
  ],
  depots: [
  {
    "id": "d_wanliu",
    "name": "万柳车辆段",
    "status": "运营中",
    "note": "巴沟东咽喉两条站台外股分别接入；图下外股引线立体跨越两股正线，不相接",
    "anchor": {
      "type": "station",
      "stationId": "bagou",
      "side": "east",
      "leadType": "double",
      "ySide": "up",
      "customLeadTrackIds": ["wanliu_upper", "wanliu_lower"]
    }
  },
  {
    "id": "d_songjiazhuang10",
    "name": "宋家庄停车场",
    "status": "运营中",
    "note": "两股引线分别接宋家庄向成寿寺侧的3号股道咽喉和成寿寺向宋家庄侧的折返股；同址的5号线、亦庄线引线另计",
    "anchor": {
      "type": "station",
      "stationId": "songjiazhuang",
      "side": "west",
      "leadType": "double",
      "ySide": "up",
      "customLeadTrackIds": ["songjiazhuang_lead", "chengshousi_lead"]
    }
  },
  {
    "id": "d_wulu10",
    "name": "五路停车场",
    "status": "运营中",
    "note": "车道沟向慈寿寺侧，两条中央出入场线近端、远端均有交叉渡线及正线岔；外方立体跨上行线、入五路停车场（运营方招标公告称五路居停车场）",
    "anchor": {
      "type": "station",
      "stationId": "chedaogou",
      "side": "west",
      "leadType": "double",
      "ySide": "up",
      "customLeadTrackIds": ["wulu_upper", "wulu_lower"]
    }
  }
],
  customTracks: [
    // 巴沟外股平直段各在 ±2.6 槽，东咽喉分岔后与回接正线的支路并存。
    { id: 'wanliu_upper', status: '运营中', points: points('bagou', [[36, -2.6], [91, -2.6], [121, -5.6], [121, -7.5]]) },
    { id: 'wanliu_lower', status: '运营中', hasBridgeGap: true, points: points('bagou', [[36, 2.6], [53, 2.6], [137, -5.8], [137, -7.5]]) },
    // 安贞门外股直接接到8号线联络线，不在车站西端并回正线。
    { id: 'anzhenmen_track3', status: '运营中', note: '安贞门下行侧站台外股（3号股道），西端接入8号线联络线', points: points('anzhenmen', [[45, 1], [29, 2.6], [-39, 2.6]]) },
    { id: 'anzhenmen_lower_link', status: '运营中', note: '安贞门3号股道往8号线联络线，立体跨越10号线两股正线', points: points('anzhenmen', [[-39, 2.6], [-50, 1.5]]) },
    { id: 'anzhenmen_lower_link_between', status: '运营中', note: '安贞门3号股道往8号线联络线（两股正线之间）', points: points('anzhenmen', [[-60, 0.5], [-70, -0.5]]) },
    { id: 'anzhenmen_lower_link_end', status: '运营中', note: '安贞门3号股道往8号线联络线（外侧引出）', points: points('anzhenmen', [[-80, -1.5], [-87, -2.2], [-113, -2.2]]) },
    pocketReturn('mudanyuan', 1, 1, true),
    { id: 'mudanyuan_abandoned', status: '废弃', style: 'abandoned', bufferStopAt: 'end', note: '牡丹园向健德门侧预留联络岔，原图标注规划变更已废弃；不与其他线路相接', points: points('mudanyuan', [[104, 1], [116, 2.2], [124, 2.2]]) },
    pocketReturn('taiyanggong', 1, -1),
    pocketReturn('nongyezhanlanguan', 1, -1),
    pocketReturn('jingsong', 1, 1, true),
    pocketReturn('shoujingmao', 1, -1),
    pocketReturn('lianhuaqiao', 1, -1),
    // 宋家庄3号股道两端均有道岔；成寿寺方向的双入场线从不同咽喉引出。
    { id: 'songjiazhuang_track3', status: '运营中', note: '宋家庄双岛之间的3号股道', points: points('songjiazhuang', [[-28, 0], [28, 0]]) },
    { id: 'songjiazhuang_shiliuzhuang_upper', status: '运营中', note: '宋家庄3号股道向石榴庄侧接图上正线', points: points('songjiazhuang', [[28, 0], [48, -1]]) },
    { id: 'songjiazhuang_shiliuzhuang_lower', status: '运营中', note: '宋家庄3号股道向石榴庄侧接图下正线', points: points('songjiazhuang', [[28, 0], [48, 1]]) },
    { id: 'songjiazhuang_shiliuzhuang_buffer', status: '运营中', bufferStopAt: 'end', note: '宋家庄向石榴庄侧3号股道咽喉安全线及车挡', points: points('songjiazhuang', [[34, 0.3], [40, 0.5], [53, 0.5]]) },
    { id: 'songjiazhuang_chengshousi_lower', status: '运营中', note: '宋家庄3号股道向成寿寺侧接图下正线', points: points('songjiazhuang', [[-28, 0], [-48, 1]]) },
    { id: 'songjiazhuang_chengshousi_upper', status: '运营中', note: '宋家庄3号股道向成寿寺侧接图上正线，与出入场支路交叉', points: points('songjiazhuang', [[-28, 0], [-48, -1]]) },
    { id: 'songjiazhuang_track3_to_depot', status: '运营中', note: '宋家庄3号股道向成寿寺侧并入出入场线', points: points('songjiazhuang', [[-28, 0], [-48, 0]]) },
    { id: 'songjiazhuang_lead', status: '运营中', hasBridgeGap: true, points: points('songjiazhuang', [[-28, -1], [-48, 0], [-76, 0], [-101, -2.5], [-101, -6.8]]) },
    { id: 'chengshousi_throat_upper', status: '运营中', note: '成寿寺向宋家庄侧中央折返股接图上正线', points: points('chengshousi', [[41, -1], [58, 0]]) },
    { id: 'chengshousi_throat_lower', status: '运营中', note: '成寿寺向宋家庄侧中央折返股接图下正线', points: points('chengshousi', [[30, 1], [58, 0]]) },
    { id: 'chengshousi_throat_buffer', status: '运营中', bufferStopAt: 'end', note: '成寿寺中央折返股近站侧端部车挡', points: points('chengshousi', [[58, 0], [29, 0]]) },
    { id: 'chengshousi_lead', status: '运营中', hasBridgeGap: true, points: [...points('chengshousi', [[58, 0]]), ...points('songjiazhuang', [[-148, 0], [-116, -3.2], [-116, -6.8]])] },
    // 车道沟：两股入场线在正线间并行，两组剪刀均接在出入场线自身。
    { id: 'wulu_upper', status: '运营中', hasBridgeGap: true, points: points('chedaogou', [[-144, -0.35], [-174, -3.35], [-174, -7]]) },
    { id: 'wulu_lower', status: '运营中', hasBridgeGap: true, points: points('chedaogou', [[-144, 0.35], [-190, -4.25], [-190, -7]]) },
    { id: 'chedaogou_middle_upper', status: '运营中', bufferStopAt: 'start', note: '车道沟向慈寿寺侧上侧中央出入场线及近站端车挡', points: points('chedaogou', [[-32, -0.35], [-144, -0.35]]) },
    { id: 'chedaogou_middle_lower', status: '运营中', note: '车道沟向慈寿寺侧下侧中央出入场线', points: points('chedaogou', [[-56, 1], [-64, 0.35], [-144, 0.35]]) },
    { id: 'chedaogou_middle_near_up', status: '运营中', note: '车道沟近端上侧出入场线接正线', points: points('chedaogou', [[-31, -1], [-42, -0.35]]) },
    { id: 'chedaogou_middle_near_x1', status: '运营中', note: '车道沟中央出入场线近站交叉渡线', points: points('chedaogou', [[-64, -0.35], [-76, 0.35]]) },
    { id: 'chedaogou_middle_near_x2', status: '运营中', note: '车道沟中央出入场线近站交叉渡线', points: points('chedaogou', [[-64, 0.35], [-76, -0.35]]) },
    { id: 'chedaogou_middle_far_x1', status: '运营中', note: '车道沟中央出入场线外方交叉渡线', points: points('chedaogou', [[-106, -0.35], [-118, 0.35]]) },
    { id: 'chedaogou_middle_far_x2', status: '运营中', note: '车道沟中央出入场线外方交叉渡线', points: points('chedaogou', [[-106, 0.35], [-118, -0.35]]) },
    { id: 'chedaogou_middle_far_up', status: '运营中', note: '车道沟外方上侧出入场线回接正线', points: points('chedaogou', [[-126, -0.35], [-136, -1]]) },
    { id: 'chedaogou_middle_far_down', status: '运营中', note: '车道沟外方下侧出入场线回接正线', points: points('chedaogou', [[-126, 0.35], [-136, 1]]) },
  ],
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
    "eventDate": "2008-07-19",
    "title": "10号线一期试运营",
    "description": "巴沟站至劲松站开通试运营。",
    "targetType": "line",
    "sourceUrl": "https://zh.wikipedia.org/wiki/北京地铁10号线"
  },
  {
    "eventDate": "2012-12-30",
    "title": "10号线二期首段试运营",
    "description": "劲松至首经贸及西局至巴沟开通，角门东站暂缓，线路按C形运营。",
    "targetType": "line",
    "sourceUrl": "https://zh.wikipedia.org/wiki/北京地铁10号线"
  },
  {
    "eventDate": "2013-05-05",
    "title": "10号线二期成环运营",
    "description": "二期剩余段开通，丰台站、泥洼站、角门东站同时启用，线路成环运营。",
    "targetType": "line",
    "sourceUrl": "https://zh.wikipedia.org/wiki/北京地铁10号线"
  }
],
};
