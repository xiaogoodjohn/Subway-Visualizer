import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

const tianjinLine8Data: LineDataInput = {
  topology: 'linear',
  directions: { up: 'xianshuiguxi', down: 'zhongbei', upRail: 'bottom' },
  stations: [
    { id: 'zhongbei', name: '中北', status: '运营中', note: '西端起点站（8号线西延工程），2026年11月28日开通' },
    { id: 'fujianglu', name: '福姜路', status: '运营中' },
    { id: 'nanniwanlu', name: '南泥湾路', status: '运营中' },
    { id: 'leshandao', name: '乐山道', status: '运营中' },
    { id: 'lvshuigongyuan', name: '绿水公园', status: '运营中', note: '原8号线一期工程西端起点，西侧设双股折返存车线' },
    { id: 'lanpinglu', name: '兰坪路', status: '运营中' },
    { id: 'anshanxidao', name: '鞍山西道', status: '运营中', transferLines: ['6号线'], note: '换乘 6号线' },
    { id: 'nanfenglu', name: '南丰路', status: '运营中', note: 'G出入口于2026年12月12日开通，地下直连天津中医一附院南开院区门诊楼' },
    { id: 'tiandaliulitai', name: '天津大学六里台', status: '运营中', transferLines: ['7号线'], note: '换乘 7号线（初期暂行站外换乘，换乘通道列入2027年建成目标）；西侧设预留7号线联络线' },
    { id: 'xikanglu', name: '西康路', status: '运营中', transferLines: ['3号线'], note: '换乘 3号线' },
    { id: 'chengdoudao', name: '成都道', status: '运营中' },
    { id: 'machangdao', name: '马场道', status: '运营中' },
    { id: 'renmingongyuan', name: '人民公园', status: '运营中' },
    { id: 'xiawafang', name: '下瓦房', status: '运营中', transferLines: ['1号线', '5号线'], note: '换乘 1号线、5号线' },
    { id: 'xiangjiangdao', name: '湘江道', status: '运营中' },
    { id: 'tucheng', name: '土城', status: '运营中', transferLines: ['1号线'], note: '换乘 1号线' },
    { id: 'lishuidao', name: '澧水道', status: '运营中', transferLines: ['11号线'], note: '换乘 11号线' },
    { id: 'meijiangdaodong', name: '梅江道东', status: '运营中' },
    { id: 'nanzhuqiao', name: '南珠桥', status: '运营中', transferLines: ['10号线'], note: '换乘 10号线' },
    { id: 'yishanlu', name: '沂山路', status: '运营中' },
    { id: 'changtaihedong', name: '长泰河东', status: '运营中', note: '西侧预留远期12号线联络线' },
    { id: 'lushuidao', name: '渌水道', status: '运营中', transferLines: ['6号线'], note: '换乘 6号线；一期与南段（原6号线二期）贯通运营节点，西侧设单渡线' },
    { id: 'shuanggang', name: '双港', status: '运营中', note: '原6号线二期（8号线南段），2021年12月28日开通' },
    { id: 'jinghedao', name: '景荷道', status: '运营中' },
    { id: 'jinglidao', name: '景荔道', status: '运营中' },
    { id: 'tianjindaxuebeiyangyuan', name: '天津大学北洋园校区', status: '运营中' },
    { id: 'haihejiaoyuyuanqu', name: '海河教育园区', status: '运营中', note: '东侧接轨海教园车辆段' },
    { id: 'nankaidaxuejinnan', name: '南开大学津南校区', status: '运营中' },
    { id: 'hehuinanlu', name: '和慧南路', status: '运营中' },
    { id: 'xianshuiguxi', name: '咸水沽西', status: '运营中', note: '东端终点站，站前设折返交叉渡线' },
  ],
  segments: buildDoubleSegments([
    ['zhongbei', 'fujianglu', '运营中', 100],
    ['fujianglu', 'nanniwanlu', '运营中', 100],
    ['nanniwanlu', 'leshandao', '运营中', 100],
    ['leshandao', 'lvshuigongyuan', '运营中', 100],
    ['lvshuigongyuan', 'lanpinglu', '运营中', 100],
    ['lanpinglu', 'anshanxidao', '运营中', 100],
    ['anshanxidao', 'nanfenglu', '运营中', 100],
    ['nanfenglu', 'tiandaliulitai', '运营中', 100],
    ['tiandaliulitai', 'xikanglu', '运营中', 100],
    ['xikanglu', 'chengdoudao', '运营中', 100],
    ['chengdoudao', 'machangdao', '运营中', 100],
    ['machangdao', 'renmingongyuan', '运营中', 100],
    ['renmingongyuan', 'xiawafang', '运营中', 100],
    ['xiawafang', 'xiangjiangdao', '运营中', 100],
    ['xiangjiangdao', 'tucheng', '运营中', 100],
    ['tucheng', 'lishuidao', '运营中', 100],
    ['lishuidao', 'meijiangdaodong', '运营中', 100],
    ['meijiangdaodong', 'nanzhuqiao', '运营中', 100],
    ['nanzhuqiao', 'yishanlu', '运营中', 100],
    ['yishanlu', 'changtaihedong', '运营中', 100],
    ['changtaihedong', 'lushuidao', '运营中', 100],
    ['lushuidao', 'shuanggang', '运营中', 100],
    ['shuanggang', 'jinghedao', '运营中', 100],
    ['jinghedao', 'jinglidao', '运营中', 100],
    ['jinglidao', 'tianjindaxuebeiyangyuan', '运营中', 100],
    ['tianjindaxuebeiyangyuan', 'haihejiaoyuyuanqu', '运营中', 100],
    ['haihejiaoyuyuanqu', 'nankaidaxuejinnan', '运营中', 100],
    ['nankaidaxuejinnan', 'hehuinanlu', '运营中', 100],
    ['hehuinanlu', 'xianshuiguxi', '运营中', 100],
  ]),
  facilities: [
    // 中北站：西端尾轨 + 东侧折返交叉渡线
    { id: 'tail_zhongbei_west', kind: 'tail-track', stationId: 'zhongbei', side: 'west', order: 0, length: 24, trackCount: 2, hasBufferStop: true, status: '运营中', note: '中北西端尽头尾轨' },
    { id: 'c_zhongbei', kind: 'crossover', stationId: 'zhongbei', side: 'east', order: 0, crossoverType: 'double', status: '运营中', note: '中北东侧交叉渡线' },

    // 绿水公园西侧：双股存车折返线（含剪刀渡）
    { id: 'ct_lvshuigongyuan', kind: 'center-track', stationId: 'lvshuigongyuan', side: 'west', order: 0, trackLayout: 'double-stub', hasScissors: true, length: 76, status: '运营中', note: '绿水公园站前双股存车折返线' },

    // 天津大学六里台西侧：单渡线 + 预留7号线联络线
    { id: 'c_tiandaliulitai_w', kind: 'crossover', stationId: 'tiandaliulitai', side: 'west', order: 0, crossoverType: 'down-up', status: '运营中' },
    { id: 'sid_liulitai_7_conn', kind: 'siding', stationId: 'tiandaliulitai', side: 'west', order: 1, fromTrack: 'down', direction: 'out-down', facing: 'toward-station', sidingType: 'connecting', length: 36, label: '预留7号线联络线', targetLineName: '7号线', status: '规划中' },

    // 西康路至成都道区间：单渡线靠近成都道
    { id: 'c_xikanglu', kind: 'crossover', stationId: 'chengdoudao', side: 'west', order: 0, crossoverType: 'up-down', status: '运营中' },

    // 湘江道东侧：双股折返存车线（含剪刀渡）
    { id: 'ct_xiangjiangdao', kind: 'center-track', stationId: 'xiangjiangdao', side: 'east', order: 0, trackLayout: 'double-stub', hasScissors: true, length: 72, status: '运营中', note: '湘江道双股折返存车线' },

    // 梅江道东东侧：单渡线
    { id: 'c_meijiangdaodong', kind: 'crossover', stationId: 'meijiangdaodong', side: 'east', order: 0, crossoverType: 'up-down', status: '运营中' },

    // 沂山路东侧：双股存车折返线（含剪刀渡）
    { id: 'ct_yishanlu', kind: 'center-track', stationId: 'yishanlu', side: 'east', order: 0, trackLayout: 'double-stub', hasScissors: true, length: 74, status: '运营中', note: '沂山路双股折返存车线' },

    // 长泰河东西侧：单渡线 + 预留12号线联络线
    { id: 'c_changtaihedong_w', kind: 'crossover', stationId: 'changtaihedong', side: 'west', order: 0, crossoverType: 'down-up', status: '运营中' },
    { id: 'sid_changtai_12_conn', kind: 'siding', stationId: 'changtaihedong', side: 'west', order: 1, fromTrack: 'down', direction: 'out-down', facing: 'toward-station', sidingType: 'connecting', length: 36, label: '预留12号线联络线', targetLineName: '12号线(规划)', status: '规划中' },

    // 渌水道西侧：单渡线
    { id: 'c_lushuidao_w', kind: 'crossover', stationId: 'lushuidao', side: 'west', order: 0, crossoverType: 'down-up', status: '运营中' },

    // 景荷道东侧：双股存车折返线（含剪刀渡）
    { id: 'ct_jinghedao', kind: 'center-track', stationId: 'jinghedao', side: 'east', order: 0, trackLayout: 'double-stub-return', hasScissors: true, length: 74, status: '运营中', note: '景荷道至景荔道区间中央双股停车线，两端接正线' },

    // 海河教育园区东侧：双线由正线之间引出，向图面下侧进入车辆段
    { id: 'ct_haihejiaoyu_depot', kind: 'center-track', stationId: 'haihejiaoyuyuanqu', side: 'east', order: 0, trackLayout: 'double-stub', hasScissors: true, length: 74, status: '运营中', note: '海教园车辆段中央出入段线' },

    // 咸水沽西站：站前折返交叉渡线 + 东端尽头尾轨
    { id: 'c_xianshuiguxi', kind: 'crossover', stationId: 'xianshuiguxi', side: 'west', order: 0, crossoverType: 'double', status: '运营中', note: '咸水沽西站前折返交叉渡线' },
    { id: 'tail_xianshuiguxi_east', kind: 'tail-track', stationId: 'xianshuiguxi', side: 'east', order: 0, length: 24, trackCount: 2, hasBufferStop: true, status: '运营中', note: '咸水沽西东端尽头尾轨' },
  ],
  depots: [
    {
      id: 'd_haijiaoyuan',
      name: '海教园车辆段',
      status: '运营中',
      note: '位于津南区海河教育园区，双股出入段线接轨海河教育园区站东侧',
      anchor: {
        type: 'facility-end',
        facilityId: 'ct_haihejiaoyu_depot',
        ySide: 'down',
        nonConnectingCrossing: true,
        yDistance: 84,
      },
    },
  ],
  customTracks: [],
};

export const tianjinLine8: SeedLine = {
  cityCode: 'tianjin',
  code: 'line8',
  name: '8号线',
  lineColor: '#663399',
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(tianjinLine8Data),
  milestones: [
    {
      eventDate: '2026-12-12',
      title: '南丰路站G出入口开通，地下直连天津中医一附院南开院区',
      targetType: 'station',
      targetId: 'nanfenglu',
      sourceUrl: 'https://jinwanbaoepaper.enorth.com.cn/jwb/html/2026-12/13/content_87655_4103459.htm',
    },
    {
      eventDate: '2026-11-28',
      title: '一期及延伸线中北至渌水道开通，与原6号线二期贯通至咸水沽西',
      targetType: 'station',
      targetId: 'zhongbei',
      sourceUrl: 'http://tj.people.com.cn/n2/2026/1128/c375366-41763890.html',
    },
    {
      eventDate: '2025-06-11',
      title: '一期及延伸线全线盾构隧道双线贯通',
      targetType: 'line',
      sourceUrl: 'https://www.news.cn/local/20250611/6f3bec08a5004e92abf77f564c813da0/c.html',
    },
    {
      eventDate: '2021-12-28',
      title: '渌水道至咸水沽西以6号线二期名义开通初期运营',
      targetType: 'station',
      targetId: 'lushuidao',
      sourceUrl: 'http://tj.people.com.cn/n2/2021/1227/c375366-35069529.html',
    },
  ],
};
