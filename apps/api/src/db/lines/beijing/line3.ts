import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// 北京地铁 3号线：东四十条—东坝北，10 座车站，右侧行车。
// 站序按官网 lineStations（自西向东：东四十条→东坝北）；官方上行开往东坝北（up: 'dongbabei'），
// 下行开往东四十条（down: 'dongsishitiao'），见 BEIJING-DIRECTION-AUDIT（◎ 官网东坝北设施标注）。
// 面对画布左→右站序，东行（上行）居图下股，故 upRail = 'bottom'。
// 配线逐站对照 .cankao/MTR2.8.0.pdf 有色正线 + 接触黑色股道核定（裁片见 tmp/l3_*.png）：
// 东四十条站西剪刀渡线+双股尽头尾轨；工体站西 3/17 联络线（近站）及中央单存车（远端车挡+接上行道岔）；
// 朝阳公园站东 3/14 联络线；朝阳站站西单渡线；东坝南站东中央单存车（远端车挡+接下行道岔）；
// 东坝北双岛四线（3号线外股、12号线内股）站东双股尽头尾轨、站西跨 12 号线联络、东坝车辆段北环双引线接轨。
const data: LineDataInput = {
  topology: 'linear',
  directions: { up: 'dongbabei', down: 'dongsishitiao', upRail: 'bottom' },
  stations: [
    {
      id: 'dongsishitiao',
      name: '东四十条',
      status: '运营中',
      platformType: 'side',
      transferLines: ['2号线'],
      note: '2024-12-15 启用；地下侧式站台（MTR 图：两股正线在外、两座站台在内相对）；1971 年随 2 号线预留建设，改造后启用；与 2 号线通道换乘',
    },
    {
      id: 'gongrentiyuchang',
      name: '工人体育场',
      status: '运营中',
      platformType: 'island',
      transferLines: ['17号线'],
      note: '2024-12-15 开通；地下岛式站台；换乘 17 号线；站西中央单存车线及通往 17 号线联络线',
    },
    {
      id: 'tuanjiehu',
      name: '团结湖',
      status: '运营中',
      platformType: 'island',
      transferLines: ['10号线'],
      note: '2024-12-15 开通；地下岛式站台；换乘 10 号线',
    },
    {
      id: 'chaoyanggongyuan',
      name: '朝阳公园',
      status: '运营中',
      platformType: 'island',
      transferLines: ['14号线'],
      note: '2024-12-15 开通；地下岛式站台；换乘 14 号线；站东通往 14 号线联络线',
    },
    {
      id: 'shifoying',
      name: '石佛营',
      status: '运营中',
      platformType: 'side',
      transferLines: [],
      note: '2024-12-15 开通；地下侧式站台（MTR 图：两股正线在外、两座站台在内相对）',
    },
    {
      id: 'chaoyangzhan',
      name: '朝阳站',
      status: '运营中',
      platformType: 'island',
      transferLines: [],
      note: '2024-12-15 开通；地下岛式站台；与国铁北京朝阳站、市郊铁路东北环线出站换乘；站西单渡线',
    },
    {
      id: 'yaojiayuan',
      name: '姚家园',
      status: '运营中',
      platformType: 'island',
      transferLines: [],
      note: '2024-12-15 开通；地下岛式站台',
    },
    {
      id: 'dongbanan',
      name: '东坝南',
      status: '运营中',
      platformType: 'island',
      transferLines: [],
      note: '2024-12-15 开通；地下岛式站台；站东中央单存车线',
    },
    {
      id: 'dongba',
      name: '东坝',
      status: '运营中',
      platformType: 'island',
      transferLines: [],
      note: '2024-12-15 开通；地下岛式站台',
    },
    {
      id: 'dongbabei',
      name: '东坝北',
      status: '运营中',
      platformType: 'double-island-4',
      transferLines: ['12号线'],
      note: '2024-12-15 开通；地下双岛四线（3 号线外股、12 号线内股），与 12 号线同台换乘；3 号线一期东端终点，站东双股尽头尾轨；东坝车辆段接轨',
    },
  ],
  segments: [
    ...buildDoubleSegments([
      ['dongsishitiao', 'gongrentiyuchang', '运营中', 100],
      ['gongrentiyuchang', 'tuanjiehu', '运营中', 100],
      ['tuanjiehu', 'chaoyanggongyuan', '运营中', 100],
      ['chaoyanggongyuan', 'shifoying', '运营中', 100],
      ['shifoying', 'chaoyangzhan', '运营中', 100],
      ['chaoyangzhan', 'yaojiayuan', '运营中', 100],
      ['yaojiayuan', 'dongbanan', '运营中', 100],
      ['dongbanan', 'dongba', '运营中', 100],
      ['dongba', 'dongbabei', '运营中', 100],
    ]),
  ],
  facilities: [
    // 东四十条：站西剪刀渡线 + 双股尽头尾轨（MTR 黑色 X 于 (4317,4912)，尾轨车挡于 x4284）
    {
      id: 'fac_c_dongsishitiao_w',
      kind: 'crossover',
      stationId: 'dongsishitiao',
      side: 'west',
      order: 0,
      crossoverType: 'scissors',
      note: '东四十条站西交叉渡线，MTR2.8.0 局部放大可核',
    },
    {
      id: 'fac_tail_dongsishitiao_w',
      kind: 'tail-track',
      stationId: 'dongsishitiao',
      side: 'west',
      order: 1,
      trackCount: 2,
      length: 68,
      hasBufferStop: true,
      note: '站后双股折返尾轨，尽头车挡',
    },
    // 工人体育场：站西 3/17 联络线（近站）+ 中央单存车（近端双向接轨、远端车挡+接上行道岔）
    {
      id: 'sid_gongrentiyuchang_17',
      kind: 'siding',
      stationId: 'gongrentiyuchang',
      side: 'west',
      order: 0,
      fromTrack: 'down',
      direction: 'out-down',
      facing: 'toward-station',
      sidingType: 'connecting',
      length: 48,
      label: '17号线联络线',
      targetLineName: '17号线',
      note: '工体站西上行（图下股）正线引出通往 17 号线的联络线，位于存车线与站台之间（MTR 黑色斜线自 (4467,4918) 向东南接 17 号线走廊）',
    },
    {
      id: 'ct_gongrentiyuchang_w',
      kind: 'center-track',
      stationId: 'gongrentiyuchang',
      side: 'west',
      order: 1,
      trackLayout: 'single-stub',
      connectFrom: 'both',
      length: 66,
      note: '工体站西中央单股存车线（东端双向接正线，西端尽头车挡并另设道岔接上行正线）',
    },
    // 朝阳公园：站东 3/14 联络线
    {
      id: 'sid_chaoyanggongyuan_14',
      kind: 'siding',
      stationId: 'chaoyanggongyuan',
      side: 'east',
      order: 0,
      fromTrack: 'up',
      direction: 'out-up',
      facing: 'toward-station',
      sidingType: 'connecting',
      length: 48,
      label: '14号线联络线',
      targetLineName: '14号线',
      note: '朝阳公园站东下行（图上股）正线引出通往 14 号线的联络线（MTR 黑色斜线自 (4764,4910) 向西北接 14 号线）',
    },
    // 朝阳站：站西单渡线（展开图面 \，up-down）
    {
      id: 'fac_c_chaoyangzhan_w',
      kind: 'crossover',
      stationId: 'chaoyangzhan',
      side: 'west',
      order: 0,
      crossoverType: 'up-down',
      note: '朝阳站站西单渡线（MTR 于站台南侧 (4964,4801)-(4967,4798)，展开后为 up-down）',
    },
    // 东坝南：站东中央单存车（近端双向接轨、远端车挡+接下行道岔）
    {
      id: 'ct_dongbanan_e',
      kind: 'center-track',
      stationId: 'dongbanan',
      side: 'east',
      order: 0,
      trackLayout: 'single-stub',
      connectFrom: 'both',
      length: 66,
      note: '东坝南站东中央单股存车线（南端双向接正线，北端尽头车挡并另设道岔接下行正线）',
    },
    // 东坝北：站西跨 12 号线联络 + 站东双股尽头尾轨
    {
      id: 'fac_sid_dongbabei_w_12',
      kind: 'siding',
      stationId: 'dongbabei',
      side: 'west',
      order: 0,
      fromTrack: 'up',
      direction: 'out-up',
      facing: 'away-from-station',
      sidingType: 'connecting',
      length: 42,
      label: '12号线联络线',
      targetLineName: '12号线',
      note: '东坝北站西与 12 号线内股跨线联络（MTR 西咽喉剪刀接 3 号线上股与 12 号线上股）',
    },
    {
      id: 'fac_tail_dongbaobei_e',
      kind: 'tail-track',
      stationId: 'dongbabei',
      side: 'east',
      order: 1,
      trackCount: 2,
      length: 68,
      hasBufferStop: true,
      note: '站东双股尽头尾轨（MTR 车挡于 (5439,4424)/(5425,4441)），预留延伸条件',
    },
  ],
  depots: [
    {
      id: 'd_dongba',
      name: '东坝车辆段',
      status: '运营中',
      note: '3 号线与 12 号线共享车辆基地；MTR 北环双引线自东坝北站东咽喉接轨（内引线尽头车挡+道岔接上股、外引线剪刀接下股），另含通往 3 号线拟建延伸的预留联络线；西咽喉另有单引线待核',
      anchor: {
        type: 'station',
        stationId: 'dongbabei',
        side: 'east',
        leadType: 'double',
        ySide: 'up',
        yDistance: 90,
      },
    },
  ],
  customTracks: [
    // 工体站西存车线远端车挡前连接上行（图下股）正线的道岔
    // 存车线 order 1：近端接轨 dx -189、本体 -207..-273，道岔落在远端车挡（-273）前
    {
      id: 'ct_gtc_w_up_turnout',
      status: '运营中',
      note: '工体站西存车线远端连接上行正线的道岔',
      points: [
        { stationId: 'gongrentiyuchang', dx: -255, trackSlot: 0 },
        { stationId: 'gongrentiyuchang', dx: -271, trackSlot: 1 },
      ],
    },
    // 东坝南站东存车线远端车挡前连接下行（图上股）正线的道岔
    {
      id: 'ct_dbn_e_down_turnout',
      status: '运营中',
      note: '东坝南站东存车线远端连接下行正线的道岔',
      points: [
        { stationId: 'dongbanan', dx: 102, trackSlot: 0 },
        { stationId: 'dongbanan', dx: 118, trackSlot: -1 },
      ],
    },
  ],
};

export const beijingLine3: SeedLine = {
  cityCode: 'beijing',
  code: 'line3',
  name: '3号线',
  lineColor: '#C8102E',
  logoUrl: null,
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(data),
  milestones: [
    {
      eventDate: '2024-12-15',
      title: '3号线一期开通试运营',
      description: '东四十条至东坝北段 10 座车站开通试运营。',
      targetType: 'line',
      sourceUrl: 'https://peking.bjd.com.cn/content/s675d47cee4b06b0a56243b3e.html',
    },
    {
      eventDate: '2024-12-15',
      title: '东四十条站启用并换乘2号线',
      description: '1971 年预留站改造完成启用，与 2 号线通道换乘。',
      targetType: 'station',
      targetId: 'dongsishitiao',
      sourceUrl: 'https://peking.bjd.com.cn/content/s675d47cee4b06b0a56243b3e.html',
    },
    {
      eventDate: '2024-12-15',
      title: '东坝北站与12号线同台换乘启用',
      description: '随 3 号线一期开通，东坝北双岛四线站与 12 号线同台换乘启用。',
      targetType: 'station',
      targetId: 'dongbabei',
      sourceUrl: 'https://fgw.beijing.gov.cn/gzdt/fgzs/gzdt/202412/t20241218_3968202.htm',
    },
  ],
};
