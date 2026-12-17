import { type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// 22 号线（平谷线）为市域快线。红庙—平谷段 20 站于 2026-08-25 起空载试运行，
// 截至 2026-12-17 仍处跑图阶段、尚未正式开通；东大桥—红庙剩余段在建。
// 运营方尚未公布上下行口径，方向与 upRail 仍待证；站序自西向东，暂沿用
// up = 东大桥、down = 平谷、upRail = 'bottom'（左侧行车示意），叠落站层向亦为示意，以运营方公告为准。
const beijingLine22Data: LineDataInput = {
  topology: 'linear',
  directions: { up: 'dongdaqiao', down: 'pinggu', upRail: 'bottom' },
  stations: [
    { id: 'dongdaqiao', name: '东大桥', status: '主体结构封顶', transferLines: ['6号线', '17号线', '28号线'], note: '换乘既有 6号线、17号线与在建 28号线；22号线站体位于28号线下方，不在 2026 年开通范围，预计随28号线于 2029 年左右建成' },
    { id: 'jintaixizhao', name: '金台夕照', status: '主体结构封顶', transferLines: ['10号线', '28号线'], note: '工程名京广桥；换乘 10号线，28号线在建；不在 2026 年开通范围，与 10 号线换乘通道尚未实质动工，预计随28号线于 2029 年左右启用' },
    { id: 'hongmiao', name: '红庙', status: '试运行', transferLines: ['14号线'], note: '换乘 14号线（红庙站与22号线同步开通、站内换乘）；2026 年首开段（红庙—平谷）西端起点，站西设初期折返单渡线（示意）' },
    { id: 'ciyunsi', name: '慈云寺', status: '试运行', note: '工程名慈云寺桥；2026-09-22 北京市规自委公告定名慈云寺' },
    { id: 'ganluyuan', name: '甘露园', status: '试运行', note: '地下单岛四线越行站：中间两股为正线停靠，外侧两股为快车越行线，两端回接正线' },
    { id: 'dingfuzhuang', name: '定福庄', status: '试运行', note: '平房停车场出入场线自本站后（东侧）引出' },
    { id: 'guanzhuang', name: '管庄', status: '试运行', platformType: 'stacked', stackedUpperRail: 'bottom', stackedFloorLabels: ['-2F', '-3F'], transferLines: ['八通线'], note: '换乘八通线（1号线八通线）；2023-12-12 朝阳段首座主体结构封顶；地下三层四线叠落岛式越行站，每层各设正线与越行线，-2F/-3F 层向对应待运营方口径；预留与市郊铁路通密线联络条件' },
    { id: 'yongshun', name: '永顺', status: '试运行', platformType: 'stacked', stackedUpperRail: 'top', stackedFloorLabels: ['-2F', '-3F'], note: '地下三层叠落侧式站台（-2F/-3F 各一股道一侧式站台）；层向对应待运营方口径' },
    { id: 'yunheshangwuqu', name: '运河商务区', status: '试运行', transferLines: ['6号线'], note: '工程名北关（原通州北关站，6号线车站2026年更名运河商务区）；与 6号线 T型节点及通厅换乘；站西侧设折返线' },
    { id: 'furongxilu', name: '芙蓉西路', status: '试运行', note: '工程名运河商务区（旧称）；地下单岛四线越行站，正线外侧两股为快车越行线；2026-09-22 公告定名芙蓉西路' },
    { id: 'beiyunhedong', name: '北运河东', status: '试运行', transferLines: ['6号线', 'M101线'], note: '工程名城市副中心站；换乘 6号线及在建 M101线，接驳国铁北京通州站（京唐城际）；2021 北京段环评“地下两层岛式”' },
    { id: 'luyuan', name: '潞源', status: '试运行', note: '工程名政务中心；2026-09-22 公告定名潞源' },
    { id: 'luyuandong', name: '潞源东', status: '试运行', note: '工程名政务中心东；2026-09-22 公告定名潞源东；站东区间（潮白河西侧）设渡线' },
    { id: 'yanjiao', name: '燕郊', status: '试运行', note: '河北省三河市；四线岛式越行站（中间两股停靠、外侧两股快车越行）；2026-07 河北段站名公告定名燕郊' },
    { id: 'shenweidajie', name: '神威大街', status: '试运行', note: '河北省三河市；2026-07 河北段站名公告定名' },
    { id: 'chaobaidajie', name: '潮白大街', status: '试运行', note: '河北省三河市；2026-07 河北段站名公告定名' },
    { id: 'gaolou', name: '高楼', status: '试运行', note: '河北省三河市；地下站，出站后线路由地下转为高架往齐心庄；2026-07 公告定名' },
    { id: 'qixinzhuang', name: '齐心庄', status: '试运行', platformType: 'double-island-4', note: '高架双岛四线（河北段唯一高架站，长186米）；外侧两股按通过式股道示意，具体配线待河北段环评核实；预留向东延伸支线条件' },
    { id: 'mafangwuliugang', name: '马坊物流港', status: '试运行', platformType: 'double-island-4', note: '高架二层双岛四线待避站（鱼腹型，长186米，站台宽约10米）；外侧两股待避线两端回接正线；2026-09-22 公告定名' },
    { id: 'machangying', name: '马昌营', status: '试运行', platformType: 'side', note: '高架两层侧式站台（单侧站台宽约8米）；2026-06 命名预案曾拟农业中关村，2026-09-22 公告复名马昌营' },
    { id: 'guononggang', name: '国农港', status: '试运行', platformType: 'island', note: '工程名农业创新港（2024-05-11 一体化规划新增站，位于马昌营—平谷之间鲁各庄村北）；地下两层岛式车站（长280米、宽21.5米，设3个出入口）；非越行/待避站；2026-09-22 公告定名国农港' },
    { id: 'pinggu', name: '平谷', status: '试运行', note: '东端终点站；地下两层岛式车站（全长493.8米），站前设交叉渡线，站后按双股尽头折返尾轨示意（股数/车挡细部待核）；预留向东延伸条件；2023-12-12 主体结构封顶' },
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
    { id: 'ct_dongdaqiao_w', kind: 'center-track', stationId: 'dongdaqiao', side: 'west', order: 0, trackLayout: 'double-stub', hasScissors: true, length: 90, status: '主体结构封顶', note: '东大桥站后折返线及预留工程，沿朝阳门外大街向西，兼预留远期北线延伸条件（2021 北京段环评：预留区间 1700m、渡线段 540m 双岔线明挖；图示长度示意）' },
    // 红庙站西侧初期折返渡线，支撑 2026 年红庙—平谷首开段折返（非环评内容，型式与朝向按示意绘）。
    { id: 'c_hongmiao_w', kind: 'crossover', stationId: 'hongmiao', side: 'west', order: 0, crossoverType: 'up-down', status: '试运行', note: '红庙站西侧初期折返单渡线，支撑红庙—平谷首开段独立折返（型式与朝向按示意绘）' },
    // 越行站：正线两侧设快车越行线，两端回接。
    { id: 'pl_ganluyuan', kind: 'passing-loop', stationId: 'ganluyuan', side: 'east', order: 0, sides: 'both', length: 76, status: '试运行', note: '甘露园站快车越行线（地下单岛四线，外侧两股，两端回接正线；2021 北京段环评）' },
    { id: 'pl_guanzhuang', kind: 'passing-loop', stationId: 'guanzhuang', side: 'east', order: 0, sides: 'both', length: 76, status: '试运行', note: '管庄站叠落四线越行线（-2F/-3F 每层各设正线与越行线；示意图展开表达）' },
    // 运河商务区（原北关/通州北关）站西折返段，据轨道安装工程招标范围。
    { id: 'ct_yunheshangwuqu_w', kind: 'center-track', stationId: 'yunheshangwuqu', side: 'west', order: 0, trackLayout: 'double-stub', hasScissors: true, length: 78, status: '试运行', note: '运河商务区站西侧折返段（轨道安装工程二标招标范围；双股尽头与渡线型式按示意绘）' },
    { id: 'pl_furongxilu', kind: 'passing-loop', stationId: 'furongxilu', side: 'east', order: 0, sides: 'both', length: 76, status: '试运行', note: '芙蓉西路站快车越行线（地下单岛四线，外侧两股，两端回接正线；2021 北京段环评旧称运河商务区站）' },
    // 潞源东站东侧（潮白河西侧）区间渡线，据 2021 北京段环评表 2.1-5。
    { id: 'c_luyuandong_e', kind: 'crossover', stationId: 'luyuandong', side: 'east', order: 0, crossoverType: 'up-down', status: '试运行', note: '潞源东站东侧（潮白河西侧）区间渡线，据 2021 北京段环评表 2.1-5（具体型式按示意绘）' },
    { id: 'pl_yanjiao', kind: 'passing-loop', stationId: 'yanjiao', side: 'east', order: 0, sides: 'both', length: 76, status: '试运行', note: '燕郊站快车越行线（四线岛式越行站，外侧两股，两端回接正线）' },
    { id: 'pl_qixinzhuang', kind: 'passing-loop', stationId: 'qixinzhuang', side: 'east', order: 0, sides: 'both', length: 76, status: '试运行', note: '齐心庄站外侧股道（高架双岛四线按通过式示意；具体配线待河北段环评核实）' },
    { id: 'pl_mafangwuliugang', kind: 'passing-loop', stationId: 'mafangwuliugang', side: 'east', order: 0, sides: 'both', length: 76, status: '试运行', note: '马坊物流港站待避线（高架双岛四线外侧两股，两端回接正线）' },
    // 平谷站站前交叉渡线及站后双股尽头折返线。
    { id: 'c_pinggu_w', kind: 'crossover', stationId: 'pinggu', side: 'west', order: 0, crossoverType: 'scissors', status: '试运行', note: '平谷站站前交叉渡线（已确认设交叉渡线；具体位置按站前示意）' },
    { id: 'tail_pinggu', kind: 'tail-track', stationId: 'pinggu', side: 'east', order: 0, trackCount: 2, length: 72, hasBufferStop: true, status: '试运行', note: '平谷站站后双股折返尾轨（股数/车挡细部待核，按双股尽头示意）' },
  ],
  depots: [
    {
      id: 'd_pingfang',
      name: '平房停车场',
      status: '试运行',
      note: '朝阳区平房乡（常营公园以西，定福庄路以东、幺家店路以北、姚家园路以南），占地约 17 公顷；出入场线为地下线，自定福庄站后引出，长约 2.6 公里（2021 北京段环评）；2026-02 运用库等主体结构封顶，可同时容纳 24 列列车',
      anchor: { type: 'station', stationId: 'dingfuzhuang', side: 'east', leadType: 'double', ySide: 'down', leadLength: 56, yDistance: 86 },
    },
    {
      id: 'd_yanjiao',
      name: '燕郊车辆综合维修基地',
      status: '试运行',
      note: '河北省三河市燕郊镇张营村（燕郊站东南），用地约 68.3 公顷（2023 招标计划口径；2021 环评阶段约 83 公顷）；出入线自区间正线不同位置沿迎宾南路、康城大街呈人字形汇入，含三段单线盾构约 3680m 及明挖段约 938m；示意图按站东双引线概括，咽喉道岔待核',
      anchor: { type: 'station', stationId: 'yanjiao', side: 'east', leadType: 'double', ySide: 'down', leadLength: 56, yDistance: 86 },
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
    { eventDate: '2016-12-23', title: '徐辛庄至平谷段开工', description: '原方案西起东风北桥，全长约 74 公里设 12 站；后因规划调整暂停。', targetType: 'line', sourceUrl: 'https://www.chinanews.com.cn/m/gn/2016/12-23/8103327.shtml' },
    { eventDate: '2019-12-05', title: '二期规划调整获批', description: '发改基础〔2019〕1904号：22号线调整为东大桥—平谷，78.6 公里、20 站。', targetType: 'line', sourceUrl: 'https://news.sina.cn/2019-12-20/detail-iihnzahi8777098.d.html?vt=4' },
    { eventDate: '2020-04-01', title: '马坊至马昌营段复工', description: '2020 年 4 月复工；市重大项目办二季度通报：马-马区间已复工，主体结构完成 5%。', targetType: 'line', sourceUrl: 'https://zdb.beijing.gov.cn/zwgk/tzgg/202503/t20250320_4039913.html' },
    { eventDate: '2021-06-26', title: '河北三河段正式开工', description: '河北段约 30 公里、设 5 站，京冀首条跨省域地铁河北段开工。', targetType: 'line', sourceUrl: 'http://he.people.com.cn/n2/2021/0627/c192235-34796288.html' },
    { eventDate: '2023-12-12', title: '管庄站主体结构封顶', description: '22 号线朝阳段首座地下车站实现主体结构封顶。', targetType: 'station', targetId: 'guanzhuang', sourceUrl: 'http://bj.people.com.cn/n2/2023/1212/c14540-40675501.html' },
    { eventDate: '2023-12-12', title: '平谷站主体结构封顶', description: '地下两层岛式终点站，全长 493.8 米，平谷段首座封顶地下站。', targetType: 'station', targetId: 'pinggu', sourceUrl: 'http://bj.people.com.cn/n2/2023/1212/c14540-40675501.html' },
    { eventDate: '2024-05-11', title: '线路一体化规划方案公示', description: '全长约 82 公里、22 站，平谷区新增农业创新港站（今国农港）；车辆基地位于燕郊镇。', targetType: 'depot', targetId: 'd_yanjiao', sourceUrl: 'https://finance.sina.cn/2024-05-15/detail-inavfpxk3274174.d.html?vt=4' },
    { eventDate: '2025-08-13', title: '22号线委托运营中标', description: '北京市轨道交通运营管理有限公司承担 22 号线委托运营。', targetType: 'line', sourceUrl: 'https://www.bj.chinanews.com.cn/news/2025/0818/100196.html' },
    { eventDate: '2025-11-19', title: '河北段开始铺轨', description: '高楼—齐心庄区间首节 25 米轨排铺设，河北段进入铺轨阶段。', targetType: 'line', sourceUrl: 'https://www.stdaily.com/web/gdxw/2025-11/22/content_435979.html' },
    { eventDate: '2026-01-22', title: '2026年计划开通22号线', description: '2026 年北京市交通工作会计划开通 22 号线（红庙—平谷）。', targetType: 'line', sourceUrl: 'https://www.beijing.gov.cn/ywdt/gzdt/202601/t20260122_4455138.html' },
    { eventDate: '2026-02-02', title: '19座车站主体结构完工', description: '北京段 14 座、河北段 5 座车站主体完成；全线铺轨启动，平房停车场铺轨约 72%。', targetType: 'line', sourceUrl: 'https://xinwen.bjd.com.cn/content/s698065e6e4b0cd719e9d12d0.html' },
    { eventDate: '2026-06-04', title: '2026年建设计划明确目标', description: '22 号线（红庙—平谷）年内基本具备开通条件。', targetType: 'line', sourceUrl: 'https://www.bii.com.cn/newsInfo_8305.html' },
    { eventDate: '2026-07-28', title: '河北段站名公告', description: '燕郊、神威大街、潮白大街、高楼、齐心庄 5 站经三河市人民政府批准并公告。', targetType: 'station', targetId: 'yanjiao', sourceUrl: 'https://xxgk.san-he.gov.cn/Contentx?articleid=17983120065946624' },
    { eventDate: '2026-08-25', title: '红庙至平谷空载试运行', description: '京冀首条跨省域地铁启动空载试运行，最高时速 160 公里。', targetType: 'line', sourceUrl: 'https://www.beijing.gov.cn/fuwu/bmfw/sy/jrts/202608/t20260825_4836108.html' },
    { eventDate: '2026-09-22', title: '北京段11座站名公告', description: '慈云寺桥定名慈云寺，农业中关村复名马昌营，新增站定名国农港。', targetType: 'station', targetId: 'ciyunsi', sourceUrl: 'https://www.beijing.gov.cn/fuwu/bmfw/sy/jrts/202609/t20260924_4879057.html' },
    { eventDate: '2026-12-09', title: '进入开通前跑图阶段', description: '红庙—平谷段试运行跑图；截至报道尚未公布具体开通日期。', targetType: 'line', sourceUrl: 'https://www.bjnews.com.cn/detail/1796747528129920.html' },
  ],
};
