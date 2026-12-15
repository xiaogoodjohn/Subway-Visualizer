import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

const tianjinLine6Data: LineDataInput = {
  topology: 'linear',
  directions: { up: 'lushuidao', down: 'nansunzhuang', upRail: 'bottom' },
  stations: [
    { id: 'nansunzhuang', name: '南孙庄', status: '运营中', platformType: 'side', note: '北端起点站，全线唯一高架侧式车站；西侧接轨南孙庄车辆段' },
    { id: 'nanhezhuang', name: '南何庄', status: '运营中' },
    { id: 'dabizhuang', name: '大毕庄', status: '运营中' },
    { id: 'jinzhongjie', name: '金钟街', status: '运营中' },
    { id: 'xuzhuangzi', name: '徐庄子', status: '运营中' },
    { id: 'jinzhonghedajie', name: '金钟河大街', status: '运营中', platformType: 'side', transferLines: ['5号线'], note: '换乘 5号线' },
    { id: 'minquanmen', name: '民权门', status: '运营中' },
    { id: 'beininggongyuan', name: '北宁公园', status: '运营中' },
    { id: 'beizhan', name: '北站', status: '运营中', transferLines: ['3号线'], note: '换乘 3号线' },
    { id: 'xinkaihe', name: '新开河', status: '运营中' },
    { id: 'waiyuanfuzhong', name: '外院附中', status: '运营中', platformType: 'side', transferLines: ['7号线(在建)'], note: '预留换乘 7号线；站内设中股通过式存车线' },
    { id: 'tiantailu', name: '天泰路', status: '运营中' },
    { id: 'beiyunhe', name: '北运河', status: '运营中', note: '曾因上盖施工暂缓开通，2026年8月3日正式开通运营' },
    { id: 'beizhulin', name: '北竹林', status: '运营中' },
    { id: 'xizhan', name: '西站', status: '运营中', transferLines: ['1号线', '4号线'], note: '换乘 1号线、4号线' },
    { id: 'fuxinglu', name: '复兴路', status: '运营中' },
    { id: 'renminyiyuan', name: '人民医院', status: '运营中', platformType: 'side', note: '侧式站台，站内设中股通过式存车线' },
    { id: 'changhonggongyuan', name: '长虹公园', status: '运营中', transferLines: ['2号线'], note: '换乘 2号线；东侧设 2/6号线联络线' },
    { id: 'yibindao', name: '宜宾道', status: '运营中' },
    { id: 'anshanxidao', name: '鞍山西道', status: '运营中', transferLines: ['8号线'], note: '换乘 8号线' },
    { id: 'tiantuo', name: '天拖', status: '运营中' },
    { id: 'yizhongxinyiyuan', name: '一中心医院', status: '运营中', transferLines: ['11号线'], note: '换乘 11号线' },
    { id: 'hongqinanlu', name: '红旗南路', status: '运营中', transferLines: ['3号线'], note: '换乘 3号线' },
    { id: 'yingfengdao', name: '迎风道', status: '运营中' },
    { id: 'nancuiping', name: '南翠屏', status: '运营中' },
    { id: 'shuishanggongyuandonglu', name: '水上公园东路', status: '运营中', platformType: 'side', note: '侧式站台；东侧设 5/6号线联络线，往肿瘤医院区间接拧麻花立体交叉隧道' },
    { id: 'zhongliuyiyuan', name: '肿瘤医院', status: '运营中', platformType: 'stacked', stackedUpperRail: 'bottom', stackedFloorLabels: ['-2F', '-3F'], transferLines: ['5号线', '7号线'], note: '5/6号线叠落岛式同台换乘（-2层往渌水道、-3层往南孙庄），-3层东侧设联络线；2026年10月17日开通地下三线换乘通道换乘 7号线' },
    { id: 'tianjinbinguan', name: '天津宾馆', status: '运营中', platformType: 'stacked', stackedUpperRail: 'bottom', stackedFloorLabels: ['-2F', '-3F'], transferLines: ['5号线'], note: '5/6号线叠落岛式同台换乘（-2层往渌水道、-3层往南孙庄），西侧为5/6号线拧麻花隧道区间' },
    { id: 'wenhuazhongxin', name: '文化中心', status: '运营中', transferLines: ['5号线', '11号线'], note: '换乘 5号线、11号线' },
    { id: 'leyuandao', name: '乐园道', status: '运营中', transferLines: ['11号线'], note: '换乘 11号线' },
    { id: 'jianshanlu', name: '尖山路', status: '运营中', note: '与医大二院之间设地下停车线，两端接正线。' },
    { id: 'yidaeryuan', name: '医大二院', status: '运营中', transferLines: ['11号线'], note: '换乘 11号线' },
    { id: 'meijiangdao', name: '梅江道', status: '运营中' },
    { id: 'zuojiangdao', name: '左江道', status: '运营中' },
    { id: 'meijianggongyuan', name: '梅江公园', status: '运营中' },
    { id: 'meijianghuizhanzhongxin', name: '梅江会展中心', status: '运营中' },
    { id: 'jiefangnanlu', name: '解放南路', status: '运营中' },
    { id: 'dongtinglu', name: '洞庭路', status: '运营中' },
    { id: 'meilinlu', name: '梅林路', status: '运营中' },
    { id: 'lushuidao', name: '渌水道', status: '运营中', transferLines: ['8号线'], note: '南端终点站，换乘 8号线；原6号线二期渌水道至咸水沽西段已并入8号线贯通运营' },
  ],
  segments: buildDoubleSegments([
    ['nansunzhuang', 'nanhezhuang', '运营中', 100],
    ['nanhezhuang', 'dabizhuang', '运营中', 100],
    ['dabizhuang', 'jinzhongjie', '运营中', 100],
    ['jinzhongjie', 'xuzhuangzi', '运营中', 100],
    ['xuzhuangzi', 'jinzhonghedajie', '运营中', 100],
    ['jinzhonghedajie', 'minquanmen', '运营中', 100],
    ['minquanmen', 'beininggongyuan', '运营中', 100],
    ['beininggongyuan', 'beizhan', '运营中', 100],
    ['beizhan', 'xinkaihe', '运营中', 100],
    ['xinkaihe', 'waiyuanfuzhong', '运营中', 100],
    ['waiyuanfuzhong', 'tiantailu', '运营中', 100],
    ['tiantailu', 'beiyunhe', '运营中', 100],
    ['beiyunhe', 'beizhulin', '运营中', 100],
    ['beizhulin', 'xizhan', '运营中', 100],
    ['xizhan', 'fuxinglu', '运营中', 100],
    ['fuxinglu', 'renminyiyuan', '运营中', 100],
    ['renminyiyuan', 'changhonggongyuan', '运营中', 100],
    ['changhonggongyuan', 'yibindao', '运营中', 100],
    ['yibindao', 'anshanxidao', '运营中', 100],
    ['anshanxidao', 'tiantuo', '运营中', 100],
    ['tiantuo', 'yizhongxinyiyuan', '运营中', 100],
    ['yizhongxinyiyuan', 'hongqinanlu', '运营中', 100],
    ['hongqinanlu', 'yingfengdao', '运营中', 100],
    ['yingfengdao', 'nancuiping', '运营中', 100],
    ['nancuiping', 'shuishanggongyuandonglu', '运营中', 100],
    ['shuishanggongyuandonglu', 'zhongliuyiyuan', '运营中', 100],
    ['zhongliuyiyuan', 'tianjinbinguan', '运营中', 100],
    ['tianjinbinguan', 'wenhuazhongxin', '运营中', 100],
    ['wenhuazhongxin', 'leyuandao', '运营中', 100],
    ['leyuandao', 'jianshanlu', '运营中', 100],
    ['jianshanlu', 'yidaeryuan', '运营中', 100],
    ['yidaeryuan', 'meijiangdao', '运营中', 100],
    ['meijiangdao', 'zuojiangdao', '运营中', 100],
    ['zuojiangdao', 'meijianggongyuan', '运营中', 100],
    ['meijianggongyuan', 'meijianghuizhanzhongxin', '运营中', 100],
    ['meijianghuizhanzhongxin', 'jiefangnanlu', '运营中', 100],
    ['jiefangnanlu', 'dongtinglu', '运营中', 100],
    ['dongtinglu', 'meilinlu', '运营中', 100],
    ['meilinlu', 'lushuidao', '运营中', 100],
  ]),
  facilities: [
    // 南孙庄西侧：交叉渡线 + 双停车线（接南孙庄车辆段）+ 平行尾轨；东侧：单渡线
    { id: 'c_nansunzhuang', kind: 'crossover', stationId: 'nansunzhuang', side: 'west', order: 0, crossoverType: 'double', status: '运营中' },
    { id: 'ct_nansunzhuang', kind: 'center-track', stationId: 'nansunzhuang', side: 'west', order: 1, trackLayout: 'double-stub', hasScissors: false, length: 76, status: '运营中', note: '双线引向南孙庄车辆段' },
    { id: 'tail_nansunzhuang_west', kind: 'tail-track', stationId: 'nansunzhuang', side: 'west', order: 2, length: 130, trackCount: 2, hasBufferStop: true, status: '运营中', note: '南孙庄车辆段方向尽头尾轨' },
    { id: 'c_nansunzhuang_e', kind: 'crossover', stationId: 'nansunzhuang', side: 'east', order: 0, crossoverType: 'down-up', status: '运营中' },

    // 金钟街西侧：双股存车折返线（含剪刀渡）
    { id: 'ct_jinzhongjie', kind: 'center-track', stationId: 'jinzhongjie', side: 'west', order: 0, trackLayout: 'double-stub', hasScissors: true, length: 72, status: '运营中', note: '金钟街双股折返存车线' },

    // 北宁公园西侧单渡线；外院附中中股通过式存车线
    { id: 'c_beining', kind: 'crossover', stationId: 'beininggongyuan', side: 'west', order: 0, crossoverType: 'up-down', status: '运营中' },
    { id: 'ct_waiyuanfuzhong', kind: 'center-track', stationId: 'waiyuanfuzhong', side: 'east', order: 0, trackLayout: 'through', placement: 'in-station', connectFrom: 'both', length: 58, status: '运营中', note: '外院附中站内通过式存车线' },

    // 人民医院东侧：站内通过式单停车线
    { id: 'ct_renminyiyuan', kind: 'center-track', stationId: 'renminyiyuan', side: 'east', order: 0, trackLayout: 'through', placement: 'in-station', connectFrom: 'both', length: 58, status: '运营中', note: '人民医院站内通过式存车线' },

    // 长虹公园东侧：2/6号线联络线
    { id: 'sid_changhong_conn', kind: 'siding', stationId: 'changhonggongyuan', side: 'east', order: 0, fromTrack: 'up', direction: 'out-up', sidingType: 'connecting', length: 40, label: '2/6号线联络线', targetLineName: '2号线', status: '运营中' },

    // 天拖西侧：单渡线
    { id: 'c_tiantuo', kind: 'crossover', stationId: 'tiantuo', side: 'west', order: 0, crossoverType: 'down-up', status: '运营中' },

    // 水上公园东路 & 肿瘤医院：站内通过式存车线 + 5/6号线联络线
    { id: 'ct_shuishanggongyuandonglu', kind: 'center-track', stationId: 'shuishanggongyuandonglu', side: 'east', order: 0, trackLayout: 'through', placement: 'in-station', connectFrom: 'both', length: 58, status: '运营中', note: '水上公园东路站内通过式存车线' },
    { id: 'sid_shuishang_conn', kind: 'siding', stationId: 'shuishanggongyuandonglu', side: 'east', order: 1, fromTrack: 'down', direction: 'out-down', sidingType: 'connecting', length: 44, label: '5/6号线联络线', targetLineName: '5号线', status: '运营中', note: '连接5号线体育中心与6号线水上公园东路' },
    { id: 'sid_zhongliu_conn', kind: 'siding', stationId: 'zhongliuyiyuan', side: 'east', order: 0, fromTrack: 'down', direction: 'out-down', sidingType: 'connecting', length: 40, label: '5/6号线(-3层)联络线', targetLineName: '5号线', status: '运营中', note: '位于-3层，连接5号线与6号线' },

    // 尖山路东侧：尖山路停车场出入段咽喉交叉渡线
    { id: 'c_jianshanlu', kind: 'center-track', stationId: 'jianshanlu', side: 'east', order: 0, trackLayout: 'double-stub-return', hasScissors: true, hasReturnScissors: true, outerTracks: true, length: 78, status: '运营中', note: '尖山路停车线：中央双股和两条外侧停车线，两端接正线' },

    // 梅江会展中心西侧：单渡线
    { id: 'c_meijianghuizhanzhongxin', kind: 'crossover', stationId: 'meijianghuizhanzhongxin', side: 'west', order: 0, crossoverType: 'up-down', status: '运营中' },

    // 梅林路东侧：双股折返存车线（含剪刀渡）
    { id: 'ct_meilinlu', kind: 'center-track', stationId: 'meilinlu', side: 'east', order: 0, trackLayout: 'double-stub', hasScissors: true, length: 76, status: '运营中', note: '梅林路双股折返存车线' },

    // 渌水道东侧：尽头尾轨
    { id: 'tail_lushuidao_east', kind: 'tail-track', stationId: 'lushuidao', side: 'east', order: 0, length: 24, trackCount: 2, hasBufferStop: true, status: '运营中', note: '渌水道东端尽头尾轨' },

  ],
  depots: [
    {
      id: 'd_nansunzhuang',
      name: '南孙庄车辆段',
      status: '运营中',
      note: '位于东丽区南孙庄站西侧，由双停车线末端双线45°引出',
      anchor: {
        type: 'facility-end',
        facilityId: 'ct_nansunzhuang',
        ySide: 'up',
        bendLength: 32,
        yDistance: 74,
      },
    },
  ],
  customTracks: [],
};

export const tianjinLine6: SeedLine = {
  cityCode: 'tianjin',
  code: 'line6',
  name: '6号线',
  lineColor: '#993366',
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(tianjinLine6Data),
  milestones: [
    { eventDate: '2026-11-28', title: '原6号线二期并入8号线', targetType: 'station', targetId: 'lushuidao', sourceUrl: 'http://tj.people.com.cn/n2/2026/1128/c375366-41763890.html' },
    { eventDate: '2026-10-17', title: '肿瘤医院站开放7号线站内换乘', targetType: 'station', targetId: 'zhongliuyiyuan', sourceUrl: 'https://feng.ifeng.com/c/8xIfhHxyylm' },
    { eventDate: '2026-08-03', title: '北运河站开通', targetType: 'station', targetId: 'beiyunhe', sourceUrl: 'https://www.tj.gov.cn/sy/tpxw/202608/t20260802_7345654.html' },
    { eventDate: '2021-12-28', title: '梅林路至渌水道段开通', targetType: 'station', targetId: 'lushuidao', sourceUrl: 'http://tj.people.com.cn/n2/2021/1227/c375366-35069529.html' },
    { eventDate: '2018-04-26', title: '南翠屏至梅林路段开通', targetType: 'line', sourceUrl: 'https://www.jiemian.com/article/2088151.html' },
    { eventDate: '2016-12-31', title: '北段南孙庄至长虹公园开通', targetType: 'line', sourceUrl: 'https://www.sohu.com/a/142613901_355466' },
    { eventDate: '2016-08-06', title: '首通段长虹公园至南翠屏开通', targetType: 'line', sourceUrl: 'https://finance.ifeng.com/c/7ZxpxuBmWgi' },
  ],
};
