import { type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// 28 号线（原 CBD 线）一期：东大桥—广渠东路，8.877 公里 9 站，均地下岛式。
// 行车方向按左侧行车推定（资料未明示），upRail = 'bottom' 待运营方口径证实。
// 站名采用 2025-08 京投线路一体化规划方案公示名（京广桥/景辉街/茂兴西路），工程名保留在车站注记，正式站名待市规自委批复。
// 配线据 2020 年环评表 2-1-1（单一长交路）、表 2-1-4（起点—东大桥 818m 矿山法区间；
// 出入段线明挖矩形单层双跨，环评表记 550m，含 U 型槽后全长约 649m）
// 与 22 号线环评（东大桥站后沿朝外大街向西、预留东直门延伸）：两端设交叉渡线与双股折返尾轨，
// 东端经双线出入段线接广渠东路车辆基地；咽喉道岔细部环评未披露，渡线朝向按示意绘，中间 7 站不臆造道岔。
const beijingLine28Data: LineDataInput = {
  topology: 'linear',
  directions: { up: 'dongdaqiao', down: 'guangqudonglu', upRail: 'bottom' },
  stations: [
    { id: 'dongdaqiao', name: '东大桥', status: '土方&主体施工', platformType: 'island', transferLines: ['6号线', '17号线', '22号线'], note: '换乘 6号线、17号线；与 22号线东大桥站上下叠摞建设（28号线在上、22号线在下）；北京市首个地下五层双柱三跨岛式车站，基坑深 46.8m、地连墙深 83m；2023-11 首幅地连墙、2025-12 50 根钢管柱完工；站西设 818m 矿山法站后折返及东直门延伸预留段' },
    { id: 'jintaixizhao', name: '京广桥', status: '土方&主体施工', platformType: 'island', transferLines: ['10号线', '22号线'], note: '经换乘通道连接 10号线金台夕照站（不同站名）；与 22号线同期叠摞建设；2023-12-12 车站主体开工（纵向分幅盖挖逆作，长 255m、宽 24m）；2026-09 仍在推进 6 号施工用地征收' },
    { id: 'guanghualu', name: '光华路', status: '主体结构封顶', platformType: 'island', transferLines: ['20号线（规划）'], note: '双层三跨暗挖洞桩法；2021-07-26 全线首座开工；2025-08 公示为换乘站（远期 R4/20号线、市郊铁路东北环线）；主体结构封顶' },
    { id: 'hexinqu', name: '景辉街', status: '主体结构封顶', platformType: 'island', note: '工程名核心区站（2025-08 公示称景辉街站）；盖挖三层岛式（长 169.9m、宽 24.74m、基坑深 24.8m），2021-06-14 进场，2023-11-13 钢管柱开工，主体结构封顶' },
    { id: 'dawanglu', name: '大望路', status: '建设中', platformType: 'island', transferLines: ['1号线', '14号线'], note: '换乘 1号线、14号线；两层三跨暗挖洞桩法' },
    { id: 'beijingdongzhan', name: '茂兴西路', status: '建设中', platformType: 'island', note: '工程名北京东站（2025-08 公示称茂兴西路站；09标仍用北京东站）；明挖三层三跨+暗挖 PBA，毗邻国铁北京东站，接驳市郊铁路城市副中心线、东北环线；2026-05-01 09标（北京东站、大郊亭站—北京东站区间、大郊亭站）开工' },
    { id: 'dajiaoting', name: '大郊亭', status: '土方&主体施工', platformType: 'island', transferLines: ['7号线'], note: '换乘 7号线；明挖三层岛式（长 182.1m、宽 23.5m、基坑深约 25m）；2026-05-01 09标开工并开始地连墙，2026-06 66 幅地连墙完成，2026-09 转入主体土方开挖（施工企业通报）' },
    { id: 'guangqulu', name: '广渠路', status: '建设中', platformType: 'island', note: '明挖三层单柱双跨箱形框架结构' },
    { id: 'guangqudonglu', name: '广渠东路', status: '建设中', platformType: 'island', note: '一期东/南端终点，明挖两层岛式；站后设交叉渡线与双股折返尾轨，并经双线出入段线（约 649m，含 U 型槽 77m）接广渠东路车辆基地；交叉渡线形式按示意' },
  ],
  segments: [
    ...buildDoubleSegments([
      ['dongdaqiao', 'jintaixizhao', '建设中', 35],
      ['jintaixizhao', 'guanghualu', '建设中', 35],
      ['guanghualu', 'hexinqu', '建设中', 35],
      ['hexinqu', 'dawanglu', '建设中', 35],
      ['dawanglu', 'beijingdongzhan', '建设中', 35],
      ['beijingdongzhan', 'dajiaoting', '建设中', 35],
      ['dajiaoting', 'guangqulu', '建设中', 35],
      ['guangqulu', 'guangqudonglu', '建设中', 35],
    ]),
  ],
  facilities: [
    { id: 'c_dongdaqiao_w', kind: 'crossover', stationId: 'dongdaqiao', side: 'west', order: 0, crossoverType: 'scissors', status: '建设中', note: '东大桥站站后折返交叉渡线（2020 环评起点—东大桥 818m 区间；形式按示意）' },
    { id: 'tail_dongdaqiao_w', kind: 'tail-track', stationId: 'dongdaqiao', side: 'west', order: 1, trackCount: 2, length: 76, hasBufferStop: true, status: '建设中', note: '东大桥站站后折返线及远期向东直门延伸预留段（818m，矿山法）' },
    { id: 'c_guangqudonglu_e', kind: 'crossover', stationId: 'guangqudonglu', side: 'east', order: 0, crossoverType: 'scissors', status: '建设中', note: '广渠东路站站后交叉渡线，衔接广渠东路车辆基地双线出入段线（道岔细部未披露，形式按示意）' },
    { id: 'tail_guangqudonglu_e', kind: 'tail-track', stationId: 'guangqudonglu', side: 'east', order: 1, trackCount: 2, length: 68, hasBufferStop: true, status: '建设中', note: '广渠东路站站后折返尾轨' },
  ],
  depots: [
    {
      id: 'd_guangqudonglu',
      name: '广渠东路车辆基地',
      status: '已进场',
      note: '位于朝阳区广渠路1号院仓储地块西侧（2020 环评用地约 31.7 公顷，2025 公示一体化地块约 17 公顷）；2025-08 房屋拆除及围墙招标（约 5.5 万㎡）；2026-04-16 完成净地移交并全面转入施工；出入段线约 649 米（明挖矩形单层双跨 495m + U 型槽 77m，最小曲线半径 150m）',
      anchor: { type: 'station', stationId: 'guangqudonglu', side: 'east', leadType: 'double', straddleCrossoverId: 'c_guangqudonglu_e', ySide: 'down', leadLength: 56, yDistance: 86 },
    },
  ],
  customTracks: [],
};

export const beijingLine28: SeedLine = {
  cityCode: 'beijing',
  code: 'line28',
  name: '28号线（CBD线）',
  lineColor: '#476205',
  backgroundUrl: null,
  published: true,
  data: beijingLine28Data,
  milestones: [
    { eventDate: '2019-08-19', title: '工程环评报告书公示', targetType: 'line', sourceUrl: 'https://www.sohu.com/a/334983339_114988' },
    { eventDate: '2020-06-17', title: '环评报告书全文公示', targetType: 'line', sourceUrl: 'https://web.archive.org/web/20230627025842/https://www.bii.com.cn/Portals/0/AttachUpload/pdf/2020061710110267.pdf' },
    { eventDate: '2020-09-10', title: '可行性研究报告批复', description: '纳入当年北京市政府重点工程计划。', targetType: 'line', sourceUrl: 'https://xinwen.bjd.com.cn/content/s5f5a10dce4b0dd63db4b3d24.html' },
    { eventDate: '2021-06-14', title: '核心区站进场施工', targetType: 'station', targetId: 'hexinqu', sourceUrl: 'https://zdb.beijing.gov.cn/zdxmjs/gdjtjs/202504/t20250401_4051547.html' },
    { eventDate: '2021-07-26', title: '光华路站开工建设', targetType: 'station', targetId: 'guanghualu', sourceUrl: 'https://zdb.beijing.gov.cn/zdxmjs/gdjtjs/202504/t20250401_4051485.html' },
    { eventDate: '2025-08-01', title: '线路一体化规划方案公示', description: '公示 9 站名为京广桥、景辉街、茂兴西路等，6 座换乘站，车辆基地约 17 公顷。', targetType: 'line', sourceUrl: 'https://m.bjnews.com.cn/detail/1754039834129672.html' },
    { eventDate: '2026-02-03', title: '列入2026年轨道交通建设计划', description: '2026 年北京全面推进 9 条（段）城市轨道交通线路建设，28 号线在列。', targetType: 'line', sourceUrl: 'https://fgw.beijing.gov.cn/gzdt/fgzs/mtbdx/bzwlxw/202602/t20260204_4491197.htm' },
    { eventDate: '2026-04-16', title: '广渠东路车辆段完成净地移交', description: '房屋征收与净地移交圆满完成，全面转入施工阶段。', targetType: 'depot', targetId: 'd_guangqudonglu', sourceUrl: 'http://www.bjchy.gov.cn/dynamic/news/4028805a9d486e5c019da8d7e8074bee.html' },
    { eventDate: '2026-06-04', title: '大郊亭站地连墙施工完成', description: '09标 2026-05-01 开工并启动大郊亭站地连墙，66 幅全部完成、围护结构封闭。', targetType: 'station', targetId: 'dajiaoting', sourceUrl: 'https://www.sina.cn/news/detail/5307517309289959.html' },
    { eventDate: '2026-10-16', title: '轨道、供电及机电监理招标', description: '三项监理招标估算投资合计约 17.01 亿元，计划工期 730 日历天。', targetType: 'line', sourceUrl: 'https://feng.ifeng.com/c/8xQaj4hUjoJ' },
  ],
};
