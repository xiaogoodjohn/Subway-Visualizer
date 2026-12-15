import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

const tianjinLine5Data: LineDataInput = {
  topology: 'linear',
  directions: { up: 'jinghuadongdao', down: 'beichenkejiyuanbei', upRail: 'bottom' },
  stations: [
    { id: 'beichenkejiyuanbei', name: '北辰科技园北', status: '运营中', platformType: 'island', note: '北端起点站，北侧衔接双街停车场' },
    { id: 'danhebeidao', name: '丹河北道', status: '运营中', platformType: 'island' },
    { id: 'beichendao', name: '北辰道', status: '运营中', platformType: 'island' },
    { id: 'zhiyedaxue', name: '职业大学', status: '运营中', platformType: 'island' },
    { id: 'huaihedao', name: '淮河道', status: '运营中', platformType: 'island' },
    { id: 'liaohebeidao', name: '辽河北道', status: '运营中', platformType: 'island', note: '北侧设双股折返存车线' },
    { id: 'yixingbubei', name: '宜兴埠北', status: '运营中', platformType: 'island' },
    { id: 'zhangxingzhuang', name: '张兴庄', status: '运营中', platformType: 'island', transferLines: ['3号线'], note: '换乘 3号线' },
    { id: 'zhichenglu', name: '志成路', status: '运营中', platformType: 'island' },
    { id: 'siyuanlu', name: '思源路', status: '运营中', platformType: 'island' },
    { id: 'jianchangdao', name: '建昌道', status: '运营中', platformType: 'island' },
    { id: 'jinzhonghedajie', name: '金钟河大街', status: '运营中', platformType: 'island', transferLines: ['6号线'], note: '换乘 6号线' },
    { id: 'yueyahe', name: '月牙河', status: '运营中', platformType: 'island' },
    { id: 'xingfugongyuan', name: '幸福公园', status: '运营中', platformType: 'side', note: '双侧式站台' },
    { id: 'jingjianglu', name: '靖江路', status: '运营中', platformType: 'island', transferLines: ['2号线'], note: '换乘 2号线；北侧设单渡线及2号线联络线' },
    {
      id: 'chenglindao',
      name: '成林道',
      status: '运营中',
      platformType: 'stacked',
      stackedUpperRail: 'top',
      stackedFloorLabels: ['-1F', '-3F'],
      transferLines: ['4号线'],
      note: '换乘 4号线；5号线为地下-1/-3层叠落侧式站台（-1层往北辰科技园北、-2层4号线、-3层往京华东道）',
    },
    {
      id: 'jintanglu',
      name: '津塘路',
      status: '运营中',
      platformType: 'stacked',
      stackedUpperRail: 'top',
      stackedFloorLabels: ['-1F', '-2F'],
      note: '地下-1/-2层叠落侧式站台（-1层往北辰科技园北、-2层往京华东道）',
    },
    { id: 'zhigu', name: '直沽', status: '运营中', platformType: 'island', transferLines: ['9号线'], note: '换乘 9号线' },
    { id: 'xiawafang', name: '下瓦房', status: '运营中', platformType: 'island', transferLines: ['1号线', '8号线'], note: '换乘 1号线、在建 8号线' },
    { id: 'xinanlou', name: '西南楼', status: '运营中', platformType: 'side', note: '双侧式站台' },
    { id: 'wenhuazhongxin', name: '文化中心', status: '运营中', platformType: 'island', transferLines: ['6号线', '11号线'], note: '换乘 6号线、11号线；南侧区间设6号线联络线' },
    {
      id: 'tianjinbinguan',
      name: '天津宾馆',
      status: '运营中',
      platformType: 'stacked',
      stackedUpperRail: 'bottom',
      stackedFloorLabels: ['-2F', '-3F'],
      transferLines: ['6号线'],
      note: '与6号线共构叠落双岛式逆向同台换乘站：-2层5号线往京华东道/6号线往渌水道，-3层5号线往北辰科技园北/6号线往南孙庄',
    },
    {
      id: 'zhongliuyiyuan',
      name: '肿瘤医院',
      status: '运营中',
      platformType: 'stacked',
      stackedUpperRail: 'top',
      stackedFloorLabels: ['-2F', '-3F'],
      transferLines: ['6号线', '7号线'],
      note: '换乘 6号线、7号线；5/6号线叠落双岛式顺向同台换乘站（-2层5号线往北辰科技园北/6号线往渌水道，-3层5号线往京华东道/6号线往南孙庄），-3层设6号线联络线，与天津宾馆区间设“拧麻花隧道”立体交叉换位',
    },
    { id: 'tiyuzhongxin', name: '体育中心', status: '运营中', platformType: 'side', note: '双侧式站台' },
    { id: 'lingbinlu', name: '凌宾路', status: '运营中', platformType: 'island' },
    { id: 'changlinglu', name: '昌凌路', status: '运营中', platformType: 'island', transferLines: ['10号线'], note: '换乘 10号线' },
    { id: 'zhongyiyifuyuan', name: '中医一附院', status: '运营中', platformType: 'island' },
    { id: 'liqizhuangnan', name: '李七庄南', status: '运营中', platformType: 'island', note: '地下转地面过渡站（正线在此转入地面）' },
    {
      id: 'jinghuadongdao',
      name: '京华东道',
      status: '运营中',
      platformType: 'island',
      transferLines: ['津静线'],
      note: '南端终点站，与津静线同台换乘并实现跨线贯通运营；衔接梨园头车辆段',
    },
  ],
  segments: [
    ...buildDoubleSegments([
      ['beichenkejiyuanbei', 'danhebeidao', '运营中', 100],
      ['danhebeidao', 'beichendao', '运营中', 100],
      ['beichendao', 'zhiyedaxue', '运营中', 100],
      ['zhiyedaxue', 'huaihedao', '运营中', 100],
      ['huaihedao', 'liaohebeidao', '运营中', 100],
      ['liaohebeidao', 'yixingbubei', '运营中', 100],
      ['yixingbubei', 'zhangxingzhuang', '运营中', 100],
      ['zhangxingzhuang', 'zhichenglu', '运营中', 100],
      ['zhichenglu', 'siyuanlu', '运营中', 100],
      ['siyuanlu', 'jianchangdao', '运营中', 100],
      ['jianchangdao', 'jinzhonghedajie', '运营中', 100],
      ['jinzhonghedajie', 'yueyahe', '运营中', 100],
      ['yueyahe', 'xingfugongyuan', '运营中', 100],
      ['xingfugongyuan', 'jingjianglu', '运营中', 100],
      ['jingjianglu', 'chenglindao', '运营中', 100],
      ['chenglindao', 'jintanglu', '运营中', 100],
      ['jintanglu', 'zhigu', '运营中', 100],
      ['zhigu', 'xiawafang', '运营中', 100],
      ['xiawafang', 'xinanlou', '运营中', 100],
      ['xinanlou', 'wenhuazhongxin', '运营中', 100],
      ['wenhuazhongxin', 'tianjinbinguan', '运营中', 100],
    ]),
    {
      id: 'seg_tianjinbinguan_zhongliuyiyuan_up',
      source: 'tianjinbinguan',
      target: 'zhongliuyiyuan',
      direction: 'up',
      trackType: 'double',
      status: '运营中',
      progress: 100,
      note: '拧麻花隧道：5号线往京华东道由天津宾馆 -2F 立体换层至肿瘤医院 -3F',
    },
    {
      id: 'seg_tianjinbinguan_zhongliuyiyuan_down',
      source: 'tianjinbinguan',
      target: 'zhongliuyiyuan',
      direction: 'down',
      trackType: 'double',
      status: '运营中',
      progress: 100,
      label: '拧麻花隧道（上下行立体换层）',
      note: '拧麻花隧道：5号线往北辰科技园北由肿瘤医院 -2F 立体换层至天津宾馆 -3F',
    },
    ...buildDoubleSegments([
      ['zhongliuyiyuan', 'tiyuzhongxin', '运营中', 100],
      ['tiyuzhongxin', 'lingbinlu', '运营中', 100],
      ['lingbinlu', 'changlinglu', '运营中', 100],
      ['changlinglu', 'zhongyiyifuyuan', '运营中', 100],
      ['zhongyiyifuyuan', 'liqizhuangnan', '运营中', 100],
      ['liqizhuangnan', 'jinghuadongdao', '运营中', 100],
    ]),
  ],
  facilities: [
    // 北辰科技园北站：西侧双股出入段线（含交叉渡线，衔接双街停车场）；东侧站后单渡线 (up-down \)
    { id: 'ct_beichenkejiyuanbei_w', kind: 'center-track', stationId: 'beichenkejiyuanbei', side: 'west', order: 0, trackLayout: 'double-stub', length: 76, hasScissors: true, status: '运营中', note: '双街停车场双股出入段线（含交叉渡线）' },
    { id: 'c_beichenkejiyuanbei_e', kind: 'crossover', stationId: 'beichenkejiyuanbei', side: 'east', order: 0, crossoverType: 'up-down', status: '运营中', note: '站后折返单渡线' },

    // 职业大学站东侧：单渡线 (up-down \)
    { id: 'c_zhiyedaxue_e', kind: 'crossover', stationId: 'zhiyedaxue', side: 'east', order: 0, crossoverType: 'up-down', status: '运营中' },

    // 辽河北道站西侧：双股折返存车线（无交叉渡线）
    { id: 'ct_liaohebeidao', kind: 'center-track', stationId: 'liaohebeidao', side: 'west', order: 0, trackLayout: 'double-stub-return', length: 78, hasScissors: false, status: '运营中', note: '辽河北道双股折返存车线' },

    // 建昌道站西侧：单渡线 (down-up /)
    { id: 'c_jianchangdao_w', kind: 'crossover', stationId: 'jianchangdao', side: 'west', order: 0, crossoverType: 'down-up', status: '运营中' },

    // 幸福公园站：站内中央通过式存车线
    { id: 'ct_xingfugongyuan', kind: 'center-track', stationId: 'xingfugongyuan', side: 'west', order: 0, trackLayout: 'through', placement: 'in-station', connectFrom: 'both', length: 58, status: '运营中', note: '幸福公园站内中央通过/存车线' },

    // 靖江路站西侧：单渡线 (up-down \) + 2号线联络线
    { id: 'c_jingjianglu_w', kind: 'crossover', stationId: 'jingjianglu', side: 'west', order: 0, crossoverType: 'up-down', status: '运营中' },
    { id: 'sid_jingjianglu_2', kind: 'siding', stationId: 'jingjianglu', side: 'west', order: 1, fromTrack: 'up', direction: 'out-up', sidingType: 'connecting', length: 48, label: '2号线联络线', targetLineName: '2号线', status: '运营中', note: '靖江路北侧连接5号线与2号线' },

    // 西南楼站：站内中央通过式存车线
    { id: 'ct_xinanlou', kind: 'center-track', stationId: 'xinanlou', side: 'east', order: 0, trackLayout: 'through', placement: 'in-station', connectFrom: 'both', length: 58, status: '运营中', note: '西南楼站内中央通过/存车线' },

    // 文化中心站东侧：6号线联络线
    { id: 'sid_wenhuazhongxin_6', kind: 'siding', stationId: 'wenhuazhongxin', side: 'east', order: 0, fromTrack: 'down', direction: 'out-down', sidingType: 'connecting', length: 44, label: '6号线联络线', targetLineName: '6号线', status: '运营中', note: '文化中心—天津宾馆区间5/6号线联络线' },

    // 肿瘤医院站西侧：-3层6号线联络线
    { id: 'sid_zhongliuyiyuan_6', kind: 'siding', stationId: 'zhongliuyiyuan', side: 'west', order: 0, fromTrack: 'down', direction: 'out-down', sidingType: 'connecting', length: 46, label: '6号线联络线（-3层）', targetLineName: '6号线', status: '运营中', note: '肿瘤医院西侧（天津宾馆方向）地下-3层设5号线与6号线联络线' },

    // 体育中心站：站内中央通过式存车线
    { id: 'ct_tiyuzhongxin', kind: 'center-track', stationId: 'tiyuzhongxin', side: 'east', order: 0, trackLayout: 'through', placement: 'in-station', connectFrom: 'both', length: 58, status: '运营中', note: '体育中心站内中央通过/存车线' },

    // 梨园头的双股出入段线从李七庄南往京华东道一侧的正线之间引出。
    { id: 'c_liqizhuangnan_e', kind: 'center-track', stationId: 'liqizhuangnan', side: 'east', order: 0, trackLayout: 'double-stub', length: 68, hasScissors: true, status: '运营中', note: '梨园头车辆段中央出入段线' },

    // 京华东道两侧各一副同向单渡线，往津静线的两股正线直接贯通。
    { id: 'c_jinghuadongdao_w', kind: 'crossover', stationId: 'jinghuadongdao', side: 'west', order: 0, crossoverType: 'up-down', status: '运营中', note: '京华东道李七庄南侧单渡线' },
    { id: 'c_jinghuadongdao_e', kind: 'crossover', stationId: 'jinghuadongdao', side: 'east', order: 0, crossoverType: 'up-down', status: '运营中', note: '京华东道精武侧单渡线' },
    { id: 'tail_jinghuadongdao_e', kind: 'tail-track', stationId: 'jinghuadongdao', side: 'east', order: 1, length: 76, trackCount: 2, hasBufferStop: false, targetLineName: '津静线', status: '运营中', note: '双线贯通津静线正线' },
  ],
  depots: [
    {
      id: 'd_shuangjie',
      name: '双街停车场',
      status: '运营中',
      note: '双股出入段线由北辰科技园北站西侧双停车线末端引出',
      anchor: {
        type: 'facility-end',
        facilityId: 'ct_beichenkejiyuanbei_w',
        ySide: 'up',
        bendLength: 32,
        yDistance: 76,
      },
    },
    {
      id: 'd_liyuantou',
      name: '梨园头车辆段',
      status: '运营中',
      note: '5号线/10号线共址，津静线借用5号线部分；出入段线接李七庄南—京华东道区间',
      anchor: {
        type: 'facility-end',
        facilityId: 'c_liqizhuangnan_e',
        ySide: 'down',
        nonConnectingCrossing: true,
        yDistance: 84,
      },
    },
  ],
  customTracks: [
    {
      id: 'ct_beichen_stub_up',
      status: '运营中',
      hasBridgeGap: false,
      note: '北辰科技园北站西端上行正线衔接双街停车场出入段线',
      points: [
        { stationId: 'beichenkejiyuanbei', dx: 0, trackSlot: -1 },
        { stationId: 'beichenkejiyuanbei', dx: -36, trackSlot: -1 },
      ],
    },
    {
      id: 'ct_beichen_stub_down',
      status: '运营中',
      hasBridgeGap: false,
      note: '北辰科技园北站西端下行正线衔接双街停车场出入段线',
      points: [
        { stationId: 'beichenkejiyuanbei', dx: 0, trackSlot: 1 },
        { stationId: 'beichenkejiyuanbei', dx: -36, trackSlot: 1 },
      ],
    },
  ],
};

export const tianjinLine5: SeedLine = {
  cityCode: 'tianjin',
  code: 'line5',
  name: '5号线',
  lineColor: '#CC6600',
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(tianjinLine5Data),
  milestones: [
    {
      eventDate: '2024-09-28',
      title: '京华东道站开通',
      targetType: 'station',
      targetId: 'jinghuadongdao',
      sourceUrl: 'https://ex.chinadaily.com.cn/exchange/partners/82/rss/channel/cn/columns/j3u3t6/stories/WS66fa38f0a310b59111d9c32f.html',
    },
    {
      eventDate: '2024-06-05',
      title: '京华东道调整段启动空载试运行',
      targetType: 'station',
      targetId: 'jinghuadongdao',
      sourceUrl: 'https://ex.chinadaily.com.cn/exchange/partners/82/rss/channel/cn/columns/j3u3t6/stories/WS66fa38f0a310b59111d9c32f.html',
    },
    {
      eventDate: '2021-12-07',
      title: '李七庄南站开通',
      targetType: 'station',
      targetId: 'liqizhuangnan',
      sourceUrl: 'https://tj.sina.cn/news/2021-12-06/detail-ikyamrmy7100225.d.html',
    },
    {
      eventDate: '2019-01-31',
      title: '北辰科技园北站开通',
      targetType: 'station',
      targetId: 'beichenkejiyuanbei',
      sourceUrl: 'https://www.chinametro.net/index.php?m=mobilenewscon&id=539&aid=46823',
    },
    {
      eventDate: '2018-10-22',
      title: '5号线首段开通',
      targetType: 'line',
      sourceUrl: 'http://m.cnr.cn/news/20181022/t20181022_524392080.html',
    },
  ],
};
