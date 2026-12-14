import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { baiduArticle, buildDoubleSegments, type SeedLine } from '../helpers.js';

const sourceUrl = baiduArticle('天津轨道交通3号线', 24130067);

const tianjinLine3Data: LineDataInput = {
  topology: 'linear',
  directions: { up: 'nanzhan', down: 'xiaodian', upRail: 'bottom' },
  stations: [
    {
      id: 'xiaodian',
      name: '小淀',
      status: '运营中',
      platformType: 'side',
      note: '北端起点站（地面侧式站台）；东西两侧设单渡线（西侧设两处单渡线、带挡车器双线尾轨及双股出入段线接小淀停车场）',
    },
    { id: 'fengchanhe', name: '丰产河', status: '运营中', platformType: 'side', note: '高架侧式站台' },
    { id: 'huabeijituan', name: '华北集团', status: '运营中', platformType: 'side', note: '高架侧式站台；南侧为高架/地下过渡区段' },
    { id: 'tianshili', name: '天士力', status: '运营中', platformType: 'island' },
    { id: 'yixingbu', name: '宜兴埠', status: '运营中', platformType: 'island' },
    {
      id: 'zhangxingzhuang',
      name: '张兴庄',
      status: '运营中',
      platformType: 'island',
      transferLines: ['5号线'],
      note: '换乘 5号线',
    },
    {
      id: 'tiedonglu',
      name: '铁东路',
      status: '运营中',
      platformType: 'island',
      note: '小淀方向站前设双股折返停车线（兼渡线连接正线）',
    },
    {
      id: 'beizhan',
      name: '北站',
      status: '运营中',
      platformType: 'island',
      transferLines: ['6号线'],
      note: '换乘 6号线',
    },
    { id: 'zhongshanlu', name: '中山路', status: '运营中', platformType: 'island' },
    { id: 'jinshiqiao', name: '金狮桥', status: '运营中', platformType: 'island' },
    {
      id: 'tianjinzhan',
      name: '天津站',
      status: '运营中',
      platformType: 'island',
      transferLines: ['2号线', '9号线'],
      note: '换乘 2号线、9号线；小淀方向咽喉区下行侧设通往2号线联络线',
    },
    { id: 'jinwanguangchang', name: '津湾广场', status: '运营中', platformType: 'island' },
    {
      id: 'hepinglu',
      name: '和平路',
      status: '运营中',
      platformType: 'island',
      transferLines: ['4号线'],
      note: '换乘 4号线',
    },
    {
      id: 'yingkoudao',
      name: '营口道',
      status: '运营中',
      platformType: 'island',
      transferLines: ['1号线'],
      note: '换乘 1号线',
    },
    {
      id: 'xikanglu',
      name: '西康路',
      status: '运营中',
      platformType: 'side',
      note: '侧式站台；小淀方向站前设单股停车线（由上行正线引出伸入站台间）',
    },
    {
      id: 'wujiayao',
      name: '吴家窑',
      status: '运营中',
      platformType: 'island',
      transferLines: ['11号线'],
      note: '换乘 11号线',
    },
    { id: 'tianta', name: '天塔', status: '运营中', platformType: 'island' },
    { id: 'zhoudengjinianguan', name: '周邓纪念馆', status: '运营中', platformType: 'island' },
    {
      id: 'hongqinanlu',
      name: '红旗南路',
      status: '运营中',
      platformType: 'island',
      transferLines: ['6号线'],
      note: '换乘 6号线；南站方向设双股折返停车线（兼渡线连接正线）',
    },
    { id: 'wangdingdi', name: '王顶堤', status: '运营中', platformType: 'island' },
    { id: 'huayuan', name: '华苑', status: '运营中', platformType: 'island' },
    { id: 'daxuecheng', name: '大学城', status: '运营中', platformType: 'side', note: '高架侧式站台；北侧为地下/高架过渡区段' },
    {
      id: 'gaoxinqu',
      name: '高新区',
      status: '运营中',
      platformType: 'side',
      note: '高架侧式站台；往学府工业区一侧由正线之间引出双股出入段线接华苑车辆段。',
    },
    { id: 'xuefugongyequ', name: '学府工业区', status: '运营中', platformType: 'side', note: '高架侧式站台' },
    { id: 'yangwuzhuang', name: '杨伍庄', status: '运营中', platformType: 'side', note: '高架侧式站台' },
    {
      id: 'nanzhan',
      name: '南站',
      status: '运营中',
      platformType: 'side',
      note: '南端终点站（高架侧式站台）；站后设交叉渡线及双线尽头折返尾轨',
    },
  ],
  segments: buildDoubleSegments([
    ['xiaodian', 'fengchanhe', '运营中', 100],
    ['fengchanhe', 'huabeijituan', '运营中', 100],
    ['huabeijituan', 'tianshili', '运营中', 100],
    ['tianshili', 'yixingbu', '运营中', 100],
    ['yixingbu', 'zhangxingzhuang', '运营中', 100],
    ['zhangxingzhuang', 'tiedonglu', '运营中', 100],
    ['tiedonglu', 'beizhan', '运营中', 100],
    ['beizhan', 'zhongshanlu', '运营中', 100],
    ['zhongshanlu', 'jinshiqiao', '运营中', 100],
    ['jinshiqiao', 'tianjinzhan', '运营中', 100],
    ['tianjinzhan', 'jinwanguangchang', '运营中', 100],
    ['jinwanguangchang', 'hepinglu', '运营中', 100],
    ['hepinglu', 'yingkoudao', '运营中', 100],
    ['yingkoudao', 'xikanglu', '运营中', 100],
    ['xikanglu', 'wujiayao', '运营中', 100],
    ['wujiayao', 'tianta', '运营中', 100],
    ['tianta', 'zhoudengjinianguan', '运营中', 100],
    ['zhoudengjinianguan', 'hongqinanlu', '运营中', 100],
    ['hongqinanlu', 'wangdingdi', '运营中', 100],
    ['wangdingdi', 'huayuan', '运营中', 100],
    ['huayuan', 'daxuecheng', '运营中', 100],
    ['daxuecheng', 'gaoxinqu', '运营中', 100],
    ['gaoxinqu', 'xuefugongyequ', '运营中', 100],
    ['xuefugongyequ', 'yangwuzhuang', '运营中', 100],
    ['yangwuzhuang', 'nanzhan', '运营中', 100],
  ]),
  facilities: [
    // 小淀站（北端起点，对应west侧）：两处单渡线 (down-up / + up-down \) + 双线尽头尾轨；东侧单渡线 (down-up /)
    { id: 'c_xiaodian', kind: 'crossover', stationId: 'xiaodian', side: 'west', order: 0, crossoverType: 'down-up', status: '运营中' },
    { id: 'c_xiaodian_w2', kind: 'crossover', stationId: 'xiaodian', side: 'west', order: 1, crossoverType: 'up-down', status: '运营中' },
    { id: 'tail_xiaodian', kind: 'tail-track', stationId: 'xiaodian', side: 'west', order: 2, length: 78, trackCount: 2, hasBufferStop: true, status: '运营中', note: '小淀站后双线尽头折返尾轨' },
    { id: 'c_xiaodian_east', kind: 'crossover', stationId: 'xiaodian', side: 'east', order: 0, crossoverType: 'down-up', status: '运营中' },

    // 铁东路站（小淀方向，对应west侧）：双股停车折返线
    { id: 'ct_tiedonglu', kind: 'center-track', stationId: 'tiedonglu', side: 'west', order: 0, trackLayout: 'double-stub', length: 76, hasScissors: true, status: '运营中', note: '铁东路北侧双股折返停车线（末端兼渡线接正线）' },

    // 天津站（小淀方向，对应west侧）：下行外侧通往2号线联络线
    { id: 'sid_tianjinzhan_l2', kind: 'siding', stationId: 'tianjinzhan', side: 'west', order: 0, fromTrack: 'down', direction: 'out-down', sidingType: 'connecting', length: 50, label: '2号线联络线', targetLineName: '2号线', status: '运营中', note: '天津站小淀方向下行侧通往2号线联络线' },

    // 西康路站（小淀方向，对应west侧）：单股存车线
    { id: 'ct_xikanglu', kind: 'center-track', stationId: 'xikanglu', side: 'west', order: 0, trackLayout: 'single-stub', length: 58, status: '运营中', note: '西康路单股存车线（由上行正线引出伸入站台间）' },

    // 红旗南路站（南站方向，对应east侧）：双股停车折返线
    { id: 'ct_hongqinanlu', kind: 'center-track', stationId: 'hongqinanlu', side: 'east', order: 0, trackLayout: 'double-stub-return', length: 76, hasScissors: true, status: '运营中', note: '红旗南路往南站方向的中央双股停车线，两端接正线' },

    // 高新区往学府工业区侧：交叉渡线位于双股出入段线上。
    { id: 'c_gaoxinqu', kind: 'center-track', stationId: 'gaoxinqu', side: 'east', order: 0, trackLayout: 'double-stub', length: 68, hasScissors: true, status: '运营中', note: '华苑车辆段中央出入段线' },

    // 南站（南端终点，对应east侧）：交叉渡线 (double X) + 双线尽头尾轨
    { id: 'c_nanzhan', kind: 'crossover', stationId: 'nanzhan', side: 'east', order: 0, crossoverType: 'double', status: '运营中' },
    { id: 'tail_nanzhan', kind: 'tail-track', stationId: 'nanzhan', side: 'east', order: 1, length: 72, trackCount: 2, hasBufferStop: true, status: '运营中', note: '南站站后双线尽头折返尾轨' },
  ],
  depots: [
    {
      id: 'd_xiaodian',
      name: '小淀停车场',
      status: '运营中',
      note: '双股出入段线接小淀站外侧，段内另有联络线通往天津中车四方轨道车辆有限公司',
      anchor: {
        type: 'station',
        stationId: 'xiaodian',
        side: 'west',
        leadType: 'double',
        tapCrossoverIds: ['c_xiaodian_w2', 'c_xiaodian'],
        ySide: 'down',
        leadLength: 56,
        yDistance: 80,
      },
    },
    {
      id: 'd_huayuan',
      name: '华苑车辆段',
      status: '运营中',
      note: '华苑控制中心位于段内；双股出入段线接高新区站南侧（含出入段试车线与环形线）',
      anchor: {
        type: 'facility-end',
        facilityId: 'c_gaoxinqu',
        ySide: 'up',
        nonConnectingCrossing: true,
        yDistance: 80,
      },
    },
  ],
  customTracks: [],
};

export const tianjinLine3: SeedLine = {
  cityCode: 'tianjin',
  code: 'line3',
  name: '3号线',
  lineColor: '#0099CC',
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(tianjinLine3Data),
  milestones: [
    {
      eventDate: '2013-12-28',
      title: '高新区至南站段开通',
      targetType: 'station',
      targetId: 'nanzhan',
      sourceUrl,
    },
    {
      eventDate: '2012-10-01',
      title: '小淀至高新区段开通',
      targetType: 'station',
      targetId: 'xiaodian',
      sourceUrl,
    },
  ],
};
