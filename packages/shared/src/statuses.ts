export type ThemeMode = 'light' | 'dark' | 'high-contrast';

export type LineStyleKind = 'solid' | 'dashed';

export interface StatusMeta {
  canonical: string;
  label: string;
  group: 'operating' | 'late-stage' | 'mid-stage' | 'early-stage' | 'special';
  weight: number; // 0-100 progress weight for line completion statistics
  lineStyle: LineStyleKind;
  colors: Record<ThemeMode, string>;
  description: string;
}

export const STATUS_REGISTRY: Record<string, StatusMeta> = {
  '运营中': {
    canonical: '运营中',
    label: '运营中 / 已开通',
    group: 'operating',
    weight: 100,
    lineStyle: 'solid',
    colors: {
      light: '#107C10',
      dark: '#35B835',
      'high-contrast': '#00FF00',
    },
    description: '正式开通运营',
  },
  '试运行': {
    canonical: '试运行',
    label: '试运行',
    group: 'late-stage',
    weight: 92,
    lineStyle: 'solid',
    colors: {
      light: '#7CBB00',
      dark: '#9CE01B',
      'high-contrast': '#CCFF00',
    },
    description: '空载试运行与综合联调',
  },
  '装修': {
    canonical: '装修',
    label: '车站装修',
    group: 'late-stage',
    weight: 82,
    lineStyle: 'solid',
    colors: {
      light: '#0078D4',
      dark: '#4CB3FF',
      'high-contrast': '#00BFFF',
    },
    description: '出入口及站内装修施工',
  },
  '设备安装': {
    canonical: '设备安装',
    label: '机电设备安装',
    group: 'late-stage',
    weight: 74,
    lineStyle: 'solid',
    colors: {
      light: '#00B7C3',
      dark: '#2CE0EB',
      'high-contrast': '#00FFFF',
    },
    description: '供电、信号、通风等机电安装',
  },
  '铺轨': {
    canonical: '铺轨',
    label: '铺轨施工',
    group: 'late-stage',
    weight: 66,
    lineStyle: 'solid',
    colors: {
      light: '#0063B1',
      dark: '#5CAEFF',
      'high-contrast': '#3399FF',
    },
    description: '正线/配线铺轨作业',
  },
  '已贯通': {
    canonical: '已贯通',
    label: '区间已贯通',
    group: 'late-stage',
    weight: 58,
    lineStyle: 'solid',
    colors: {
      light: '#2B88D8',
      dark: '#6BB7FF',
      'high-contrast': '#66CCFF',
    },
    description: '区间隧道双线或单线已贯通',
  },
  '建设中': {
    canonical: '建设中',
    label: '建设中',
    group: 'mid-stage',
    weight: 35,
    lineStyle: 'dashed',
    colors: { light: '#956000', dark: '#FFC83D', 'high-contrast': '#FFD700' },
    description: '已开工，具体施工阶段未核实',
  },
  '主体结构封顶': {
    canonical: '主体结构封顶',
    label: '主体结构封顶',
    group: 'late-stage',
    weight: 52,
    lineStyle: 'solid',
    colors: {
      light: '#0099BC',
      dark: '#33C6E8',
      'high-contrast': '#00E5FF',
    },
    description: '车站主体结构封顶完成',
  },
  '盾构施工中': {
    canonical: '盾构施工中',
    label: '盾构 / 隧道施工',
    group: 'mid-stage',
    weight: 45,
    lineStyle: 'dashed',
    colors: {
      light: '#D99300',
      dark: '#FFB900',
      'high-contrast': '#FFFF00',
    },
    description: '盾构掘进、高架架梁或暗挖施工',
  },
  '附属结构施工': {
    canonical: '附属结构施工',
    label: '附属结构施工',
    group: 'mid-stage',
    weight: 40,
    lineStyle: 'dashed',
    colors: {
      light: '#E67300',
      dark: '#FF9933',
      'high-contrast': '#FFA500',
    },
    description: '风亭、出入口等附属结构施工',
  },
  '土方&主体施工': {
    canonical: '土方&主体施工',
    label: '土方 & 主体施工',
    group: 'mid-stage',
    weight: 35,
    lineStyle: 'dashed',
    colors: {
      light: '#E69500',
      dark: '#FFC83D',
      'high-contrast': '#FFD700',
    },
    description: '基坑开挖及主体结构施工',
  },
  '围护施工': {
    canonical: '围护施工',
    label: '围护 / 桩基施工',
    group: 'early-stage',
    weight: 22,
    lineStyle: 'dashed',
    colors: {
      light: '#D84A05',
      dark: '#FF7B3B',
      'high-contrast': '#FF6600',
    },
    description: '地下连续墙、围护桩及桩基施工',
  },
  '已下井': {
    canonical: '已下井',
    label: '盾构已下井',
    group: 'early-stage',
    weight: 15,
    lineStyle: 'dashed',
    colors: {
      light: '#C23900',
      dark: '#FF6326',
      'high-contrast': '#FF4500',
    },
    description: '盾构机下井组装始发准备',
  },
  '已进场': {
    canonical: '已进场',
    label: '施工已进场',
    group: 'early-stage',
    weight: 15,
    lineStyle: 'dashed',
    colors: {
      light: '#C23900',
      dark: '#FF6326',
      'high-contrast': '#FF4500',
    },
    description: '前期围挡与管线迁改已进场',
  },
  '改造中': {
    canonical: '改造中',
    label: '改造中',
    group: 'special',
    weight: 50,
    lineStyle: 'solid',
    colors: {
      light: '#6B6B6B',
      dark: '#A0A0A0',
      'high-contrast': '#FF00FF',
    },
    description: '既有站或既有线改造升级',
  },
  '停运改造': {
    canonical: '停运改造',
    label: '停运改造',
    group: 'special',
    weight: 50,
    lineStyle: 'solid',
    colors: {
      light: '#6B6B6B',
      dark: '#A0A0A0',
      'high-contrast': '#FF00FF',
    },
    description: '车站停运进行改造施工',
  },
  '暂缓开通': {
    canonical: '暂缓开通',
    label: '暂缓开通 / 未掘进',
    group: 'special',
    weight: 10,
    lineStyle: 'solid',
    colors: {
      light: '#D13438',
      dark: '#FF5C61',
      'high-contrast': '#FF3333',
    },
    description: '暂缓开通或区段暂未掘进',
  },
  '未施工': {
    canonical: '未施工',
    label: '未施工',
    group: 'special',
    weight: 0,
    lineStyle: 'dashed',
    colors: {
      light: '#8A8A8A',
      dark: '#767676',
      'high-contrast': '#CCCCCC',
    },
    description: '尚未开工建设',
  },
  '规划中': {
    canonical: '规划中',
    label: '规划中',
    group: 'special',
    weight: 0,
    lineStyle: 'dashed',
    colors: {
      light: '#8A8A8A',
      dark: '#767676',
      'high-contrast': '#CCCCCC',
    },
    description: '远期规划或前期报批阶段',
  },
  '废弃': {
    canonical: '废弃',
    label: '废弃 / 历史遗留',
    group: 'special',
    weight: 0,
    lineStyle: 'dashed',
    colors: {
      light: '#999999',
      dark: '#6E6E6E',
      'high-contrast': '#AAAAAA',
    },
    description: '历史废弃联络线或已停用配线',
  },
};

const STATUS_ALIASES: Record<string, string> = {
  '已开通': '运营中',
  '运营': '运营中',
  '隧道施工': '盾构施工中',
  '架梁': '盾构施工中',
  '施工中': '土方&主体施工',
  '桩基施工': '围护施工',
};

export const ALL_CANONICAL_STATUSES = Object.keys(STATUS_REGISTRY);

export function isKnownStatus(status?: string): boolean {
  if (!status) return false;
  const trimmed = status.trim();
  if (!trimmed) return false;
  return Object.hasOwn(STATUS_REGISTRY, trimmed) || Object.hasOwn(STATUS_ALIASES, trimmed);
}

export function normalizeStatus(status?: string): string {
  const trimmed = status?.trim() ?? '';
  if (!trimmed) return '规划中';
  if (Object.hasOwn(STATUS_ALIASES, trimmed)) {
    return STATUS_ALIASES[trimmed];
  }
  return trimmed;
}

export function getStatusMeta(status?: string): StatusMeta {
  const canonical = normalizeStatus(status);
  return Object.hasOwn(STATUS_REGISTRY, canonical)
    ? STATUS_REGISTRY[canonical]
    : STATUS_REGISTRY['规划中'];
}

export function getStatusColor(status?: string, theme: ThemeMode = 'light'): string {
  return getStatusMeta(status).colors[theme];
}

function toLinearChannel(srgb: number): number {
  const c = srgb / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

export function getStatusTextColor(
  status?: string,
  theme: ThemeMode = 'light',
): '#000000' | '#ffffff' {
  const hex = getStatusColor(status, theme).replace('#', '');
  if (hex.length !== 6) return '#ffffff';
  const r = Number.parseInt(hex.slice(0, 2), 16);
  const g = Number.parseInt(hex.slice(2, 4), 16);
  const b = Number.parseInt(hex.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return '#ffffff';
  const luminance =
    0.2126 * toLinearChannel(r) +
    0.7152 * toLinearChannel(g) +
    0.0722 * toLinearChannel(b);
  return luminance > 0.1791 ? '#000000' : '#ffffff';
}

export function getTrackDashArray(
  status?: string,
  styleOverride?: 'solid' | 'dashed' | 'abandoned',
): string | undefined {
  if (styleOverride === 'abandoned' || styleOverride === 'dashed') {
    return '5,4';
  }
  if (styleOverride === 'solid') {
    return undefined;
  }
  return getStatusMeta(status).lineStyle === 'dashed' ? '6,4' : undefined;
}

export interface LegendStatusGroup {
  id: string;
  title: string;
  statuses: string[];
}

export const LEGEND_STATUS_GROUPS: LegendStatusGroup[] = [
  {
    id: 'operating',
    title: '运营与开通',
    statuses: ['运营中', '试运行'],
  },
  {
    id: 'late-stage',
    title: '站后与贯通阶段',
    statuses: ['装修', '设备安装', '铺轨', '已贯通', '主体结构封顶'],
  },
  {
    id: 'mid-early',
    title: '土建与前期阶段',
    statuses: ['建设中', '盾构施工中', '土方&主体施工', '附属结构施工', '围护施工', '已下井', '已进场'],
  },
  {
    id: 'special',
    title: '特殊与历史配线',
    statuses: ['暂缓开通', '改造中', '停运改造', '未施工', '规划中', '废弃'],
  },
];
