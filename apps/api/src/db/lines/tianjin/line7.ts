import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

const tianjinLine7Data: LineDataInput = {
  topology: 'linear',
  stations: [
    { id: 'saidalu', name: '赛达路', status: '运营中', note: '一期南段起点站，西侧接轨大寺车辆段' },
    { id: 'lubeilu', name: '芦北路', status: '运营中' },
    { id: 'hongyuandao', name: '宏源道', status: '运营中' },
    { id: 'xinghuadao', name: '兴华道', status: '运营中' },
    { id: 'zhangdaokou', name: '张道口', status: '运营中' },
    { id: 'meijianghuizhanzhongxinnan', name: '梅江会展中心南', status: '运营中' },
    { id: 'wanglanzhuang', name: '王兰庄', status: '运营中' },
    { id: 'lijiangdao', name: '丽江道', status: '运营中', transferLines: ['10号线'], note: '换乘 10号线' },
    { id: 'zhongliuyiyuan', name: '肿瘤医院', status: '运营中', transferLines: ['5号线', '6号线'], note: '换乘 5号线、6号线；2026年10月17日开通地下三线换乘通道' },
    { id: 'tianta', name: '天塔', status: '运营中', transferLines: ['3号线'], note: '换乘 3号线' },
    { id: 'nankaidaxuebalitai', name: '南开大学八里台', status: '运营中', transferLines: ['11号线'], note: '换乘 11号线' },
    { id: 'tiandaliulitai', name: '天津大学六里台', status: '运营中', transferLines: ['8号线'], note: '换乘 8号线（初期暂行站外换乘）；西侧设双股折返存车线及预留8号线联络线' },
    { id: 'haiguangsi', name: '海光寺', status: '运营中', transferLines: ['1号线'], note: '换乘 1号线' },
    { id: 'fuandajie', name: '福安大街', status: '运营中' },
    { id: 'gulou', name: '鼓楼', status: '运营中', transferLines: ['2号线'], note: '一期南段临时终点站，换乘 2号线' },
    { id: 'guangdonghuiguan', name: '广东会馆', status: '主体结构封顶', note: '一期北段车站，主体结构已封顶，待北段整体开通' },
    { id: 'dongbeijiao', name: '东北角', status: '围护施工', transferLines: ['4号线'], note: '换乘 4号线；推进房屋征收、交通导改及围护结构施工' },
    { id: 'jinweilu', name: '金纬路', status: '土方&主体施工', note: '推进管线切改及车站主体土建施工' },
    { id: 'zhongshanlu', name: '中山路', status: '围护施工', transferLines: ['3号线'], note: '换乘 3号线；推进征拆及管线切改施工' },
    { id: 'waiyuanfuzhong', name: '外院附中', status: '已进场', platformType: 'side', transferLines: ['6号线'], note: '换乘 6号线；落实开工前期筹备与施工进场' },
    { id: 'xifengdao', name: '喜峰道', status: '主体结构封顶', note: '一期北端终点站，主体结构已封顶，推进附属工程及道路恢复' },
  ],
  segments: [
    ...buildDoubleSegments([
      ['saidalu', 'lubeilu', '运营中', 100],
      ['lubeilu', 'hongyuandao', '运营中', 100],
      ['hongyuandao', 'xinghuadao', '运营中', 100],
      ['xinghuadao', 'zhangdaokou', '运营中', 100],
      ['zhangdaokou', 'meijianghuizhanzhongxinnan', '运营中', 100],
      ['meijianghuizhanzhongxinnan', 'wanglanzhuang', '运营中', 100],
      ['wanglanzhuang', 'lijiangdao', '运营中', 100],
      ['lijiangdao', 'zhongliuyiyuan', '运营中', 100],
      ['zhongliuyiyuan', 'tianta', '运营中', 100],
      ['tianta', 'nankaidaxuebalitai', '运营中', 100],
      ['nankaidaxuebalitai', 'tiandaliulitai', '运营中', 100],
      ['tiandaliulitai', 'haiguangsi', '运营中', 100],
      ['haiguangsi', 'fuandajie', '运营中', 100],
      ['fuandajie', 'gulou', '运营中', 100],
      // 北段（鼓楼以北至喜峰道）
      ['gulou', 'guangdonghuiguan', '已贯通', 100],
      ['guangdonghuiguan', 'dongbeijiao', '盾构施工中', 45],
      ['dongbeijiao', 'jinweilu', '未施工', 0],
      ['jinweilu', 'zhongshanlu', '盾构施工中', 40],
      ['zhongshanlu', 'waiyuanfuzhong', '未施工', 0],
      ['waiyuanfuzhong', 'xifengdao', '盾构施工中', 45],
    ]),
  ],
  facilities: [
    // 赛达路西侧：大寺车辆段出入段交叉渡线 + 尽头尾轨
    { id: 'c_saidalu', kind: 'crossover', stationId: 'saidalu', side: 'west', order: 0, crossoverType: 'double', status: '运营中', note: '大寺车辆段出入段交叉渡线' },
    { id: 'tail_saidalu_west', kind: 'tail-track', stationId: 'saidalu', side: 'west', order: 1, length: 110, trackCount: 2, hasBufferStop: true, status: '运营中', note: '大寺车辆段方向延伸尾轨' },

    // 芦北路、兴华道东侧单渡线
    { id: 'c_lubeilu', kind: 'crossover', stationId: 'lubeilu', side: 'east', order: 0, crossoverType: 'down-up', status: '运营中' },
    { id: 'c_xinghuadao', kind: 'crossover', stationId: 'xinghuadao', side: 'east', order: 0, crossoverType: 'up-down', status: '运营中' },

    // 梅江会展中心南西侧：双股折返存车线（含剪刀渡）
    { id: 'ct_meijiangnan', kind: 'center-track', stationId: 'meijianghuizhanzhongxinnan', side: 'west', order: 0, trackLayout: 'double-stub', hasScissors: true, length: 72, status: '运营中', note: '双股折返存车线' },

    // 天津大学六里台西侧：预留8号线联络线 + 双股折返存车线（含剪刀渡）
    { id: 'sid_liulitai_conn', kind: 'siding', stationId: 'tiandaliulitai', side: 'west', order: 0, fromTrack: 'up', direction: 'out-up', sidingType: 'connecting', length: 36, label: '预留8号线联络线', targetLineName: '8号线', status: '规划中' },
    { id: 'ct_tiandaliulitai', kind: 'center-track', stationId: 'tiandaliulitai', side: 'west', order: 1, trackLayout: 'double-stub', hasScissors: true, length: 72, status: '运营中', note: '双股折返存车线' },

    // 鼓楼站前单渡线（南段临时折返节点）
    { id: 'c_gulou_w', kind: 'crossover', stationId: 'gulou', side: 'west', order: 0, crossoverType: 'up-down', status: '运营中', note: '南段终点站前单渡线' },

    // 东北角西侧单渡线
    { id: 'c_dongbeijiao_w', kind: 'crossover', stationId: 'dongbeijiao', side: 'west', order: 0, crossoverType: 'up-down', status: '围护施工', note: '东北角西侧单渡线' },

    // 喜峰道站后双股折返存车线（无剪刀渡）及尽头尾轨
    { id: 'ct_xifengdao', kind: 'center-track', stationId: 'xifengdao', side: 'east', order: 0, trackLayout: 'double-stub', hasScissors: false, length: 72, status: '主体结构封顶', note: '喜峰道北端双股折返存车线' },
    { id: 'tail_xifengdao_east', kind: 'tail-track', stationId: 'xifengdao', side: 'east', order: 1, length: 100, trackCount: 2, hasBufferStop: true, status: '主体结构封顶', note: '喜峰道北端尽头折返尾轨' },
  ],
  depots: [
    {
      id: 'd_dasi',
      name: '大寺车辆段',
      status: '运营中',
      note: '位于西青区大寺镇，双股出入段线接轨赛达路西侧',
      anchor: {
        type: 'station',
        stationId: 'saidalu',
        side: 'west',
        leadType: 'double',
        ySide: 'down',
        yDistance: 84,
      },
    },
  ],
  customTracks: [],
};

export const tianjinLine7: SeedLine = {
  cityCode: 'tianjin',
  code: 'line7',
  name: '7号线',
  lineColor: '#B38033',
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(tianjinLine7Data),
  milestones: [
    { eventDate: '2026-10-17', title: '肿瘤医院站地下三线换乘通道正式投用，实现5/6/7号线站内换乘', targetType: 'station', targetId: 'zhongliuyiyuan' },
    { eventDate: '2026-03-01', title: '7号线一期北段全面加快征拆、管线切改与东北角等站围护主体施工', targetType: 'station', targetId: 'dongbeijiao' },
    { eventDate: '2025-09-28', title: '7号线一期南段（赛达路至鼓楼，共15座车站）正式开通初期运营', targetType: 'station', targetId: 'gulou' },
    { eventDate: '2022-08-30', title: '一期北端终点喜峰道站主体结构顺利封顶', targetType: 'station', targetId: 'xifengdao' },
  ],
};
