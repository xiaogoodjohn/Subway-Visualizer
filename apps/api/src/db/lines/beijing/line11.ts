import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { buildDoubleSegments, type SeedLine } from '../helpers.js';

// 北京地铁 11号线一期（西段/冬奥支线，北京市地铁运营有限公司）：模式口—新首钢，4 座车站，全长约 4.2 公里，右侧行车。
// 站序按官网 lineStations（模式口 → 金安桥 → 北辛安 → 新首钢）；官方上行开往新首钢（up: 'xinshougang'），
// 下行开往模式口（down: 'moshikou'），见 BEIJING-DIRECTION-AUDIT（◎ 光明网 2023-12-29 引官方运行图「模式口站上行（开往新首钢站方向）」）。
// 面对画布左→右站序，上行（往新首钢）居图下股，故 upRail = 'bottom'。
// 配线逐站对照 .cankao/MTR2.8.0.pdf 正线色 #ED796B（PDF 实测 0.929/0.475/0.42）与接触黑色股道核定（裁片 tmp/l11_*.png）：
// 模式口站西交叉渡线 + 双股尽头尾轨（车挡）、站东单渡线（展开 /），两座侧式站台夹两股正线；
// 金安桥、北辛安无自有配线：金安桥处黑色剪刀与东侧 `/` 属 6 号线西延正线，S1 线与 6 号线均立交跨越、无轨道联络；
// 新首钢站西单渡线（展开 /，MTR 灰注「预留联络线 通往18号线(拟建)」指向其西端道岔，预留不画 portal）、站东双股尽头尾轨（车挡）；
// 一期无车辆基地（新首钢南区车辆基地在建/前期，未与一期正线接轨，不臆画引线）。
// 11号线二期（新首钢不含—丽泽商务区，约 18.4 公里 14 站）处前期研究，仅记里程碑与站注，不纳入 stations。
const data: LineDataInput = {
  topology: 'linear',
  directions: { up: 'xinshougang', down: 'moshikou', upRail: 'bottom' },
  stations: [
    {
      id: 'moshikou',
      name: '模式口',
      status: '运营中',
      platformType: 'side',
      transferLines: [],
      note: '2023-12-30 开通（西段剩余段）；地下侧式站台（两座侧式站台夹两股正线）；站西设交叉渡线与双股尽头尾轨、站东设单渡线',
    },
    {
      id: 'jinanqiao',
      name: '金安桥',
      status: '运营中',
      platformType: 'island',
      transferLines: ['6号线', 'S1线'],
      note: '2021-12-31 开通；地下岛式站台；换乘 6号线、S1线（两线均立交跨越本站，无轨道联络）；11号线在本站无自有配线',
    },
    {
      id: 'beixinan',
      name: '北辛安',
      status: '运营中',
      platformType: 'island',
      transferLines: [],
      note: '2021-12-31 开通；地下岛式站台；无配线',
    },
    {
      id: 'xinshougang',
      name: '新首钢',
      status: '运营中',
      platformType: 'island',
      transferLines: [],
      note: '2021-12-31 开通；地下岛式站台；一期东端终点；站西单渡线（MTR 注「预留联络线 通往18号线(拟建)」）、站东双股尽头尾轨；二期（新首钢—丽泽商务区）前期研究中',
    },
  ],
  segments: [
    ...buildDoubleSegments([
      ['moshikou', 'jinanqiao', '运营中', 100],
      ['jinanqiao', 'beixinan', '运营中', 100],
      ['beixinan', 'xinshougang', '运营中', 100],
    ]),
  ],
  facilities: [
    // 模式口站西（图面西北）：站后交叉渡线 + 双股尽头尾轨（车挡）
    {
      id: 'fac_c_moshikou_w',
      kind: 'crossover',
      stationId: 'moshikou',
      side: 'west',
      order: 0,
      crossoverType: 'scissors',
      status: '运营中',
      note: '模式口站西（图面西北）咽喉交叉渡线，位于尾轨与站台之间',
    },
    {
      id: 'fac_tail_moshikou_w',
      kind: 'tail-track',
      stationId: 'moshikou',
      side: 'west',
      order: 1,
      trackCount: 2,
      length: 68,
      hasBufferStop: true,
      status: '运营中',
      note: '11号线西端双股尽头尾轨，尽头设车挡',
    },
    // 模式口站东（图面东南、金安桥方向）：单渡线（展开 /）
    {
      id: 'c_moshikou_e',
      kind: 'crossover',
      stationId: 'moshikou',
      side: 'east',
      order: 0,
      crossoverType: 'down-up',
      status: '运营中',
      note: '模式口站东（图面东南）单渡线：自图面下股（上行）接图面上股（下行），展开为 /',
    },
    // 新首钢站西（图面北、北辛安方向）：单渡线（展开 /）
    {
      id: 'c_xinshougang_w',
      kind: 'crossover',
      stationId: 'xinshougang',
      side: 'west',
      order: 0,
      crossoverType: 'down-up',
      status: '运营中',
      note: '新首钢站西（图面北）单渡线：自图面下股（上行）接图面上股（下行），展开为 /；MTR 灰注「预留联络线 通往18号线(拟建)」指向其西端道岔，预留不画联络 portal',
    },
    // 新首钢站东（图面东南）：双股尽头尾轨（车挡）
    {
      id: 'fac_tail_xinshougang_e',
      kind: 'tail-track',
      stationId: 'xinshougang',
      side: 'east',
      order: 0,
      trackCount: 2,
      length: 68,
      hasBufferStop: true,
      status: '运营中',
      note: '11号线东端双股尽头尾轨，尽头设车挡；二期自本站向东延伸（前期研究，未画）',
    },
  ],
  depots: [],
  customTracks: [],
};

export const beijingLine11: SeedLine = {
  cityCode: 'beijing',
  code: 'line11',
  name: '11号线',
  lineColor: '#ED796B',
  logoUrl: null,
  backgroundUrl: null,
  published: true,
  data: LineDataSchema.parse(data),
  milestones: [
    {
      eventDate: '2019-11-13',
      title: '11号线西段01标工程开工',
      description: '11号线西段（冬奥支线）01标工程正式开工，含金顶街站一站两区间，服务于首钢园区与冬奥场馆。',
      targetType: 'line',
      sourceUrl: 'https://gzw.beijing.gov.cn/yggq/qydt/201911/t20191115_511752.html',
    },
    {
      eventDate: '2021-09-14',
      title: '11号线西段开始空载试运行',
      description: '11号线西段（模式口—新首钢，约 4.2 公里 4 站）启动空载试运行，测试约 90 天。',
      targetType: 'line',
      sourceUrl: 'https://xinwen.bjd.com.cn/content/s61404d2ce4b0637be8d2a631.html',
    },
    {
      eventDate: '2021-12-31',
      title: '11号线西段开通试运营',
      description: '11号线西段（冬奥支线）开通试运营，首批开通金安桥、北辛安、新首钢 3 站，金安桥站换乘 6号线、S1线；模式口站暂缓开通。',
      targetType: 'line',
      sourceUrl: 'https://m.bjnews.com.cn/detail/164090491714141.html',
    },
    {
      eventDate: '2023-12-30',
      title: '11号线模式口站开通',
      description: '11号线西段剩余段模式口站开通，一期4站全部运营。',
      targetType: 'station',
      targetId: 'moshikou',
      sourceUrl: 'https://m.bjnews.com.cn/detail/1703911260129219.html',
    },
    {
      eventDate: '2025-07-01',
      title: '11号线二期工程环评二次公示',
      description: '11号线二期（新首钢不含—丽泽商务区，约 18.4 公里 14 站）于 2025 年 7 月开展第二次环境影响评价公示，工期 4 年；实际公示日以公示文件为准。',
      targetType: 'line',
      sourceUrl: 'https://m.bjnews.com.cn/detail/1753942794129908.html',
    },
  ],
};
