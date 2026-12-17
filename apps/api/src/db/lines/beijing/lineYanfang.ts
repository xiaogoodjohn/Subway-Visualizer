import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// 北京地铁 燕房线（北京市轨道交通运营管理有限公司）：燕山—阎村东，全长约 14.4 km，9 座车站，高架线，右侧行车。
// 站序按官网 lineStations（燕山→阎村东）；官方上行开往阎村东（up: 'yancundong'），下行开往燕山（down: 'yanshan'），
// 见 BEIJING-DIRECTION-AUDIT（进城为上行，官网紫草坞设施 + BJMOA 首末车表双证 ◎）。
// 面对画布左→右站序（燕山→阎村东），往图右（阎村东）行驶居图下股，故上行正线位于图下股，upRail = 'bottom'。
// 配线逐站对照 .cankao/MTR2.8.0.pdf 有色正线（PDF 实测色 0.882/0.361/0.157，tol 0.03；与房山线同色，以阎村东内/外股归属区分）
// 与接触黑色辅助线核定，并核对 tmp/MTR2.svg 的 YF线-线路/站台、layer8 辅助线及 layer61 预留文字
// （裁片 tmp/lyf_*.png，矢量 tmp/lyf_paths.json / lyf_black.json / lyf_touch.txt）：
// 燕山站西剪刀+双股尽头尾轨（车挡），站东单渡线；饶乐府站西单渡线及站西 2 处、站东 1 处规划预留道岔短岔（燕房线支线，未实施）；
// 星城站西中央单股存车线（两端双向接正线，西端车挡）；阎村站西单渡线；
// 阎村东双岛四线（燕房线外股、房山线内股），站东交叉渡线后双引线接入阎村北停车场（与房山线阎村车辆段共址，二者设联络线），
// 燕房线两股正线无站后尾轨车挡；阎村东站内两股间小交叉渡线属房山线内股，不重复建模。
const data: LineDataInput = {
  topology: 'linear',
  directions: { up: 'yancundong', down: 'yanshan', upRail: 'bottom' },
  stations: [
    {
      id: 'yanshan',
      name: '燕山',
      status: '运营中',
      platformType: 'island',
      transferLines: [],
      note: '2017-12-30 开通；西端终点，高架岛式站台；站西交叉渡线+双股尽头尾轨（车挡），站东单渡线',
    },
    {
      id: 'fangshanchengguan',
      name: '房山城关',
      status: '运营中',
      platformType: 'island',
      transferLines: [],
      note: '2017-12-30 开通；高架岛式站台；无配线',
    },
    {
      id: 'raoyuefu',
      name: '饶乐府',
      status: '运营中',
      platformType: 'island-2side-3',
      transferLines: [],
      note: '2017-12-30 开通；高架一岛一侧式站台（3 线，预留燕房线支线道床，MTR 现图按两正线及灰色预留短岔绘制）；站西单渡线（\\）及站西 2 处、站东 1 处规划预留道岔（通往燕房线支线周口店方向，未实施）',
    },
    {
      id: 'magezhuang',
      name: '马各庄',
      status: '运营中',
      platformType: 'island',
      transferLines: [],
      note: '2017-12-30 开通；高架岛式站台；无配线',
    },
    {
      id: 'dashihedong',
      name: '大石河东',
      status: '运营中',
      platformType: 'side',
      transferLines: [],
      note: '2017-12-30 开通；高架侧式站台；无配线',
    },
    {
      id: 'xingcheng',
      name: '星城',
      status: '运营中',
      platformType: 'island',
      transferLines: [],
      note: '2017-12-30 开通；高架岛式站台；站西中央单股存车线（两端双向接正线，西端车挡）',
    },
    {
      id: 'yancun',
      name: '阎村',
      status: '运营中',
      platformType: 'island',
      transferLines: [],
      note: '2017-12-30 开通；高架岛式站台；站西单渡线（\\）',
    },
    {
      id: 'zicaowu',
      name: '紫草坞',
      status: '运营中',
      platformType: 'island',
      transferLines: [],
      note: '2017-12-30 开通；高架岛式站台；无配线',
    },
    {
      id: 'yancundong',
      name: '阎村东',
      status: '运营中',
      platformType: 'double-island-4',
      transferLines: ['房山线'],
      note: '2017-12-30 开通；高架双岛四线站台（燕房线外股、房山线内股），与房山线同台换乘；站东交叉渡线后两股正线东延（无车挡）经双引线接入阎村北停车场（与房山线阎村车辆段共址合建，二者设联络线）；房山线内股两股在站台西端设尽头车挡（配线归房山线）',
    },
  ],
  segments: [
    ...buildDoubleSegments([
      ['yanshan', 'fangshanchengguan', '运营中', 100],
      ['fangshanchengguan', 'raoyuefu', '运营中', 100],
      ['raoyuefu', 'magezhuang', '运营中', 100],
      ['magezhuang', 'dashihedong', '运营中', 100],
      ['dashihedong', 'xingcheng', '运营中', 100],
      ['xingcheng', 'yancun', '运营中', 100],
      ['yancun', 'zicaowu', '运营中', 100],
      ['zicaowu', 'yancundong', '运营中', 100],
    ]),
  ],
  facilities: [
    // 燕山站西（终点外侧）：咽喉交叉渡线 + 双股尽头尾轨（车挡）
    {
      id: 'fac_c_yanshan_w',
      kind: 'crossover',
      stationId: 'yanshan',
      side: 'west',
      order: 0,
      crossoverType: 'scissors',
      status: '运营中',
      note: '燕山站西（终点外侧）咽喉交叉渡线（MTR 黑色 X，接双股尾轨）',
    },
    {
      id: 'fac_tail_yanshan_w',
      kind: 'tail-track',
      stationId: 'yanshan',
      side: 'west',
      order: 1,
      trackCount: 2,
      length: 68,
      hasBufferStop: true,
      status: '运营中',
      note: '燕山站西双股尽头尾轨，尽头设车挡',
    },
    // 燕山站东（房山城关方向）：单渡线（/）
    {
      id: 'c_yanshan_e',
      kind: 'crossover',
      stationId: 'yanshan',
      side: 'east',
      order: 0,
      crossoverType: 'down-up',
      status: '运营中',
      note: '燕山站东（房山城关方向）单渡线（自图下股（上行）接图上股（下行），展开为 /）',
    },
    // 饶乐府站西：单渡线（\）+ 规划预留道岔（燕房线支线）
    {
      id: 'c_raoyuefu_w',
      kind: 'crossover',
      stationId: 'raoyuefu',
      side: 'west',
      order: 0,
      crossoverType: 'up-down',
      status: '运营中',
      note: '饶乐府站西（房山城关方向）单渡线（展开为 \\）',
    },
    {
      id: 'sid_raoyuefu_branch_up',
      kind: 'siding',
      stationId: 'raoyuefu',
      side: 'west',
      order: 1,
      fromTrack: 'up',
      direction: 'out-up',
      sidingType: 'connecting',
      hasBufferStop: true,
      length: 16,
      status: '规划中',
      note: '饶乐府站西图面上股（下行）预留道岔，规划通往燕房线支线（周口店方向），MTR 灰色短岔+车挡，未实施',
    },
    {
      id: 'sid_raoyuefu_branch_down_w',
      kind: 'siding',
      stationId: 'raoyuefu',
      side: 'west',
      order: 2,
      fromTrack: 'down',
      direction: 'out-down',
      sidingType: 'connecting',
      hasBufferStop: true,
      length: 14,
      status: '规划中',
      note: '饶乐府站西图面下股（上行）预留道岔，规划通往燕房线支线（周口店方向），MTR 灰色短岔+车挡，未实施',
    },
    {
      id: 'sid_raoyuefu_branch_down_e',
      kind: 'siding',
      stationId: 'raoyuefu',
      side: 'east',
      order: 0,
      fromTrack: 'down',
      direction: 'out-down',
      sidingType: 'connecting',
      facing: 'toward-station',
      hasBufferStop: true,
      length: 14,
      status: '规划中',
      note: '饶乐府站东图面下股（上行）预留道岔，规划通往燕房线支线（周口店方向），MTR 灰色短岔+车挡，未实施',
    },
    // 星城站西：中央单股存车线（MTR 黑色中央股，两端双向接正线，西端车挡）
    {
      id: 'ct_xingcheng_w',
      kind: 'center-track',
      stationId: 'xingcheng',
      side: 'west',
      order: 0,
      trackLayout: 'single-stub',
      connectFrom: 'both',
      length: 46,
      status: '运营中',
      note: '星城站西（大石河东方向）中央单股存车线：近站端双向接正线，西端设车挡并设回接两正线道岔',
    },
    // 阎村站西：单渡线（\）
    {
      id: 'c_yancun_w',
      kind: 'crossover',
      stationId: 'yancun',
      side: 'west',
      order: 0,
      crossoverType: 'up-down',
      status: '运营中',
      note: '阎村站西（星城方向）单渡线（自图上股（下行）接图下股（上行），展开为 \\）',
    },
    // 阎村东站东：交叉渡线 + 两股正线东延（经双引线接阎村北停车场，不设车挡）
    {
      id: 'fac_c_yancundong_e',
      kind: 'crossover',
      stationId: 'yancundong',
      side: 'east',
      order: 0,
      crossoverType: 'scissors',
      status: '运营中',
      note: '阎村东站东（终点外侧）咽喉交叉渡线（燕房线两股正线间），位于两股正线东延接入阎村北停车场双引线之前',
    },
    {
      id: 'fac_cont_yancundong_e',
      kind: 'tail-track',
      stationId: 'yancundong',
      side: 'east',
      order: 1,
      trackCount: 2,
      length: 40,
      hasBufferStop: false,
      status: '运营中',
      note: '阎村东站东两股正线东延至阎村北停车场引线分岔处，不设车挡（燕房线两股正线站后无尽头尾轨）',
    },
  ],
  depots: [
    {
      id: 'd_yancunbei',
      name: '阎村北停车场',
      status: '运营中',
      note: '燕房线车辆基地（MTR 标注为阎村北车辆段），位于阎村东站东北侧（图上方）；两股正线在阎村东站东咽喉交叉渡线后经双引线接入，不跨燕房线正线；与房山线阎村车辆段共址合建、MTR 注二者之间设有联络线；双引线在站外与阎村车辆段引线立交（MTR 白色断口，无道岔相连）',
      anchor: {
        type: 'station',
        stationId: 'yancundong',
        side: 'east',
        leadType: 'double',
        ySide: 'up',
        customLeadTrackIds: ['ct_yancunbei_lead_up', 'ct_yancunbei_lead_down'],
      },
    },
  ],
  customTracks: [
    // 星城站西中央存车线西端车挡前回接上下行正线的两副道岔
    {
      id: 'ct_xingcheng_w_top_turnout',
      status: '运营中',
      note: '星城站西中央存车线西端车挡前回接图面上股（下行）正线的道岔',
      points: [
        { stationId: 'xingcheng', dx: -97, trackSlot: -1 },
        { stationId: 'xingcheng', dx: -91, trackSlot: 0 },
      ],
    },
    {
      id: 'ct_xingcheng_w_bottom_turnout',
      status: '运营中',
      note: '星城站西中央存车线西端车挡前回接图面下股（上行）正线的道岔',
      points: [
        { stationId: 'xingcheng', dx: -103, trackSlot: 1 },
        { stationId: 'xingcheng', dx: -94, trackSlot: 0 },
      ],
    },
    // 阎村北停车场（阎村北车辆段）双引线：自阎村东站东正线东延末端分别由上下行正线引出，平行 45° 折向图上方入段
    {
      id: 'ct_yancunbei_lead_up',
      status: '运营中',
      note: '阎村北停车场出入段线（图面上股/下行）：自阎村东站东正线东延末端引出，向图上方折入车场',
      points: [
        { stationId: 'yancundong', dx: 76, trackSlot: -1 },
        { stationId: 'yancundong', dx: 146, trackSlot: -8 },
      ],
    },
    {
      id: 'ct_yancunbei_lead_down',
      status: '运营中',
      note: '阎村北停车场出入段线（图面下股/上行）：自阎村东站东正线东延末端引出，向图上方折入车场，与上侧引线平行',
      points: [
        { stationId: 'yancundong', dx: 76, trackSlot: 1 },
        { stationId: 'yancundong', dx: 166, trackSlot: -8 },
      ],
    },
  ],
};

export const beijingLineYanfang: SeedLine = {
  cityCode: 'beijing',
  code: 'lineYanfang',
  name: '燕房线',
  lineColor: '#D86018',
  logoUrl: null,
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(data),
  milestones: [
    {
      eventDate: '2014-01-02',
      title: '燕房线工程环境影响报告书获批',
      description: '环境保护部以环审〔2014〕1号批复北京轨道交通燕房线工程环境影响报告书（2014-01-15 公告）。',
      targetType: 'line',
      sourceUrl: 'https://www.mee.gov.cn/ywgz/hjyxpj/jsxmhjyxpj/ypzxmgg/201605/t20160522_340939.shtml',
    },
    {
      eventDate: '2017-09-20',
      title: '燕房线开始空载试运行',
      description: '燕房线与 S1 线、西郊线同步开始空载试运行；燕房线按全自动运行最高等级 GoA4 建设，为中国首条具有完全自主知识产权的全自动运行线路。',
      targetType: 'line',
      sourceUrl: 'https://photos.caixin.com/2017-09-21/101148091.html',
    },
    {
      eventDate: '2017-12-30',
      title: '燕房线开通试运营',
      description: '燕房线（阎村东—燕山，9 座车站、14.4 公里）开通试运营，与房山线在阎村东站同台换乘。',
      targetType: 'line',
      sourceUrl: 'https://www.chinanews.com/m/sh/2017/12-30/8412946.shtml',
    },
    {
      eventDate: '2019-12-19',
      title: '燕房线升级GoA4无人值守全自动运行',
      description: '燕房线全自动运行系统由 GoA3 升级至 GoA4 最高等级，实现列车驾驶室无人值守；《中国科学报》2019-12-24 报道并配 12-19 新华社照片。',
      targetType: 'line',
      sourceUrl: 'https://news.sciencenet.cn/sbhtmlnews/2019/12/352267.shtm',
    },
  ],
};
