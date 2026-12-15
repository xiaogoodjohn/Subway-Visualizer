import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

const tianjinLine9Data: LineDataInput = {
  topology: 'linear',
  directions: { up: 'tianjinzhan', down: 'donghailu', upRail: 'top' },
  stations: [
    {
      id: 'tianjinzhan',
      name: '天津站',
      status: '运营中',
      platformType: 'island-2side-3',
      transferLines: ['2号线', '3号线'],
      note: '西端起点站；换乘 2号线、3号线；北侧与2号线同台换乘，南侧站台未启用；东侧设交叉渡线',
    },
    { id: 'dawangzhuang', name: '大王庄', status: '运营中', platformType: 'island' },
    {
      id: 'shiyijinglu',
      name: '十一经路',
      status: '运营中',
      platformType: 'island',
      note: '西侧（大王庄方向）设单股存车折返线兼渡线',
    },
    {
      id: 'zhigu',
      name: '直沽',
      status: '运营中',
      platformType: 'island',
      transferLines: ['5号线'],
      note: '换乘 5号线',
    },
    {
      id: 'dongxinglu',
      name: '东兴路',
      status: '运营中',
      platformType: 'island',
      note: '东侧为地下/高架过渡区段',
    },
    {
      id: 'zhongshanmen',
      name: '中山门',
      status: '运营中',
      platformType: 'side',
      note: '高架侧式站台；站前及站后各设单渡线',
    },
    { id: 'yihaoqiao', name: '一号桥', status: '运营中', platformType: 'side', note: '高架侧式站台' },
    { id: 'erhaoqiao', name: '二号桥', status: '运营中', platformType: 'side', note: '高架侧式站台' },
    { id: 'zhangguizhuang', name: '张贵庄', status: '运营中', platformType: 'side', note: '高架侧式站台' },
    {
      id: 'xinli',
      name: '新立',
      status: '运营中',
      platformType: 'island',
      note: '高架岛式站台；东侧设双股出入段线及渡线连接新立停车场',
    },
    { id: 'donglikaifaqu', name: '东丽开发区', status: '运营中', platformType: 'side', note: '高架侧式站台' },
    { id: 'xiaodongzhuang', name: '小东庄', status: '运营中', platformType: 'side', note: '高架侧式站台' },
    {
      id: 'junliangcheng',
      name: '军粮城',
      status: '运营中',
      platformType: 'side',
      note: '高架侧式站台；东侧区间下行正线引出专用线（通往军粮城站及钢管公司方向）',
    },
    {
      id: 'gangguangongsi',
      name: '钢管公司',
      status: '运营中',
      platformType: 'island',
      note: '高架岛式站台；西侧设中央单股存车折返线；东侧为高架/地面过渡区段',
    },
    {
      id: 'hujiayuan',
      name: '胡家园',
      status: '运营中',
      platformType: 'double-island-4',
      note: '高架双岛四线车站（部分小交路列车在此折返）；西侧经咽喉渡线接胡家园车辆段',
    },
    {
      id: 'tanggu',
      name: '塘沽',
      status: '运营中',
      platformType: 'side',
      transferLines: ['B1线'],
      note: '高架侧式站台；西侧设单渡线；换乘 B1线（在建）',
    },
    {
      id: 'taida',
      name: '泰达',
      status: '运营中',
      platformType: 'side',
      transferLines: ['Z4线'],
      note: '高架侧式站台；换乘 Z4线（在建）',
    },
    {
      id: 'shiminguangchang',
      name: '市民广场',
      status: '运营中',
      platformType: 'side',
      note: '高架侧式站台；西侧设单渡线',
    },
    { id: 'taihulu', name: '太湖路', status: '运营中', platformType: 'side', note: '高架侧式站台' },
    {
      id: 'huizhanzhongxin',
      name: '会展中心',
      status: '运营中',
      platformType: 'side',
      note: '高架侧式站台；东侧为高架/地面过渡区段',
    },
    {
      id: 'donghailu',
      name: '东海路',
      status: '运营中',
      platformType: 'side',
      note: '东端终点站（地面侧式站台）；站后设交叉渡线及双线尽头折返尾轨',
    },
  ],
  segments: buildDoubleSegments([
    ['tianjinzhan', 'dawangzhuang', '运营中', 100],
    ['dawangzhuang', 'shiyijinglu', '运营中', 100],
    ['shiyijinglu', 'zhigu', '运营中', 100],
    ['zhigu', 'dongxinglu', '运营中', 100],
    ['dongxinglu', 'zhongshanmen', '运营中', 100],
    ['zhongshanmen', 'yihaoqiao', '运营中', 100],
    ['yihaoqiao', 'erhaoqiao', '运营中', 100],
    ['erhaoqiao', 'zhangguizhuang', '运营中', 100],
    ['zhangguizhuang', 'xinli', '运营中', 100],
    ['xinli', 'donglikaifaqu', '运营中', 100],
    ['donglikaifaqu', 'xiaodongzhuang', '运营中', 100],
    ['xiaodongzhuang', 'junliangcheng', '运营中', 100],
    ['junliangcheng', 'gangguangongsi', '运营中', 100],
    ['gangguangongsi', 'hujiayuan', '运营中', 100],
    ['hujiayuan', 'tanggu', '运营中', 100],
    ['tanggu', 'taida', '运营中', 100],
    ['taida', 'shiminguangchang', '运营中', 100],
    ['shiminguangchang', 'taihulu', '运营中', 100],
    ['taihulu', 'huizhanzhongxin', '运营中', 100],
    ['huizhanzhongxin', 'donghailu', '运营中', 100],
  ]),
  facilities: [
    // 天津站东侧：交叉渡线 (double X)
    { id: 'c_tianjinzhan_l9', kind: 'crossover', stationId: 'tianjinzhan', side: 'east', order: 0, crossoverType: 'double', status: '运营中' },

    // 十一经路西侧：单股存车折返线
    { id: 'ct_shiyijinglu', kind: 'center-track', stationId: 'shiyijinglu', side: 'west', order: 0, trackLayout: 'single-stub', length: 62, status: '运营中', note: '十一经路西侧单股存车线（西端另设渡线接下行正线及挡车器）' },

    // 中山门：西侧单渡线 (up-down \) + 东侧单渡线 (down-up /)
    { id: 'c_zhongshanmen_west', kind: 'crossover', stationId: 'zhongshanmen', side: 'west', order: 0, crossoverType: 'up-down', status: '运营中' },
    { id: 'c_zhongshanmen_east', kind: 'crossover', stationId: 'zhongshanmen', side: 'east', order: 0, crossoverType: 'down-up', status: '运营中' },

    // 新立东侧：双股出入段线引出新立停车场
    { id: 'ct_xinli', kind: 'center-track', stationId: 'xinli', side: 'east', order: 0, trackLayout: 'double-stub', length: 76, hasScissors: true, status: '运营中', note: '新立东侧双股出入段线（兼接正线渡线）连接新立停车场' },

    // 军粮城东侧：国铁/专用线联络线
    { id: 'sid_junliangcheng_freight', kind: 'siding', stationId: 'junliangcheng', side: 'east', order: 0, fromTrack: 'down', direction: 'out-down', facing: 'toward-station', sidingType: 'connecting', length: 54, label: '专用线（军粮城站/钢管公司方向）', targetLineName: '专用线', status: '运营中', note: '军粮城与钢管公司区间下行侧专用线联络道岔' },

    // 钢管公司西侧：中央单股存车折返线
    { id: 'ct_gangguangongsi_west', kind: 'center-track', stationId: 'gangguangongsi', side: 'west', order: 0, trackLayout: 'single-stub', length: 56, status: '运营中', note: '钢管公司西侧中央单股存车线（西端另接下行正线）' },

    // 胡家园西侧：交叉渡线设在出入段线的咽喉内。
    { id: 'ct_hujiayuan_west', kind: 'center-track', stationId: 'hujiayuan', side: 'west', order: 0, trackLayout: 'double-stub', length: 80, hasScissors: true, status: '运营中', note: '胡家园站西侧双股出入段线及咽喉渡线' },

    // 塘沽西侧：单渡线 (up-down \)
    { id: 'c_tanggu', kind: 'crossover', stationId: 'tanggu', side: 'west', order: 0, crossoverType: 'up-down', status: '运营中' },

    // 市民广场西侧：单渡线 (down-up /)
    { id: 'c_shiminguangchang', kind: 'crossover', stationId: 'shiminguangchang', side: 'west', order: 0, crossoverType: 'down-up', status: '运营中' },

    // 东海路东侧：交叉渡线 (double X) + 双线尽头尾轨
    { id: 'c_donghailu', kind: 'crossover', stationId: 'donghailu', side: 'east', order: 0, crossoverType: 'double', status: '运营中' },
    { id: 'tail_donghailu', kind: 'tail-track', stationId: 'donghailu', side: 'east', order: 1, length: 72, trackCount: 2, hasBufferStop: true, status: '运营中', note: '东海路站后双线尽头折返尾轨' },
  ],
  depots: [
    {
      id: 'd_xinli',
      name: '新立停车场',
      status: '运营中',
      note: '由新立站东侧双线引出',
      anchor: {
        type: 'facility-end',
        facilityId: 'ct_xinli',
        ySide: 'down',
        nonConnectingCrossing: true,
        bendLength: 32,
        yDistance: 76,
      },
    },
    {
      id: 'd_hujiayuan',
      name: '胡家园车辆段',
      status: '运营中',
      note: '由胡家园站西侧双股出入段线引出，含试车线与联合检修库',
      anchor: {
        type: 'facility-end',
        facilityId: 'ct_hujiayuan_west',
        ySide: 'down',
        nonConnectingCrossing: true,
        bendLength: 32,
        yDistance: 80,
      },
    },
  ],
  customTracks: [],
};

export const tianjinLine9: SeedLine = {
  cityCode: 'tianjin',
  code: 'line9',
  name: '9号线',
  lineColor: '#3366CC',
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(tianjinLine9Data),
  milestones: [
    {
      eventDate: '2016-12-31',
      title: '全线恢复运营',
      targetType: 'line',
      sourceUrl: 'http://news.cctv.com/2016/06/25/ARTI7y0NRrc2RMljYlira0b9160625.shtml',
    },
    {
      eventDate: '2012-10-15',
      title: '延伸至天津站',
      targetType: 'station',
      targetId: 'tianjinzhan',
      sourceUrl: 'https://tj.sina.cn/news/2020-04-07/detail-iimxyqwa5445698.d.html',
    },
    {
      eventDate: '2011-05-01',
      title: '中山门至十一经路段开通',
      targetType: 'line',
      sourceUrl: 'https://tj.sina.cn/news/2020-04-07/detail-iimxyqwa5445698.d.html',
    },
    {
      eventDate: '2004-03-28',
      title: '津滨轻轨首段试运营',
      targetType: 'line',
      sourceUrl: 'https://www.sohu.com/a/386418444_355397',
    },
  ],
};
