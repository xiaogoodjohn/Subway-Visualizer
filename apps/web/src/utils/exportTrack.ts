import {
  getStatusColor,
  getTrackDashArray,
  parseTransferLineToken,
  resolveTransferLineColor,
  type CompiledLineIR,
  type ThemeMode,
} from '@subway/shared';
import { trackSvgPath } from './trackSvg';

export interface ExportTrackOptions {
  cityName: string;
  cityCode?: string;
  lineName: string;
  lineColor: string;
  lineColorMap?: Record<string, string>;
  theme: ThemeMode;
  updatedAt?: string;
}

interface Palette {
  bg: string;
  textPrimary: string;
  textSecondary: string;
  stationStroke: string;
  depotBg: string;
  baseRail: string;
  accent: string;
}

function getThemePalette(theme: ThemeMode): Palette {
  if (theme === 'dark') {
    return {
      bg: '#141414',
      textPrimary: '#f5f5f5',
      textSecondary: '#b8b8b8',
      stationStroke: '#181818',
      depotBg: '#262b33',
      baseRail: 'rgba(148, 163, 184, 0.25)',
      accent: '#4cb3ff',
    };
  }
  if (theme === 'high-contrast') {
    return {
      bg: '#000000',
      textPrimary: '#ffffff',
      textSecondary: '#f0f0f0',
      stationStroke: '#000000',
      depotBg: '#000000',
      baseRail: '#333333',
      accent: '#1aebff',
    };
  }
  return {
    bg: '#f8fafc',
    textPrimary: '#1b1b1b',
    textSecondary: '#5c5c5c',
    stationStroke: '#ffffff',
    depotBg: '#f1f5f9',
    baseRail: 'rgba(148, 163, 184, 0.25)',
    accent: '#0078d4',
  };
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function buildStandaloneSvg(ir: CompiledLineIR, opts: ExportTrackOptions): string {
  const palette = getThemePalette(opts.theme);
  const pad = 40;
  const headerH = 64;
  const footerH = 36;

  const contentW = Math.max(640, ir.bounds.width + pad * 2);
  const contentH = Math.max(260, ir.bounds.height + pad * 2);
  const totalW = Math.round(contentW);
  const totalH = Math.round(headerH + contentH + footerH);

  const offsetX = pad - ir.bounds.minX + (contentW - (ir.bounds.width + pad * 2)) / 2;
  const offsetY = headerH + pad - ir.bounds.minY;

  const parts: string[] = [];
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="${totalH}" viewBox="0 0 ${totalW} ${totalH}" font-family="'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif">`,
  );
  parts.push(`<rect width="${totalW}" height="${totalH}" fill="${palette.bg}" />`);

  // Header Accent & Title
  parts.push(`<rect x="0" y="0" width="${totalW}" height="4" fill="${escapeXml(opts.lineColor)}" />`);
  parts.push(
    `<circle cx="28" cy="34" r="7" fill="${escapeXml(opts.lineColor)}" />`,
    `<text x="44" y="40" font-size="18" font-weight="700" fill="${palette.textPrimary}">${escapeXml(opts.cityName)}地铁${escapeXml(opts.lineName)} 配线与施工进度图</text>`,
  );
  if (opts.updatedAt) {
    parts.push(
      `<text x="${totalW - 24}" y="39" text-anchor="end" font-size="12" fill="${palette.textSecondary}">数据更新：${escapeXml(opts.updatedAt.slice(0, 10))}</text>`,
    );
  }

  parts.push(`<g transform="translate(${offsetX.toFixed(1)}, ${offsetY.toFixed(1)})">`);

  // Tracks
  for (const tr of ir.tracks) {
    const color = getStatusColor(tr.status, opts.theme);
    const dash = getTrackDashArray(tr.status, tr.style);
    const pathD = trackSvgPath(tr);
    if (tr.isMainLine) {
      parts.push(
        `<path d="${pathD}" fill="none" stroke="${palette.baseRail}" stroke-width="${tr.width + 2}" stroke-linecap="round" stroke-linejoin="round" />`,
      );
    }
    parts.push(
      `<path d="${pathD}" fill="none" stroke="${color}" stroke-width="${tr.width}"${dash ? ` stroke-dasharray="${dash}"` : ''} stroke-linecap="round" stroke-linejoin="round" />`,
    );
  }

  // Bridges
  for (const br of ir.bridges) {
    parts.push(
      `<g transform="translate(${br.x}, ${br.y}) rotate(${br.angleDeg})">`,
      `<rect x="${-br.width / 2}" y="-5" width="${br.width}" height="10" fill="${palette.bg}" />`,
      `<line x1="${-br.width / 2}" y1="-5" x2="${br.width / 2}" y2="-5" stroke="${palette.textPrimary}" stroke-width="1.5" />`,
      `<line x1="${-br.width / 2}" y1="5" x2="${br.width / 2}" y2="5" stroke="${palette.textPrimary}" stroke-width="1.5" />`,
      `</g>`,
    );
  }

  // Turnouts
  for (const to of ir.turnouts) {
    parts.push(
      `<circle cx="${to.x}" cy="${to.y}" r="3.5" fill="${palette.bg}" stroke="${getStatusColor(to.status, opts.theme)}" stroke-width="1.5" />`,
    );
  }

  // Buffer stops
  for (const bs of ir.bufferStops) {
    const halfHeight = bs.halfHeight ?? 5;
    parts.push(
      `<line x1="${bs.x}" y1="${bs.y - halfHeight}" x2="${bs.x}" y2="${bs.y + halfHeight}" stroke="${getStatusColor(bs.status, opts.theme)}" stroke-width="2.5" stroke-linecap="square" />`,
    );
  }

  // Portals
  for (const pt of ir.portals) {
    const color = getStatusColor(pt.status, opts.theme);
    const poly = pt.dir === 1 ? '-6,-6 6,0 -6,6' : '6,-6 -6,0 6,6';
    parts.push(
      `<g transform="translate(${pt.x}, ${pt.y})">`,
      `<polygon points="${poly}" fill="${color}" />`,
      pt.hideLabel ? '' : `<text x="${pt.dir === 1 ? 10 : -10}" y="4" text-anchor="${pt.dir === 1 ? 'start' : 'end'}" font-size="11" font-weight="600" fill="${color}">${escapeXml(pt.label)}</text>`,
      `</g>`,
    );
  }

  // Depots
  const depotStrokeW = opts.theme === 'high-contrast' ? 2.5 : 2;
  for (const dep of ir.depots) {
    const color = getStatusColor(dep.status, opts.theme);
    parts.push(
      `<rect x="${dep.x}" y="${dep.y}" width="${dep.width}" height="${dep.height}" rx="5" fill="${palette.depotBg}" stroke="${color}" stroke-width="${depotStrokeW}" />`,
      `<text x="${dep.x + dep.width / 2}" y="${dep.y + dep.height / 2 + 4}" text-anchor="middle" font-size="10.5" font-weight="600" fill="${palette.textPrimary}">${escapeXml(dep.name)}</text>`,
    );
  }

  // Stations
  const stationStrokeW = opts.theme === 'high-contrast' ? 2.4 : 1.6;
  for (const st of ir.stations) {
    const color = getStatusColor(st.status, opts.theme);
    parts.push(`<g transform="translate(${st.x}, ${st.y})">`);
    if (st.railCapWest) {
      if (st.isSingleTrack) {
        parts.push(`<line x1="${-st.halfWidth}" y1="0" x2="0" y2="0" stroke="${color}" stroke-width="6" stroke-linecap="square" />`);
      } else {
        parts.push(
          `<line x1="${-st.halfWidth}" y1="-10" x2="0" y2="-10" stroke="${color}" stroke-width="4" stroke-linecap="square" />`,
          `<line x1="${-st.halfWidth}" y1="10" x2="0" y2="10" stroke="${color}" stroke-width="4" stroke-linecap="square" />`,
        );
      }
    }
    if (st.railCapEast) {
      if (st.isSingleTrack) {
        parts.push(`<line x1="0" y1="0" x2="${st.halfWidth}" y2="0" stroke="${color}" stroke-width="6" stroke-linecap="square" />`);
      } else {
        parts.push(
          `<line x1="0" y1="-10" x2="${st.halfWidth}" y2="-10" stroke="${color}" stroke-width="4" stroke-linecap="square" />`,
          `<line x1="0" y1="10" x2="${st.halfWidth}" y2="10" stroke="${color}" stroke-width="4" stroke-linecap="square" />`,
        );
      }
    }
    if (st.platformType === 'double-island-4' && !st.hasPassingLoop) {
      const wStart = st.railCapWest ? `${-st.halfWidth},-26` : `${-st.halfWidth - 12},-10 L ${-st.halfWidth},-26`;
      const eEnd = st.railCapEast ? '' : ` L ${st.halfWidth + 12},-10`;
      const wStartBot = st.railCapWest ? `${-st.halfWidth},26` : `${-st.halfWidth - 12},10 L ${-st.halfWidth},26`;
      const eEndBot = st.railCapEast ? '' : ` L ${st.halfWidth + 12},10`;
      parts.push(
        `<path d="M ${wStart} L ${st.halfWidth},-26${eEnd}" fill="none" stroke="${color}" stroke-width="2.2" stroke-opacity="0.85" stroke-linejoin="round" />`,
        `<path d="M ${wStartBot} L ${st.halfWidth},26${eEndBot}" fill="none" stroke="${color}" stroke-width="2.2" stroke-opacity="0.85" stroke-linejoin="round" />`,
      );
    }
    if (st.type === 'ventilation_shaft') {
      parts.push(
        `<rect x="-10" y="-10" width="20" height="20" rx="3" fill="${color}" stroke="${palette.stationStroke}" stroke-width="1.8" />`,
        `<path d="M -5,-5 L 5,5 M 5,-5 L -5,5" stroke="${palette.stationStroke}" stroke-width="1.4" stroke-opacity="0.72" />`,
      );
    } else {
      for (const pf of st.platforms) {
        const isLower = pf.layer === 'stacked-lower';
        const inactive = pf.layer === 'inactive';
        const opacityAttr = inactive ? ' fill-opacity="0.12"' : isLower ? ' fill-opacity="0.24"' : '';
        const strokeAttr = inactive ? getStatusColor('废弃', opts.theme) : isLower ? color : palette.stationStroke;
        const swAttr = pf.strokeWidth ?? (isLower ? 1.5 : stationStrokeW);
        const dashAttr = isLower || inactive ? ' stroke-dasharray="3.5 2"' : '';
        parts.push(
          `<rect x="${pf.x}" y="${pf.y}" width="${pf.width}" height="${pf.height}" rx="${pf.rx ?? 2}" fill="${color}"${opacityAttr} stroke="${strokeAttr}" stroke-width="${swAttr}"${dashAttr} />`,
        );
      }
      if (st.platformType === 'stacked') {
        if (st.stackedTopFloor) {
          const topIsUpper = st.stackedUpperRail !== 'bottom';
          parts.push(
            `<text x="0" y="-15" text-anchor="middle" font-size="8.5" font-weight="${topIsUpper ? 700 : 600}" fill="${topIsUpper ? palette.textPrimary : palette.textSecondary}" paint-order="stroke" stroke="${palette.bg}" stroke-width="2.5" stroke-linejoin="round">${escapeXml(st.stackedTopFloor)}</text>`,
          );
        }
        if (st.stackedBottomFloor) {
          const botIsUpper = st.stackedUpperRail === 'bottom';
          parts.push(
            `<text x="0" y="21.5" text-anchor="middle" font-size="8.5" font-weight="${botIsUpper ? 700 : 600}" fill="${botIsUpper ? palette.textPrimary : palette.textSecondary}" paint-order="stroke" stroke="${palette.bg}" stroke-width="2.5" stroke-linejoin="round">${escapeXml(st.stackedBottomFloor)}</text>`,
          );
        }
      }
    }
    parts.push(`</g>`);
  }

  // Labels
  for (const lbl of ir.labels) {
    const fill = lbl.colorHint === 'muted' ? palette.textSecondary : palette.textPrimary;
    parts.push(
      `<text x="${lbl.x}" y="${lbl.y}" text-anchor="${lbl.anchor}" font-size="${lbl.priority === 'primary' ? 12.5 : 10}" font-weight="${lbl.priority === 'primary' ? 600 : 500}"${lbl.italic ? ' font-style="italic"' : ''} fill="${fill}" paint-order="stroke" stroke="${palette.bg}" stroke-width="3.5" stroke-linejoin="round">${escapeXml(lbl.text)}</text>`,
    );
    if (lbl.priority === 'primary' && lbl.transferLines && lbl.transferLines.length > 0) {
      const tspans: string[] = [`<tspan fill="${palette.textSecondary}">换乘</tspan>`];
      lbl.transferLines.forEach((lineToken, idx) => {
        if (idx > 0) {
          tspans.push(`<tspan fill="${palette.textSecondary}">、</tspan>`);
        }
        const parsed = parseTransferLineToken(lineToken);
        const lineColor = resolveTransferLineColor(lineToken, opts.theme, opts.cityCode, opts.lineColorMap);
        tspans.push(`<tspan fill="${escapeXml(lineColor)}" font-weight="600">${escapeXml(parsed.lineName)}</tspan>`);
        if (parsed.suffix) {
          tspans.push(`<tspan fill="${palette.textSecondary}">${escapeXml(parsed.suffix)}</tspan>`);
        }
      });
      parts.push(
        `<text x="${lbl.x}" y="${lbl.y + 13.5}" text-anchor="${lbl.anchor}" font-size="10" font-weight="500" paint-order="stroke" stroke="${palette.bg}" stroke-width="3.5" stroke-linejoin="round">${tspans.join('')}</text>`,
      );
    }
  }

  parts.push(`</g>`);

  // Footer watermark
  parts.push(
    `<text x="24" y="${totalH - 14}" font-size="11" fill="${palette.textSecondary}">中国地铁配线与施工进度可视化引擎 · 45° 工程配线标准</text>`,
  );
  parts.push(`</svg>`);
  return parts.join('');
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadTrackSvg(ir: CompiledLineIR, opts: ExportTrackOptions): void {
  const svgStr = buildStandaloneSvg(ir, opts);
  const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
  triggerDownload(blob, `${opts.cityName}-${opts.lineName}-配线图.svg`);
}

export async function downloadTrackPng(ir: CompiledLineIR, opts: ExportTrackOptions): Promise<void> {
  const svgStr = buildStandaloneSvg(ir, opts);
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgStr, 'image/svg+xml');
  const svgEl = doc.documentElement;
  const width = Number(svgEl.getAttribute('width')) || 1200;
  const height = Number(svgEl.getAttribute('height')) || 600;

  const scale = Math.min(2, 8192 / Math.max(width, height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('无法初始化画布导出 PNG');

  const svgBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    await new Promise<void>((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        ctx.scale(scale, scale);
        ctx.drawImage(img, 0, 0);
        resolve();
      };
      img.onerror = () => reject(new Error('SVG 渲染导出失败'));
      img.src = svgUrl;
    });

    const pngBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/png'),
    );
    if (!pngBlob) throw new Error('生成 PNG 文件失败');
    triggerDownload(pngBlob, `${opts.cityName}-${opts.lineName}-配线图.png`);
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}
