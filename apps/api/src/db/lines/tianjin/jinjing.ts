import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

const tianjinJinjingData: LineDataInput = {
  topology: 'linear',
  directions: { up: 'tuanboyixueyuan', down: 'jinghuadongdao', upRail: 'bottom' },
  stations: [
    {
      id: 'jinghuadongdao',
      name: '京华东道',
      status: '运营中',
      platformType: 'island',
      transferLines: ['5号线'],
      note: '首开段北端起点站，与5号线同台换乘并实现跨线贯通运营，借用5号线梨园头车辆段',
    },
    {
      id: 'jingwu',
      name: '精武',
      status: '运营中',
      platformType: 'double-island-reserved',
      note: '高架双岛四线预留结构（现用内侧双股正线与两岛内侧站台，外侧预留津静线主线）；北侧设交叉渡线，南侧内线经八字道岔转至外侧正线并留四处尽头车挡',
    },
    {
      id: 'tuanbojiankangcheng',
      name: '团泊健康城',
      status: '运营中',
      platformType: 'double-island-reserved',
      note: '原工程名团泊西站，高架双岛四线预留结构（现用内侧双股正线与两岛内侧站台，外侧预留津静线主线）；北侧设单渡线（\\）及朝向车站外侧站台的对称预留道岔（末端设车挡）',
    },
    {
      id: 'tuanboyixueyuan',
      name: '团泊医学园',
      status: '运营中',
      platformType: 'side',
      note: '原工程名国际医学城站，首开段南端终点站，高架侧式站台；站前设单渡线（/，依配线外发图），站后设交叉渡线与双线尽头折返尾轨',
    },
  ],
  segments: [
    ...buildDoubleSegments([['jinghuadongdao', 'jingwu', '运营中', 100]]),
    {
      id: 'seg_jingwu_tuanbojiankangcheng_down',
      source: 'jingwu',
      target: 'tuanbojiankangcheng',
      direction: 'down',
      trackType: 'double',
      status: '运营中',
      progress: 100,
      waypoints: [
        { stationId: 'jingwu', dx: 30, trackSlot: -1 },
        { stationId: 'jingwu', dx: 52, trackSlot: -2.7 },
        { stationId: 'jingwu', dx: 122, trackSlot: -2.7 },
        { stationId: 'jingwu', dx: 142, trackSlot: -1 },
      ],
    },
    {
      id: 'seg_jingwu_tuanbojiankangcheng_up',
      source: 'jingwu',
      target: 'tuanbojiankangcheng',
      direction: 'up',
      trackType: 'double',
      status: '运营中',
      progress: 100,
      waypoints: [
        { stationId: 'jingwu', dx: 30, trackSlot: 1 },
        { stationId: 'jingwu', dx: 52, trackSlot: 2.7 },
        { stationId: 'jingwu', dx: 122, trackSlot: 2.7 },
        { stationId: 'jingwu', dx: 142, trackSlot: 1 },
      ],
    },
    ...buildDoubleSegments([['tuanbojiankangcheng', 'tuanboyixueyuan', '运营中', 100]]),
  ],
  facilities: [
    // 京华东道与5号线共用站，两侧各一副同向单渡线。
    {
      id: 'c_jinghuadongdao_w',
      kind: 'crossover',
      stationId: 'jinghuadongdao',
      side: 'west',
      order: 0,
      crossoverType: 'up-down',
      status: '运营中',
      note: '京华东道李七庄南侧单渡线',
    },
    {
      id: 'c_jinghuadongdao_e',
      kind: 'crossover',
      stationId: 'jinghuadongdao',
      side: 'east',
      order: 0,
      crossoverType: 'up-down',
      status: '运营中',
      note: '京华东道精武侧单渡线',
    },
    {
      id: 'tail_jinghuadongdao_w',
      kind: 'tail-track',
      stationId: 'jinghuadongdao',
      side: 'west',
      order: 1,
      length: 76,
      trackCount: 2,
      hasBufferStop: false,
      targetLineName: '5号线',
      status: '运营中',
      note: '西端跨线贯通直通5号线正线（无车挡）',
    },

    // 精武站：北侧交叉渡线（南侧内转外道岔及四处尽头车挡由 customTracks 精确表达）
    {
      id: 'c_jingwu_w',
      kind: 'crossover',
      stationId: 'jingwu',
      side: 'west',
      order: 0,
      crossoverType: 'scissors',
      status: '运营中',
      note: '精武站北侧交叉渡线',
    },

    // 团泊健康城站北侧：站前单渡线 (up-down \)；北侧朝向车站外侧的对称预留道岔由 customTracks 精确表达
    {
      id: 'c_tuanbojiankangcheng_w',
      kind: 'crossover',
      stationId: 'tuanbojiankangcheng',
      side: 'west',
      order: 0,
      crossoverType: 'up-down',
      status: '运营中',
      note: '团泊健康城北侧单渡线（\\）',
    },

    // 团泊医学园：站前单渡线（/，配线外发图）、站后交叉渡线和双线尽头。
    {
      id: 'c_tuanboyixueyuan_w',
      kind: 'crossover',
      stationId: 'tuanboyixueyuan',
      side: 'west',
      order: 0,
      crossoverType: 'down-up',
      status: '运营中',
      note: '团泊医学园站前单渡线（依配线外发图）',
    },
    {
      id: 'c_tuanboyixueyuan_e',
      kind: 'crossover',
      stationId: 'tuanboyixueyuan',
      side: 'east',
      order: 0,
      crossoverType: 'scissors',
      status: '运营中',
      note: '团泊医学园站后交叉渡线',
    },
    {
      id: 'tail_tuanboyixueyuan_e',
      kind: 'tail-track',
      stationId: 'tuanboyixueyuan',
      side: 'east',
      order: 1,
      length: 72,
      trackCount: 2,
      hasBufferStop: true,
      status: '运营中',
      note: '南端尽头折返尾轨',
    },
  ],
  depots: [],
  customTracks: [
    // 精武站南侧：内侧运营正线直行尽头车挡（2 处）+ 外侧朝向双岛预留站台尽头车挡（2 处）
    {
      id: 'ct_jingwu_inner_stub_down',
      status: '运营中',
      hasBridgeGap: false,
      bufferStopAt: 'end',
      note: '精武站南侧内侧下行预留尽头端（已设车挡）',
      points: [
        { stationId: 'jingwu', dx: 30, trackSlot: -1 },
        { stationId: 'jingwu', dx: 58, trackSlot: -1 },
      ],
    },
    {
      id: 'ct_jingwu_inner_stub_up',
      status: '运营中',
      hasBridgeGap: false,
      bufferStopAt: 'end',
      note: '精武站南侧内侧上行预留尽头端（已设车挡）',
      points: [
        { stationId: 'jingwu', dx: 30, trackSlot: 1 },
        { stationId: 'jingwu', dx: 58, trackSlot: 1 },
      ],
    },
    {
      id: 'ct_jingwu_outer_stub_down',
      status: '运营中',
      hasBridgeGap: false,
      bufferStopAt: 'end',
      label: '预留津静线主线道岔',
      labelPlacement: 'above-mid',
      note: '精武站南侧外侧下行折回预留站台尽头端（已设车挡，通往远期津静线主线）',
      points: [
        { stationId: 'jingwu', dx: 52, trackSlot: -2.7 },
        { stationId: 'jingwu', dx: 34, trackSlot: -2.7 },
      ],
    },
    {
      id: 'ct_jingwu_outer_stub_up',
      status: '运营中',
      hasBridgeGap: false,
      bufferStopAt: 'end',
      note: '精武站南侧外侧上行折回预留站台尽头端（已设车挡，通往远期津静线主线）',
      points: [
        { stationId: 'jingwu', dx: 52, trackSlot: 2.7 },
        { stationId: 'jingwu', dx: 34, trackSlot: 2.7 },
      ],
    },

    // 团泊健康城站北侧：从双正线对称八字分岔朝向车站外侧预留站台的尽头道岔（已设车挡）
    {
      id: 'ct_tuanbo_reserved_down',
      status: '运营中',
      hasBridgeGap: false,
      bufferStopAt: 'end',
      label: '预留津静线主线道岔',
      labelPlacement: 'above-mid',
      note: '团泊健康城北侧下行预留道岔，朝向车站外侧预留站台并设车挡',
      points: [
        { stationId: 'tuanbojiankangcheng', dx: -96, trackSlot: -1 },
        { stationId: 'tuanbojiankangcheng', dx: -74, trackSlot: -2.7 },
        { stationId: 'tuanbojiankangcheng', dx: -52, trackSlot: -2.7 },
      ],
    },
    {
      id: 'ct_tuanbo_reserved_up',
      status: '运营中',
      hasBridgeGap: false,
      bufferStopAt: 'end',
      note: '团泊健康城北侧上行预留道岔，朝向车站外侧预留站台并设车挡',
      points: [
        { stationId: 'tuanbojiankangcheng', dx: -96, trackSlot: 1 },
        { stationId: 'tuanbojiankangcheng', dx: -74, trackSlot: 2.7 },
        { stationId: 'tuanbojiankangcheng', dx: -52, trackSlot: 2.7 },
      ],
    },
  ],
};

export const tianjinJinjing: SeedLine = {
  cityCode: 'tianjin',
  code: 'jinjing',
  name: '津静线',
  lineColor: '#CC99CC',
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(tianjinJinjingData),
  milestones: [
    {
      eventDate: '2024-09-28',
      title: '京华东道至团泊医学园开通',
      targetType: 'station',
      targetId: 'tuanboyixueyuan',
      sourceUrl: 'https://www.crecg.com/web/xwzx61/zfgsdt39/2025021110093571181/index.html',
    },
    {
      eventDate: '2021-02-11',
      title: '津静线首开段开工',
      targetType: 'line',
      sourceUrl: 'https://www.tjyun.com/system/2021/02/11/051008034.shtml',
    },
  ],
};
