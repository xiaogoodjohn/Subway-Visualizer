import { type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// M101 线一期：商务园—张家湾东，18.1 公里 14 站，均地下，富豪村停车场 1 座；A 型车初近期 3A 编组（2023 环评）。
// 站台形式与车站类型取自 2023 年一期环评表 2-1-2；渡线、交路与折返配线取自 2022 征求意见稿（2.1.1.8/2.1.3.1/表 2-1-8）与 2023 正式版（7.2.2.3）。
// 行车方向按右侧行车推定（资料未明示），站序自北向南。
// 2026-12-17 逐元素核对：通州西站/北京大剧院双岛四线补外侧两股（M102/M104 站台股，customTracks，两端自正线分出汇回，
// 与既有南北/东西单渡线构成跨线兼联络；精确跨线道岔几何环评未逐股披露，按外侧股道示意）；体育中心双岛三线第 3 股
// 改站内贯通（in-station center-track，对照 13 号线回龙观约定，渡线被 hasSideInStation clearance 推入区间不重叠）；
// 通州会议中心一岛一侧三线第 3 股折返线保留站后（中央岛式站台居两正线间，站内 y0 会穿过岛式站台，故按站后示意）。
// 进度据市重大项目办 2026 三季度（车站 28%/区间 12%/停车场 32%）与 2026-11-28 委托运营中标、2025-12-29 张家湾首座封顶。
const beijingLineM101Data: LineDataInput = {
  topology: 'linear',
  directions: { up: 'zhangjiawandong', down: 'shangwuyuan', upRail: 'bottom' },
  stations: [
    { id: 'shangwuyuan', name: '商务园', status: '建设中', platformType: 'island', note: '北端起点站，地下两层岛式（11m）；01 合同段，站北设折返渡线并经 1.4 公里出入场线接富豪村停车场，预留向西北延伸至东坝/高辛庄' },
    { id: 'tongzhouxi', name: '通州西站', status: '建设中', platformType: 'double-island-4', note: '01 合同段；与既有通州西站不在同一位置；地下两层双岛四线（13m），与 M102线互联互通（M101 内侧、M102 外侧），南北两端各设单渡线，并预留通密线' },
    { id: 'tongshunlu', name: '通顺路', status: '土方&主体施工', platformType: 'island', note: '标准站，地下两层岛式（12m）；01 合同段，2024-12-10 率先启动地下连续墙围护结构施工' },
    { id: 'tongzhouhuiyizhongxin', name: '通州会议中心', status: '建设中', platformType: 'island-2side-3', note: '配线站，地下两层一岛一侧（11+6.5m）；初期 2:1 大小交路中小交路（通州会议中心—张家湾东）折返站，北端区间设单渡线（暗挖 35m）、站内设折返停车线（2022/2023 环评）' },
    { id: 'longwangzhuang', name: '龙旺庄', status: '建设中', platformType: 'island', note: '地下两层岛式（12m）；预留 R1/区域快线换乘廊道' },
    { id: 'tonghudajie', name: '通胡大街', status: '建设中', platformType: 'island', note: '地下三层岛式（14m）；规划换乘 M103线' },
    { id: 'yudaihedajie', name: '玉带河大街', status: '建设中', platformType: 'island', note: '标准站，地下三层岛式（12m）' },
    { id: 'chengshifuzhongxin', name: '城市副中心', status: '主体结构封顶', platformType: 'island', transferLines: ['6号线', '22号线'], note: '工程名通州站/北京通州站（22号线侧装修名北运河东站）；地下三层岛式（12m），环评称七线换乘站，随北京通州站综合枢纽先行完成主体土建，03 合同段推进二次结构及装修；换乘 6号线、22号线及规划 S6线' },
    { id: 'xingzhengbangongxiqu', name: '行政办公西区', status: '建设中', platformType: 'side', note: '重点一体化车站，地下两层侧式（5~9.6m + 8.15m）' },
    { id: 'beijingdajuyuan', name: '北京大剧院', status: '主体结构封顶', platformType: 'double-island-4', note: '地下两层双岛四线，随城市副中心三大建筑先行完成主体结构及花篮状钢结构穹顶施工；与 M104线互联互通（M101 外侧、M104 内侧），东西两端各设单渡线' },
    { id: 'tiyuzhongxin', name: '体育中心', status: '建设中', platformType: 'double-island-3', note: '重点一体化车站，地下两层双岛三线（13m/11m）；南北两端区间各设单渡线（暗挖 32.5m / 35m）并设中间配线股道（2022/2023 环评）' },
    { id: 'zhangjiawanxi', name: '张家湾西', status: '建设中', platformType: 'island', note: '标准站，地下两层岛式（12m）' },
    { id: 'zhangjiawan', name: '张家湾', status: '主体结构封顶', platformType: 'island', note: '04 合同段，地下二层岛式（12.5m）；2025-12-29 成为全线 12 座新建车站中首座主体结构封顶车站；规划换乘 M102线、M104线' },
    { id: 'zhangjiawandong', name: '张家湾东', status: '建设中', platformType: 'island', note: '一期南端终点站，地下二层岛式（11m）；站后设 305m 明挖折返线，预留向小甘棠、河北大厂延伸条件' },
  ],
  segments: [
    ...buildDoubleSegments([
      ['shangwuyuan', 'tongzhouxi', '建设中', 35],
      ['tongzhouxi', 'tongshunlu', '建设中', 35],
      ['tongshunlu', 'tongzhouhuiyizhongxin', '建设中', 35],
      ['tongzhouhuiyizhongxin', 'longwangzhuang', '建设中', 35],
      ['longwangzhuang', 'tonghudajie', '建设中', 35],
      ['tonghudajie', 'yudaihedajie', '建设中', 35],
      ['yudaihedajie', 'chengshifuzhongxin', '建设中', 35],
      ['chengshifuzhongxin', 'xingzhengbangongxiqu', '建设中', 35],
      ['xingzhengbangongxiqu', 'beijingdajuyuan', '建设中', 35],
      ['beijingdajuyuan', 'tiyuzhongxin', '建设中', 35],
      ['tiyuzhongxin', 'zhangjiawanxi', '建设中', 35],
      ['zhangjiawanxi', 'zhangjiawan', '建设中', 35],
      ['zhangjiawan', 'zhangjiawandong', '建设中', 35],
    ]),
  ],
  facilities: [
    // 起点商务园站北端折返渡线及预留延伸轨（2022 环评表 2-1-8：起点~商务园 610m）。
    { id: 'c_shangwuyuan_w', kind: 'crossover', stationId: 'shangwuyuan', side: 'west', order: 0, crossoverType: 'scissors', status: '建设中', note: '商务园站北端交叉渡线，满足北端终点折返并衔接富豪村停车场出入场线' },
    { id: 'tail_shangwuyuan_w', kind: 'tail-track', stationId: 'shangwuyuan', side: 'west', order: 1, trackCount: 2, length: 68, hasBufferStop: true, status: '建设中', note: '商务园站北端预留延伸轨（起点—商务园 610m，预留向东坝/高辛庄延伸）' },
    // 环评 7.2.2.3：通州西站南北两端、北京大剧院东西两端各设一组单渡线，具备跨线运营条件兼联络线功能。
    // 渡线朝向未逐股披露，按示意绘制。
    { id: 'c_tongzhouxi_w', kind: 'crossover', stationId: 'tongzhouxi', side: 'west', order: 0, crossoverType: 'up-down', status: '建设中', note: '通州西站北端单渡线，M101/M102 跨线兼联络' },
    { id: 'c_tongzhouxi_e', kind: 'crossover', stationId: 'tongzhouxi', side: 'east', order: 0, crossoverType: 'up-down', status: '建设中', note: '通州西站南端单渡线，M101/M102 跨线兼联络' },
    // 2022 环评 2.1.1.8/2.1.3.1：通州会议中心为初期 2:1 小交路折返站，北端设暗挖单渡线，站内设折返停车线。
    { id: 'c_tongzhouhuiyizhongxin_w', kind: 'crossover', stationId: 'tongzhouhuiyizhongxin', side: 'west', order: 0, crossoverType: 'up-down', status: '建设中', note: '通顺路—通州会议中心区间单渡线（2022 环评 2.1.3.1 暗挖 35m 渡线段，朝向按示意绘）' },
    { id: 'ct_tongzhouhuiyizhongxin_e', kind: 'center-track', stationId: 'tongzhouhuiyizhongxin', side: 'east', order: 0, trackLayout: 'single-stub', connectFrom: 'both', length: 68, status: '建设中', note: '通州会议中心配线站（一岛一侧三线）站后折返停车线，东端道岔双向接正线、尽头车挡，供通州会议中心—张家湾东小交路折返（2022/2023 环评）；一岛一侧中央岛式站台居两正线间，第 3 股折返线设于站后避免穿过岛式站台' },
    { id: 'c_beijingdajuyuan_w', kind: 'crossover', stationId: 'beijingdajuyuan', side: 'west', order: 0, crossoverType: 'up-down', status: '建设中', note: '北京大剧院站一端单渡线，M101/M104 跨线兼联络' },
    { id: 'c_beijingdajuyuan_e', kind: 'crossover', stationId: 'beijingdajuyuan', side: 'east', order: 0, crossoverType: 'up-down', status: '建设中', note: '北京大剧院站另一端单渡线，M101/M104 跨线兼联络' },
    // 2022 环评 2.1.3.1/表 2-1-8：体育中心站南北两端区间各设暗挖单渡线，站内为双岛三线。
    { id: 'c_tiyuzhongxin_w', kind: 'crossover', stationId: 'tiyuzhongxin', side: 'west', order: 0, crossoverType: 'up-down', status: '建设中', note: '北京大剧院—体育中心区间单渡线（2022 环评表 2-1-8 暗挖 32.5m 渡线段，朝向按示意绘）' },
    { id: 'c_tiyuzhongxin_e', kind: 'crossover', stationId: 'tiyuzhongxin', side: 'east', order: 0, crossoverType: 'down-up', status: '建设中', note: '体育中心—张家湾西区间单渡线（2022 环评表 2-1-8 暗挖 35m 渡线段，朝向按示意绘）' },
    { id: 'ct_tiyuzhongxin_e', kind: 'center-track', stationId: 'tiyuzhongxin', side: 'east', order: 1, trackLayout: 'through', placement: 'in-station', connectFrom: 'both', length: 62, status: '建设中', note: '体育中心站双岛三线站内中间配线股道（第 3 股），两端道岔接上下正线（2023 环评表 2-1-2）' },
    // 终点张家湾东站后折返（2022 环评表 2-1-8：张家湾东~终点 305m 明挖）。
    { id: 'c_zhangjiawandong_e', kind: 'crossover', stationId: 'zhangjiawandong', side: 'east', order: 0, crossoverType: 'scissors', status: '建设中', note: '张家湾东站站后折返交叉渡线（305m 明挖折返段）' },
    { id: 'tail_zhangjiawandong_e', kind: 'tail-track', stationId: 'zhangjiawandong', side: 'east', order: 1, trackCount: 2, length: 76, hasBufferStop: true, status: '建设中', note: '张家湾东站站后折返尾轨（预留向小甘棠、河北大厂延伸）' },
  ],
  depots: [
    {
      id: 'd_fuhaochun',
      name: '富豪村停车场',
      status: '建设中',
      note: '选址于商务园站北侧 1.4 公里，南北向布置，用地长约 1100 米、宽 180 米，约 15.88 公顷；西临温榆河，东邻富豪村。出入场线股数待核',
      anchor: { type: 'station', stationId: 'shangwuyuan', side: 'west', leadType: 'single', ySide: 'up', leadLength: 60, yDistance: 82 },
    },
  ],
  customTracks: [
    // 通州西站双岛四线外侧两股（M102 线站台股，M101 居内侧）：自两端咽喉正线分出、经站台外侧汇回，
    // 与南北两端单渡线共同构成 M101/M102 跨线兼联络条件。精确跨线道岔几何环评未逐股披露，按外侧股道示意。
    {
      id: 'ct_tongzhouxi_outer_top',
      points: [
        { stationId: 'tongzhouxi', dx: -72, trackSlot: -1 },
        { stationId: 'tongzhouxi', dx: -56, trackSlot: -2.6 },
        { stationId: 'tongzhouxi', dx: 56, trackSlot: -2.6 },
        { stationId: 'tongzhouxi', dx: 72, trackSlot: -1 },
      ],
      status: '建设中',
      note: '通州西站图上股外侧站台股（M102 线），两端自 M101 正线分出汇回，预留互联互通',
    },
    {
      id: 'ct_tongzhouxi_outer_bottom',
      points: [
        { stationId: 'tongzhouxi', dx: -72, trackSlot: 1 },
        { stationId: 'tongzhouxi', dx: -56, trackSlot: 2.6 },
        { stationId: 'tongzhouxi', dx: 56, trackSlot: 2.6 },
        { stationId: 'tongzhouxi', dx: 72, trackSlot: 1 },
      ],
      status: '建设中',
      note: '通州西站图下股外侧站台股（M102 线），两端自 M101 正线分出汇回，预留互联互通',
    },
    // 北京大剧院站双岛四线外侧两股（M104 线站台股）：随三大建筑先行完成土建，与东西两端单渡线构成 M101/M104 互联互通。
    // 注：环评称本站 M101 居外侧、M104 居内侧，与通州西站相反；本线正线按内侧贯通示意，内外股运营分配待核。
    {
      id: 'ct_beijingdajuyuan_outer_top',
      points: [
        { stationId: 'beijingdajuyuan', dx: -72, trackSlot: -1 },
        { stationId: 'beijingdajuyuan', dx: -56, trackSlot: -2.6 },
        { stationId: 'beijingdajuyuan', dx: 56, trackSlot: -2.6 },
        { stationId: 'beijingdajuyuan', dx: 72, trackSlot: -1 },
      ],
      status: '主体结构封顶',
      note: '北京大剧院站图上股外侧站台股（M104 线），两端自 M101 正线分出汇回，预留互联互通',
    },
    {
      id: 'ct_beijingdajuyuan_outer_bottom',
      points: [
        { stationId: 'beijingdajuyuan', dx: -72, trackSlot: 1 },
        { stationId: 'beijingdajuyuan', dx: -56, trackSlot: 2.6 },
        { stationId: 'beijingdajuyuan', dx: 56, trackSlot: 2.6 },
        { stationId: 'beijingdajuyuan', dx: 72, trackSlot: 1 },
      ],
      status: '主体结构封顶',
      note: '北京大剧院站图下股外侧站台股（M104 线），两端自 M101 正线分出汇回，预留互联互通',
    },
  ],
};

export const beijingLineM101: SeedLine = {
  cityCode: 'beijing',
  code: 'lineM101',
  name: 'M101线一期',
  lineColor: '#666666',
  backgroundUrl: null,
  published: true,
  data: beijingLineM101Data,
  milestones: [
    { eventDate: '2022-01-11', title: '列入三期建设规划', description: 'M101 一期列为北京市轨道交通第三期建设规划（2022—2027）10 个建设项目之一。', targetType: 'line', sourceUrl: 'https://xinwen.bjd.com.cn/content/s62c827abe4b0cd8d0ea656b7.html' },
    { eventDate: '2022-03-16', title: '一期环评第一次公示', targetType: 'line', sourceUrl: 'https://xinwen.bjd.com.cn/content/s62c827abe4b0cd8d0ea656b7.html' },
    { eventDate: '2022-04-18', title: '一期环评第二次公示', description: '征求意见稿明确初期采用 2:1 大小交路方案及车站配线、暗挖渡线设置。', targetType: 'line', sourceUrl: 'https://www.beijing.gov.cn/fuwu/bmfw/sy/jrts/202204/t20220420_2681809.html' },
    { eventDate: '2023-06-05', title: '一期环评报告书全文公布', description: '京投公司公布《M101 线一期工程环境影响报告书》：全长约 18.1 公里、14 座地下车站，A 型车初近期 3A 编组。', targetType: 'line', sourceUrl: 'https://xinwen.bjd.com.cn/content/s647d4391e4b02cf67bd03c94.html' },
    { eventDate: '2024-12-10', title: '一期工程全面开工建设', description: '01 合同段通顺路站率先开展地下连续墙围护结构施工。', targetType: 'station', targetId: 'tongshunlu', sourceUrl: 'http://bj.people.com.cn/n2/2024/1210/c14540-41070959.html' },
    { eventDate: '2025-12-29', title: '张家湾站主体结构封顶', description: '04 合同段（北京城建轨道公司）张家湾站主体结构封顶，为全线 12 座新建车站中首座。', targetType: 'station', targetId: 'zhangjiawan', sourceUrl: 'https://www.sina.cn/news/detail/5249509708007170.html' },
    { eventDate: '2026-11-28', title: '委托运营项目中标', description: '北京地铁公司与控股子公司京城地铁组建联合体，中标 M101 线一期委托运营项目并开展运营筹备。', targetType: 'line', sourceUrl: 'https://www.bjnews.com.cn/detail/1795845968129760.html' },
    { eventDate: '2026-12-13', title: '市重大项目办公布三季度土建进展', description: '车站主体结构完成 28%、区间主体结构 12%、停车场主体结构 32%；委托运营服务期 10950 天（30 年），计划 2028 年底开通。', targetType: 'line', sourceUrl: 'https://news.qq.com/rain/a/20261213A052LS00' },
    { eventDate: '2026-12-13', title: '轨道安装及机电系统施工招标启动', description: '轨道安装，通信、办公自动化、乘客信息、导向及 AFC 系统施工安装项目陆续启动招标。', targetType: 'line', sourceUrl: 'https://news.qq.com/rain/a/20261213A052LS00' },
  ],
};
