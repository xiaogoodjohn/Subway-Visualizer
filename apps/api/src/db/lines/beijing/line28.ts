import { type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// 28 号线（原 CBD 线）一期：东大桥—广渠东路，8.877 公里 9 站，均地下岛式。
// 行车方向按左侧行车推定（资料未明示），upRail = 'bottom' 待运营方口径证实。
// 据 2020 年环评表 2-1-1（单一长交路）、表 2-1-4（起点—东大桥 818m 矿山法区间、出入段线 550m 明挖矩形单层双跨）
// 与 22 号线环评（东大桥站后沿朝外大街向西敷设）：补齐两端折返配线及双线出入段线，中间 7 站不臆造未披露道岔。
const beijingLine28Data: LineDataInput = {
  topology: 'linear',
  directions: { up: 'dongdaqiao', down: 'guangqudonglu', upRail: 'bottom' },
  stations: [
    { id: 'dongdaqiao', name: '东大桥', status: '土方&主体施工', platformType: 'island', transferLines: ['6号线', '17号线', '22号线'], note: '换乘 6号线、17号线；五层三跨盖挖，与 22号线东大桥站上下叠摞建设（28号线在上、22号线在下），钢管柱等深基坑关键结构已推进；站西设 818m 矿山法站后折返及东直门延伸预留段' },
    { id: 'jintaixizhao', name: '金台夕照', status: '土方&主体施工', platformType: 'island', transferLines: ['10号线', '22号线'], note: '工程名京广桥；四层三跨盖挖，与 22号线同期建设，换乘 10号线金台夕照站' },
    { id: 'guanghualu', name: '光华路', status: '主体结构封顶', platformType: 'island', note: '双层三跨暗挖洞桩法；2021-07-26 开工，CBD 核心区车站主体结构封顶推进；远期换乘规划 R4/20号线、市郊铁路东北环线' },
    { id: 'hexinqu', name: '核心区', status: '主体结构封顶', platformType: 'island', note: '工程名景辉街；盖挖三层岛式，2021-06-14 首座进场，CBD 核心区车站主体结构封顶推进' },
    { id: 'dawanglu', name: '大望路', status: '建设中', platformType: 'island', transferLines: ['1号线', '14号线'], note: '换乘 1号线、14号线；两层三跨暗挖洞桩法' },
    { id: 'beijingdongzhan', name: '北京东站', status: '建设中', platformType: 'island', note: '工程名茂兴西路；明挖三层三跨+暗挖 PBA，毗邻国铁北京东站，接驳市郊铁路城市副中心线、东北环线' },
    { id: 'dajiaoting', name: '大郊亭', status: '建设中', platformType: 'island', transferLines: ['7号线'], note: '换乘 7号线；明挖三层三跨平顶直墙框架结构' },
    { id: 'guangqulu', name: '广渠路', status: '建设中', platformType: 'island', note: '明挖三层单柱双跨箱形框架结构' },
    { id: 'guangqudonglu', name: '广渠东路', status: '建设中', platformType: 'island', note: '一期东/南端终点，明挖两层岛式；站后设折返渡线并经双线出入段线进入广渠东路车辆段' },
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
    { id: 'c_dongdaqiao_w', kind: 'crossover', stationId: 'dongdaqiao', side: 'west', order: 0, crossoverType: 'scissors', status: '建设中', note: '东大桥站站后折返交叉渡线（2020 环评起点—东大桥 818m 区间）' },
    { id: 'tail_dongdaqiao_w', kind: 'tail-track', stationId: 'dongdaqiao', side: 'west', order: 1, trackCount: 2, length: 76, hasBufferStop: true, status: '建设中', note: '东大桥站站后折返线及远期向东直门延伸预留段（818m，矿山法）' },
    { id: 'c_guangqudonglu_e', kind: 'crossover', stationId: 'guangqudonglu', side: 'east', order: 0, crossoverType: 'scissors', status: '建设中', note: '广渠东路站站后交叉渡线，衔接广渠东路车辆段双线出入段线' },
    { id: 'tail_guangqudonglu_e', kind: 'tail-track', stationId: 'guangqudonglu', side: 'east', order: 1, trackCount: 2, length: 68, hasBufferStop: true, status: '建设中', note: '广渠东路站站后折返尾轨' },
  ],
  depots: [
    {
      id: 'd_guangqudonglu',
      name: '广渠东路车辆基地',
      status: '已进场',
      note: '位于朝阳区广渠路1号区域（2020 环评用地约 31.7 公顷，2025 征收一体化地块约 17 公顷）；2026-04-16 完成净地移交全面转入施工；出入段线全长约 649 米，明挖矩形单层双跨（双线）',
      anchor: { type: 'station', stationId: 'guangqudonglu', side: 'east', leadType: 'double', ySide: 'down', leadLength: 56, yDistance: 86 },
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
    { eventDate: '2020-06-17', title: '环评报告书全文公示', targetType: 'line', sourceUrl: 'https://www.sohu.com/a/334983339_114988' },
    { eventDate: '2020-09-10', title: '可行性研究报告批复', description: '纳入当年北京市政府重点工程计划。', targetType: 'line', sourceUrl: 'https://xinwen.bjd.com.cn/content/s5f5a10dce4b0dd63db4b3d24.html' },
    { eventDate: '2021-06-14', title: '核心区站进场施工', targetType: 'station', targetId: 'hexinqu', sourceUrl: 'https://zdb.beijing.gov.cn/zdxmjs/gdjtjs/202504/t20250401_4051485.html' },
    { eventDate: '2021-07-26', title: '光华路站开工建设', targetType: 'station', targetId: 'guanghualu', sourceUrl: 'https://zdb.beijing.gov.cn/zdxmjs/gdjtjs/202504/t20250401_4051485.html' },
    { eventDate: '2025-08-01', title: '线路一体化规划方案公示', description: '核心区站工程名改为景辉街站，北京东站工程名改为茂兴西路站。', targetType: 'line', sourceUrl: 'https://m.bjnews.com.cn/detail/1754039834129672.html' },
    { eventDate: '2026-04-16', title: '广渠东路车辆段完成净地移交', description: '房屋征收与净地移交圆满完成，全面转入施工阶段。', targetType: 'depot', targetId: 'd_guangqudonglu', sourceUrl: 'http://www.bjchy.gov.cn/dynamic/news/4028805a9d486e5c019da8d7e8074bee.html' },
  ],
};
