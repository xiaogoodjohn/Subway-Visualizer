import { type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// 22 号线（平谷线）为市域快线。左侧行车为维基管庄站楼层表与站线配置图交叉推定，
// 「岛式站台左侧开门」不能推出左侧行车；运营方口径未公布，方向与 upRail 仍待证。
// 站序自西向东；暂按东行下行居图上股、西行上行居图下股，upRail = 'bottom'。
const beijingLine22Data: LineDataInput = {
  topology: 'linear',
  directions: { up: 'dongdaqiao', down: 'pinggu', upRail: 'bottom' },
  stations: [
    { id: 'dongdaqiao', name: '东大桥', status: '主体结构封顶', transferLines: ['6号线', '17号线', '28号线'], note: '换乘 6号线 17号线；28号线在建。不在 2026 年开通范围，预计 2029 年' },
    { id: 'jintaixizhao', name: '金台夕照', status: '主体结构封顶', transferLines: ['10号线', '28号线'], note: '工程名京广桥；换乘 10号线，28号线在建。与 10 号线换乘通道未实质动工，预计 2029 年' },
    { id: 'hongmiao', name: '红庙', status: '试运行', transferLines: ['14号线'], note: '换乘 14号线（T型换乘同步开通）；2026 年首开区段（红庙—平谷）西端起点，站西设初期折返渡线' },
    { id: 'ciyunsi', name: '慈云寺', status: '试运行', note: '工程名慈云寺桥，2026-09-21 定名慈云寺' },
    { id: 'ganluyuan', name: '甘露园', status: '试运行', note: '四线岛式越行站：中间两线为正线停靠，南北两侧设快车越行线' },
    { id: 'dingfuzhuang', name: '定福庄', status: '试运行' },
    { id: 'guanzhuang', name: '管庄', status: '试运行', platformType: 'stacked', stackedUpperRail: 'bottom', stackedFloorLabels: ['-2F', '-3F'], transferLines: ['八通线'], note: '换乘八通线；2023-12-12 朝阳段首座主体结构封顶；地下三层四线叠落岛式越行站（B2 上行、B3 下行），每层各设正线与越行线；预留与市郊铁路通密线联络条件' },
    { id: 'yongshun', name: '永顺', status: '试运行', platformType: 'stacked', stackedUpperRail: 'top', stackedFloorLabels: ['-2F', '-3F'], note: '地下双层叠落侧式站台，B2、B3 各一股道一侧式站台' },
    { id: 'yunheshangwuqu', name: '运河商务区', status: '试运行', transferLines: ['6号线'], note: '工程名通州北关；换乘 6号线。站西侧设折返线' },
    { id: 'furongxilu', name: '芙蓉西路', status: '试运行', note: '四线岛式越行站，正线两侧设快车越行线' },
    { id: 'beiyunhedong', name: '北运河东', status: '试运行', transferLines: ['6号线', 'M101线'], note: '工程名城市副中心站；换乘 6号线与在建 M101线，并接驳国铁北京通州站' },
    { id: 'luyuan', name: '潞源', status: '试运行' },
    { id: 'luyuandong', name: '潞源东', status: '试运行' },
    { id: 'yanjiao', name: '燕郊', status: '试运行', note: '河北省三河市；四线岛式越行站，中间两线停靠、东西两侧设快车越行线' },
    { id: 'shenweidajie', name: '神威大街', status: '试运行', note: '河北省三河市' },
    { id: 'chaobaidajie', name: '潮白大街', status: '试运行', note: '河北省三河市' },
    { id: 'gaolou', name: '高楼', status: '试运行', note: '河北省三河市；自此由地下转为高架' },
    { id: 'qixinzhuang', name: '齐心庄', status: '试运行', platformType: 'double-island-4', note: '高架双岛四线；外侧两股东端汇回正线、西端设尽端车挡并经道岔衔接正线，预留远期 23 号线/三河北支线接轨条件' },
    { id: 'mafangwuliugang', name: '马坊物流港', status: '试运行', platformType: 'double-island-4', note: '高架双岛四线待避站，外侧待避线两端回接正线' },
    { id: 'machangying', name: '马昌营', status: '试运行', platformType: 'side', note: '高架侧式站台；征求意见稿曾名农业中关村，2026-09-21 定名马昌营' },
    { id: 'guononggang', name: '国农港', status: '试运行', platformType: 'stacked', stackedUpperRail: 'bottom', stackedFloorLabels: ['上层', '下层'], note: '工程名农业创新港；地下双层叠落岛式越行站，上层往马昌营、下层往平谷，每层各设正线与越行线' },
    { id: 'pinggu', name: '平谷', status: '试运行', note: '东端终点站，站前设交叉渡线、站后设双股尽头折返线，预留向东延伸条件' },
  ],
  segments: [
    ...buildDoubleSegments([
      ['dongdaqiao', 'jintaixizhao', '主体结构封顶', 52],
      ['jintaixizhao', 'hongmiao', '主体结构封顶', 52],
      ['hongmiao', 'ciyunsi', '试运行', 92],
      ['ciyunsi', 'ganluyuan', '试运行', 92],
      ['ganluyuan', 'dingfuzhuang', '试运行', 92],
      ['dingfuzhuang', 'guanzhuang', '试运行', 92],
      ['guanzhuang', 'yongshun', '试运行', 92],
      ['yongshun', 'yunheshangwuqu', '试运行', 92],
      ['yunheshangwuqu', 'furongxilu', '试运行', 92],
      ['furongxilu', 'beiyunhedong', '试运行', 92],
      ['beiyunhedong', 'luyuan', '试运行', 92],
      ['luyuan', 'luyuandong', '试运行', 92],
      ['luyuandong', 'yanjiao', '试运行', 92],
      ['yanjiao', 'shenweidajie', '试运行', 92],
      ['shenweidajie', 'chaobaidajie', '试运行', 92],
      ['chaobaidajie', 'gaolou', '试运行', 92],
      ['gaolou', 'qixinzhuang', '试运行', 92],
      ['qixinzhuang', 'mafangwuliugang', '试运行', 92],
      ['mafangwuliugang', 'machangying', '试运行', 92],
      ['machangying', 'guononggang', '试运行', 92],
      ['guononggang', 'pinggu', '试运行', 92],
    ]),
  ],
  facilities: [
    // 东大桥站后折返：环评「起点~东大桥站（含站后折返线及预留工程）」，渡线段 540m 双岔线明挖，预留区间 1700m。
    { id: 'ct_dongdaqiao_w', kind: 'center-track', stationId: 'dongdaqiao', side: 'west', order: 0, trackLayout: 'double-stub', hasScissors: true, length: 90, status: '主体结构封顶', note: '东大桥站后折返线，沿朝阳门外大街向西，兼预留远期北线延伸条件' },
    // 红庙站西侧初期折返渡线，支撑 2026 年红庙—平谷首开段折返。
    { id: 'c_hongmiao_w', kind: 'crossover', stationId: 'hongmiao', side: 'west', order: 0, crossoverType: 'up-down', status: '试运行', note: '红庙站西侧初期折返渡线，支撑红庙—平谷首开段独立运营（具体朝向按示意绘）' },
    // 越行站：正线两侧设快车越行线，两端回接。
    { id: 'pl_ganluyuan', kind: 'passing-loop', stationId: 'ganluyuan', side: 'east', order: 0, sides: 'both', length: 76, status: '试运行', note: '甘露园快车越行线' },
    { id: 'pl_guanzhuang', kind: 'passing-loop', stationId: 'guanzhuang', side: 'east', order: 0, sides: 'both', length: 76, status: '试运行', note: '管庄叠落四线越行线' },
    // 运河商务区（通州北关）站西折返线，据轨道安装工程招标范围。
    { id: 'ct_yunheshangwuqu_w', kind: 'center-track', stationId: 'yunheshangwuqu', side: 'west', order: 0, trackLayout: 'double-stub', hasScissors: true, length: 78, status: '试运行', note: '运河商务区站西折返线' },
    { id: 'pl_furongxilu', kind: 'passing-loop', stationId: 'furongxilu', side: 'east', order: 0, sides: 'both', length: 76, status: '试运行', note: '芙蓉西路快车越行线' },
    // 潞源东站东侧（潮白河西侧）区间渡线，据 2021 北京段环评表 2.1-5。
    { id: 'c_luyuandong_e', kind: 'crossover', stationId: 'luyuandong', side: 'east', order: 0, crossoverType: 'up-down', status: '试运行', note: '潞源东站东侧（潮白河西侧）区间渡线，据 2021 北京段环评表 2.1-5（具体型式按示意绘）' },
    { id: 'pl_yanjiao', kind: 'passing-loop', stationId: 'yanjiao', side: 'east', order: 0, sides: 'both', length: 76, status: '试运行', note: '燕郊快车越行线' },
    { id: 'pl_qixinzhuang', kind: 'passing-loop', stationId: 'qixinzhuang', side: 'east', order: 0, sides: 'both', length: 76, status: '试运行', note: '齐心庄外侧股道（尽端式，示意图按越行线表达）' },
    { id: 'pl_mafangwuliugang', kind: 'passing-loop', stationId: 'mafangwuliugang', side: 'east', order: 0, sides: 'both', length: 76, status: '试运行', note: '马坊物流港待避线' },
    { id: 'pl_guononggang', kind: 'passing-loop', stationId: 'guononggang', side: 'east', order: 0, sides: 'both', length: 76, status: '试运行', note: '国农港叠落双层四线越行线' },
    // 平谷站站前交叉渡线及站后双股尽头折返线。
    { id: 'c_pinggu_w', kind: 'crossover', stationId: 'pinggu', side: 'west', order: 0, crossoverType: 'scissors', status: '试运行', note: '平谷站站前交叉渡线，配合站后双股尽头尾轨满足终点全自动折返' },
    { id: 'tail_pinggu', kind: 'tail-track', stationId: 'pinggu', side: 'east', order: 0, trackCount: 2, length: 72, hasBufferStop: true, status: '试运行', note: '平谷站站后折返线' },
  ],
  depots: [
    {
      id: 'd_pingfang',
      name: '平房停车场',
      status: '试运行',
      note: '朝阳区东五环外，占地约 17 公顷；出入场线为地下线，自定福庄站后引出，长度约 2.6 公里（2021 年北京段环评）',
      anchor: { type: 'station', stationId: 'dingfuzhuang', side: 'east', leadType: 'double', ySide: 'down', leadLength: 56, yDistance: 86 },
    },
    {
      id: 'd_yanjiao',
      name: '燕郊车辆综合维修基地',
      status: '试运行',
      note: '河北省三河市燕郊镇张营村，占地约 83 公顷，纳入河北段环评；出入段线呈人字形接入潞源东—燕郊区间（燕郊站西侧）。具体咽喉道岔待核',
      anchor: { type: 'station', stationId: 'luyuandong', side: 'east', leadType: 'double', ySide: 'down', leadLength: 56, yDistance: 86 },
    },
  ],
  customTracks: [],
};

export const beijingLine22: SeedLine = {
  cityCode: 'beijing',
  code: 'line22',
  name: '22号线（平谷线）',
  lineColor: '#f4c1ca',
  backgroundUrl: null,
  published: true,
  data: beijingLine22Data,
  milestones: [
    { eventDate: '2016-12-24', title: '徐辛庄至平谷段首次开工', description: '原方案西起东风北桥，全长 74 公里设 12 站。', targetType: 'line', sourceUrl: 'https://zdb.beijing.gov.cn/zdxmjs/gdjtjs/202504/t20250401_4051311.html' },
    { eventDate: '2019-12-05', title: '二期规划调整批复', description: '国家发改委批复调整方案，走向与设站改为经城市副中心的现方案。', targetType: 'line', sourceUrl: 'https://zdb.beijing.gov.cn/zdxmjs/gdjtjs/202504/t20250401_4051311.html' },
    { eventDate: '2020-04-28', title: '马坊至马昌营段复工', description: '平谷段方案稳定区段率先复工。', targetType: 'station', targetId: 'machangying', sourceUrl: 'https://zdb.beijing.gov.cn/zdxmjs/gdjtjs/202504/t20250401_4051311.html' },
    { eventDate: '2021-06-26', title: '河北三河段正式开工', description: '京冀首条跨省域地铁河北段推进现场会举行并开工。', targetType: 'station', targetId: 'yanjiao', sourceUrl: 'http://he.people.com.cn/n2/2021/0627/c192235-34796288.html' },
    { eventDate: '2023-12-12', title: '管庄站主体结构封顶', description: '22 号线朝阳段首座地下车站实现主体结构封顶。', targetType: 'station', targetId: 'guanzhuang', sourceUrl: 'http://bj.people.com.cn/n2/2023/1212/c14540-40675501.html' },
    { eventDate: '2024-05-11', title: '线路一体化规划方案公示', description: '全长约 82 公里设 22 站；车辆基地由高楼镇调整至燕郊镇。', targetType: 'depot', targetId: 'd_yanjiao', sourceUrl: 'https://zdb.beijing.gov.cn/zdxmjs/gdjtjs/202504/t20250401_4051311.html' },
    { eventDate: '2025-08-13', title: '委托运营中标结果公示', description: '北京市轨道交通运营管理有限公司承担 22 号线委托运营。', targetType: 'line', sourceUrl: 'http://bj.people.com.cn/n2/2026/0825/c14540-41677015.html' },
    { eventDate: '2026-07-20', title: '河北段站名公布', description: '燕郊南站复名燕郊站，其余站名不变。', targetType: 'station', targetId: 'yanjiao', sourceUrl: 'https://eu.36kr.com/zh/p/3995279734116224' },
    { eventDate: '2026-08-25', title: '红庙至平谷空载试运行', description: '京冀首条跨省域地铁启动空载试运行，最高时速 160 公里。', targetType: 'line', sourceUrl: 'http://bj.people.com.cn/n2/2026/0825/c14540-41677015.html' },
    { eventDate: '2026-09-21', title: '北京段站名公布', description: '慈云寺桥站定名慈云寺站，农业中关村站复名马昌营站。', targetType: 'station', targetId: 'ciyunsi', sourceUrl: 'https://eu.36kr.com/zh/p/3995279734116224' },
  ],
};
