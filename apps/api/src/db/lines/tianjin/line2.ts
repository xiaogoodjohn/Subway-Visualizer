import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

const tianjinLine2Data: LineDataInput = {
  topology: 'linear',
  directions: { up: 'binhaiguojijichang', down: 'caozhuang', upRail: 'bottom' },
  stations: [
    {
      id: 'caozhuang',
      name: '曹庄',
      status: '运营中',
      platformType: 'side',
      note: '西端起点站（地面侧式站台）；东西两侧设单渡线及八字形出入段线接曹庄停车场，西侧预留延伸尾轨',
    },
    { id: 'bianxing', name: '卞兴', status: '运营中', platformType: 'island' },
    { id: 'jieyuanxidao', name: '芥园西道', status: '运营中', platformType: 'island' },
    {
      id: 'xianyanglu',
      name: '咸阳路',
      status: '运营中',
      platformType: 'island',
      note: '西侧设双股折返停车线（带交叉渡线）',
    },
    {
      id: 'changhonggongyuan',
      name: '长虹公园',
      status: '运营中',
      platformType: 'island',
      transferLines: ['6号线'],
      note: '换乘 6号线；东侧设单渡线及通往6号线联络线',
    },
    { id: 'guangkaisimalu', name: '广开四马路', status: '运营中', platformType: 'island' },
    {
      id: 'xinanjiao',
      name: '西南角',
      status: '运营中',
      platformType: 'island',
      transferLines: ['1号线'],
      note: '换乘 1号线',
    },
    {
      id: 'gulou',
      name: '鼓楼',
      status: '运营中',
      platformType: 'island',
      transferLines: ['7号线'],
      note: '换乘 7号线',
    },
    {
      id: 'dongnanjiao',
      name: '东南角',
      status: '运营中',
      platformType: 'island',
      transferLines: ['4号线'],
      note: '换乘 4号线',
    },
    {
      id: 'jianguodaoyifengqu',
      name: '建国道意风区',
      status: '运营中',
      platformType: 'island',
      note: '原名建国道，2024年9月28日更名为建国道意风区',
    },
    {
      id: 'tianjinzhan',
      name: '天津站',
      status: '运营中',
      platformType: 'side',
      transferLines: ['3号线', '9号线'],
      note: '换乘 3号线、9号线；侧式站台（下行站台与9号线同台换乘），东侧设通往3号线联络线及单渡线',
    },
    { id: 'yuanyangguojizhongxin', name: '远洋国际中心', status: '运营中', platformType: 'island' },
    { id: 'shunchiqiao', name: '顺驰桥', status: '运营中', platformType: 'island' },
    {
      id: 'jingjianglu',
      name: '靖江路',
      status: '运营中',
      platformType: 'island',
      transferLines: ['5号线'],
      note: '换乘 5号线；东侧设双股折返停车线及通往5号线联络线',
    },
    { id: 'cuifuxincun', name: '翠阜新村', status: '运营中', platformType: 'island' },
    {
      id: 'yudongcheng',
      name: '屿东城',
      status: '运营中',
      platformType: 'island',
      transferLines: ['10号线'],
      note: '换乘 10号线',
    },
    {
      id: 'dengzhoulu',
      name: '登州路',
      status: '运营中',
      platformType: 'island',
      note: '东侧设单渡线',
    },
    { id: 'guoshanlu', name: '国山路', status: '运营中', platformType: 'island' },
    {
      id: 'konggangjingjiqu',
      name: '空港经济区',
      status: '运营中',
      platformType: 'island',
      note: '地面/地下过渡站；东侧设双线出入段线接李明庄车辆段（含西向牵出/试车线）',
    },
    {
      id: 'binhaiguojijichang',
      name: '滨海国际机场',
      status: '运营中',
      platformType: 'island',
      note: '东端终点站；站后中央双股折返线设交叉渡线',
    },
  ],
  segments: buildDoubleSegments([
    ['caozhuang', 'bianxing', '运营中', 100],
    ['bianxing', 'jieyuanxidao', '运营中', 100],
    ['jieyuanxidao', 'xianyanglu', '运营中', 100],
    ['xianyanglu', 'changhonggongyuan', '运营中', 100],
    ['changhonggongyuan', 'guangkaisimalu', '运营中', 100],
    ['guangkaisimalu', 'xinanjiao', '运营中', 100],
    ['xinanjiao', 'gulou', '运营中', 100],
    ['gulou', 'dongnanjiao', '运营中', 100],
    ['dongnanjiao', 'jianguodaoyifengqu', '运营中', 100],
    ['jianguodaoyifengqu', 'tianjinzhan', '运营中', 100],
    ['tianjinzhan', 'yuanyangguojizhongxin', '运营中', 100],
    ['yuanyangguojizhongxin', 'shunchiqiao', '运营中', 100],
    ['shunchiqiao', 'jingjianglu', '运营中', 100],
    ['jingjianglu', 'cuifuxincun', '运营中', 100],
    ['cuifuxincun', 'yudongcheng', '运营中', 100],
    ['yudongcheng', 'dengzhoulu', '运营中', 100],
    ['dengzhoulu', 'guoshanlu', '运营中', 100],
    ['guoshanlu', 'konggangjingjiqu', '运营中', 100],
    ['konggangjingjiqu', 'binhaiguojijichang', '运营中', 100],
  ]),
  facilities: [
    // 曹庄站：两侧单渡线与站两侧的出入场线分别接轨
    { id: 'c_caozhuang_west', kind: 'crossover', stationId: 'caozhuang', side: 'west', order: 0, crossoverType: 'up-down', status: '运营中' },
    { id: 'tail_caozhuang_west', kind: 'tail-track', stationId: 'caozhuang', side: 'west', order: 1, length: 80, trackCount: 2, hasBufferStop: false, status: '运营中', note: '曹庄站西延预留尾轨' },
    { id: 'c_caozhuang_east', kind: 'crossover', stationId: 'caozhuang', side: 'east', order: 0, crossoverType: 'down-up', status: '运营中' },
    { id: 'c_gulou_l2', kind: 'crossover', stationId: 'gulou', side: 'east', order: 0, crossoverType: 'up-down', status: '运营中' },

    // 咸阳路站西侧：双股折返停车线（带交叉渡线）
    { id: 'ct_xianyanglu', kind: 'center-track', stationId: 'xianyanglu', side: 'west', order: 0, trackLayout: 'double-stub', length: 76, hasScissors: true, status: '运营中', note: '咸阳路西侧双股折返停车线' },

    // 长虹公园站东侧：单渡线 (up-down \) + 下行外侧通往6号线联络线
    { id: 'c_changhonggongyuan', kind: 'crossover', stationId: 'changhonggongyuan', side: 'east', order: 0, crossoverType: 'up-down', status: '运营中' },
    { id: 'sid_changhonggongyuan_l6', kind: 'siding', stationId: 'changhonggongyuan', side: 'east', order: 1, fromTrack: 'down', direction: 'out-down', sidingType: 'connecting', length: 52, label: '6号线联络线', targetLineName: '6号线', status: '运营中', note: '2号线与6号线正线联络线' },

    // 天津站东侧：上行外侧通往3号线联络线 + 单渡线 (up-down \)
    { id: 'sid_tianjinzhan_l3', kind: 'siding', stationId: 'tianjinzhan', side: 'east', order: 0, fromTrack: 'up', direction: 'out-up', sidingType: 'connecting', length: 52, label: '3号线联络线', targetLineName: '3号线', status: '运营中', note: '天津站北侧通往3号线联络线' },
    { id: 'c_tianjinzhan_l2', kind: 'crossover', stationId: 'tianjinzhan', side: 'east', order: 1, crossoverType: 'up-down', status: '运营中' },

    // 靖江路站东侧：双股折返停车线 + 上行外侧通往5号线联络线
    { id: 'ct_jingjianglu', kind: 'center-track', stationId: 'jingjianglu', side: 'east', order: 0, trackLayout: 'double-stub', length: 76, hasScissors: true, status: '运营中', note: '靖江路东侧双股折返停车线' },
    { id: 'sid_jingjianglu_l5', kind: 'siding', stationId: 'jingjianglu', side: 'east', order: 1, fromTrack: 'up', direction: 'out-up', sidingType: 'connecting', length: 52, label: '5号线联络线', targetLineName: '5号线', status: '运营中', note: '靖江路站通往5号线联络线' },

    // 登州路站东侧：单渡线 (down-up /)
    { id: 'c_dengzhoulu', kind: 'crossover', stationId: 'dengzhoulu', side: 'east', order: 0, crossoverType: 'down-up', status: '运营中' },

    // 空港经济区站东侧：双股出入段线引出李明庄车辆段
    { id: 'ct_konggangjingjiqu', kind: 'center-track', stationId: 'konggangjingjiqu', side: 'east', order: 0, trackLayout: 'double-stub', length: 84, hasScissors: true, status: '运营中', note: '引出双线连接李明庄车辆段，另延伸西向牵出/试车线' },

    // 滨海国际机场站后：交叉渡线在中央折返线之间。
    { id: 'c_binhaiguojijichang', kind: 'center-track', stationId: 'binhaiguojijichang', side: 'east', order: 0, trackLayout: 'double-stub', hasScissors: true, length: 68, status: '运营中', note: '滨海国际机场站后中央双股折返线' },
    { id: 'tail_binhaiguojijichang', kind: 'tail-track', stationId: 'binhaiguojijichang', side: 'east', order: 1, length: 72, trackCount: 2, hasBufferStop: true, status: '运营中', note: '滨海国际机场站后双线尽头折返尾轨' },
  ],
  depots: [
    {
      id: 'd_caozhuang',
      name: '曹庄停车场',
      status: '运营中',
      note: '八字形双股出入段线分别接曹庄站西侧与东侧正线',
      anchor: {
        type: 'station',
        stationId: 'caozhuang',
        side: 'west',
        leadType: 'eight-way',
        straddleStation: true,
        ySide: 'up',
        leadLength: 56,
        yDistance: 80,
      },
    },
    {
      id: 'd_limingzhuang',
      name: '李明庄车辆段',
      status: '运营中',
      note: '由空港经济区东侧双线引出，含试车线与联合检修库',
      anchor: {
        type: 'facility-end',
        facilityId: 'ct_konggangjingjiqu',
        ySide: 'up',
        bendLength: 32,
        yDistance: 78,
      },
    },
  ],
  customTracks: [],
};

export const tianjinLine2: SeedLine = {
  cityCode: 'tianjin',
  code: 'line2',
  name: '2号线',
  lineColor: '#CCCC00',
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(tianjinLine2Data),
  milestones: [
    { eventDate: '2026-12-14', title: '新信号系统列入2027年底前投用目标，最小间隔缩至3分钟', targetType: 'line', sourceUrl: 'https://tieba.baidu.com/p/11293130205' },
    { eventDate: '2014-08-28', title: '空港经济区至滨海国际机场段开通', targetType: 'station', targetId: 'binhaiguojijichang', sourceUrl: 'https://news.ifeng.com/c/7fngAt0j8K6' },
    { eventDate: '2014-02-28', title: '东延段轨道贯通', targetType: 'station', targetId: 'binhaiguojijichang', sourceUrl: 'https://news.ifeng.com/c/7fngAt0j8K6' },
    { eventDate: '2013-08-28', title: '曹庄至空港经济区贯通运营', targetType: 'line', sourceUrl: 'http://politics.people.com.cn/n/2013/0828/c70731-22722291.html' },
    { eventDate: '2012-12-24', title: '建国道至天津站区间隧道贯通', targetType: 'station', targetId: 'jianguodaoyifengqu', sourceUrl: 'http://politics.people.com.cn/n/2013/0828/c70731-22722291.html' },
    { eventDate: '2012-07-01', title: '一期东西两段分段试运营', targetType: 'line', sourceUrl: 'https://big5.cctv.com/gate/big5/news.cntv.cn/20120701/104427.shtml' },
  ],
};
