import type { ThemeMode } from './statuses.js';

export const CITY_LINE_COLORS: Record<string, Record<string, string>> = {
  tianjin: {
    '1号线': '#CC0033',
    '2号线': '#CCCC00',
    '3号线': '#0099CC',
    '4号线': '#006633',
    '5号线': '#CC6600',
    '6号线': '#993366',
    '7号线': '#B38033',
    '8号线': '#663399',
    '9号线': '#3366CC',
    '10号线': '#99CC00',
    '11号线': '#003EB3',
    '津静线': '#CC99CC',
    'B1线': '#E24B6C',
    'Z2线': '#0172AC',
    'Z4线': '#A675FF',
  },
  beijing: {
    '1号线': '#A4343A',
    '1号线支线': '#A4343A',
    '2号线': '#004B87',
    '3号线': '#C8102E',
    '4号线': '#008C95',
    '大兴线': '#008C95',
    '4号线-大兴线': '#008C95',
    '4号线/大兴线': '#008C95',
    '5号线': '#AA0061',
    '6号线': '#B58500',
    '7号线': '#FFC56E',
    '8号线': '#009B77',
    '9号线': '#97D700',
    '10号线': '#0092BC',
    '11号线': '#ED796B',
    '12号线': '#9C5F22',
    '13号线': '#F4DA40',
    '14号线': '#CA9A8E',
    '15号线': '#653279',
    '16号线': '#6BA539',
    '17号线': '#00A9A9',
    '18号线': '#5753A2',
    '19号线': '#D3A6C8',
    '22号线': '#F4C1CA',
    '28号线': '#476205',
    'M101线': '#666666',
    'S1线': '#A45A2A',
    '八通线': '#A4343A',
    '昌平线': '#D986BA',
    '房山线': '#D86018',
    '亦庄线': '#D0006F',
    '亦庄T1线': '#E6081B',
    '燕房线': '#D86018',
    '首都机场线': '#A192B2',
    '大兴机场线': '#004A9C',
    '西郊线': '#E20621',
    '城市副中心线': '#5B6770',
  },
};

export interface ParsedTransferLineToken {
  lineName: string;
  suffix: string;
}

/**
 * Splits a transfer line label such as `'7号线(在建)'` or `'11号线二期(规划)'`
 * into its base line name and any trailing phase/status suffix.
 */
export function parseTransferLineToken(raw: string): ParsedTransferLineToken {
  const trimmed = raw.trim();
  const match = trimmed.match(/^([A-Za-z0-9\u4e00-\u9fa5]+?(?:号线|线))(.*)$/);
  if (!match) {
    return { lineName: trimmed, suffix: '' };
  }
  const [, baseName, rest] = match;
  if (baseName === '1号线' && rest.startsWith('支线')) {
    return { lineName: '1号线支线', suffix: rest.slice(2) };
  }
  return { lineName: baseName, suffix: rest };
}

function normalizeColorLookupKey(name: string): string {
  const cleaned = name.trim().replace(/[（(][^）)]*[）)]/g, '');
  return parseTransferLineToken(cleaned).lineName;
}

function parseHexColor(hex: string): [number, number, number] | null {
  const m = hex.trim().match(/^#([0-9a-fA-F]{6})$/);
  if (!m) return null;
  const n = Number.parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function toHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function relativeLuminance(r: number, g: number, b: number): number {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return [h / 6, s, l];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  if (s === 0) {
    const v = l * 255;
    return [v, v, v];
  }
  const hue2rgb = (p: number, q: number, t: number) => {
    let tn = t;
    if (tn < 0) tn += 1;
    if (tn > 1) tn -= 1;
    if (tn < 1 / 6) return p + (q - p) * 6 * tn;
    if (tn < 1 / 2) return q;
    if (tn < 2 / 3) return p + (q - p) * (2 / 3 - tn) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [
    hue2rgb(p, q, h + 1 / 3) * 255,
    hue2rgb(p, q, h) * 255,
    hue2rgb(p, q, h - 1 / 3) * 255,
  ];
}

function adjustColorForTheme(hex: string, theme: ThemeMode): string {
  const rgb = parseHexColor(hex);
  if (!rgb) return hex;
  const lum = relativeLuminance(rgb[0], rgb[1], rgb[2]);
  const [h, s, l] = rgbToHsl(rgb[0], rgb[1], rgb[2]);

  if (theme === 'light') {
    if (lum > 0.55) {
      let nextL = l;
      for (let step = 0; step < 12; step++) {
        nextL = Math.max(0.22, nextL - 0.04);
        const cand = hslToRgb(h, Math.min(1, s * 1.08), nextL);
        if (relativeLuminance(cand[0], cand[1], cand[2]) <= 0.44) {
          return toHex(cand[0], cand[1], cand[2]);
        }
      }
      const fallback = hslToRgb(h, Math.min(1, s * 1.08), 0.34);
      return toHex(fallback[0], fallback[1], fallback[2]);
    }
    return toHex(rgb[0], rgb[1], rgb[2]);
  }

  const minLightness = theme === 'high-contrast' ? 0.68 : 0.64;
  if (lum < 0.22 || l < minLightness) {
    const targetL = Math.max(l, minLightness);
    const boosted = hslToRgb(h, Math.max(s, 0.35), targetL);
    return toHex(boosted[0], boosted[1], boosted[2]);
  }
  return toHex(rgb[0], rgb[1], rgb[2]);
}

/**
 * Resolves a transfer line's theme color with readability adjustments across light/dark/high-contrast themes.
 */
export function resolveTransferLineColor(
  rawName: string,
  theme: ThemeMode,
  cityCode?: string,
  dynamicColorMap?: Record<string, string>,
): string {
  const { lineName } = parseTransferLineToken(rawName);
  const normKey = normalizeColorLookupKey(rawName);

  let found: string | undefined;
  if (dynamicColorMap) {
    found =
      dynamicColorMap[rawName] ??
      dynamicColorMap[lineName] ??
      dynamicColorMap[normKey];
    if (!found) {
      for (const [k, v] of Object.entries(dynamicColorMap)) {
        if (normalizeColorLookupKey(k) === normKey) {
          found = v;
          break;
        }
      }
    }
  }

  if (!found && cityCode) {
    const cityColors = CITY_LINE_COLORS[cityCode.toLowerCase()];
    if (cityColors) {
      found = cityColors[rawName] ?? cityColors[lineName] ?? cityColors[normKey];
    }
  }

  if (!found) {
    for (const cityColors of Object.values(CITY_LINE_COLORS)) {
      found = cityColors[lineName] ?? cityColors[normKey];
      if (found) break;
    }
  }

  return adjustColorForTheme(found ?? '#0078D4', theme);
}
