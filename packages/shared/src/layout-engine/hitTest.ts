import type { CompiledLineIR, EntityKind, Point2D } from './types.js';

export interface HitResult {
  entityKind: EntityKind;
  entityId: string;
  label: string;
  status: string;
  note?: string;
}

function pointToSegmentDistSq(p: Point2D, a: Point2D, b: Point2D): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) {
    const ex = p.x - a.x;
    const ey = p.y - a.y;
    return ex * ex + ey * ey;
  }
  let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const projX = a.x + t * dx;
  const projY = a.y + t * dy;
  const ex = p.x - projX;
  const ey = p.y - projY;
  return ex * ex + ey * ey;
}

export function hitTestIR(
  x: number,
  y: number,
  ir: CompiledLineIR,
  tolerance = 14,
): HitResult | null {
  const tol = Math.max(0, tolerance);
  const outerPad = tol + 30;
  if (
    x < ir.bounds.minX - outerPad ||
    x > ir.bounds.maxX + outerPad ||
    y < ir.bounds.minY - outerPad ||
    y > ir.bounds.maxY + outerPad
  ) {
    return null;
  }

  // 1. Check Stations first (highest priority, return nearest center)
  let bestStationDistSq = Infinity;
  let bestStation: HitResult | null = null;
  const stationPad = Math.max(4, tol * 0.4);
  for (let i = ir.stations.length - 1; i >= 0; i--) {
    const st = ir.stations[i];
    const dx = x - st.x;
    const dy = y - st.y;
    const distSq = dx * dx + dy * dy;
    let matched = false;
    if (st.hasInStationTrack && st.platforms.length > 0) {
      for (const pf of st.platforms) {
        if (
          dx >= pf.x - 4 &&
          dx <= pf.x + pf.width + 4 &&
          dy >= pf.y - 2.5 &&
          dy <= pf.y + pf.height + 2.5
        ) {
          matched = true;
          break;
        }
      }
    } else {
      matched =
        dx >= -st.halfWidth - stationPad &&
        dx <= st.halfWidth + stationPad &&
        dy >= st.topY - stationPad &&
        dy <= st.bottomY + stationPad;
    }
    if (matched && distSq < bestStationDistSq) {
      bestStationDistSq = distSq;
      bestStation = {
        entityKind: 'station',
        entityId: st.id,
        label: st.name,
        status: st.status,
        note: st.note,
      };
    }
  }
  if (bestStation) return bestStation;

  // 2. Check Depots
  const depotPad = Math.max(4, tol * 0.4);
  for (let i = ir.depots.length - 1; i >= 0; i--) {
    const dep = ir.depots[i];
    if (
      x >= dep.x - depotPad &&
      x <= dep.x + dep.width + depotPad &&
      y >= dep.y - depotPad &&
      y <= dep.y + dep.height + depotPad
    ) {
      return {
        entityKind: 'depot',
        entityId: dep.id,
        label: dep.name,
        status: dep.status,
        note: dep.note,
      };
    }
  }

  // 3. Check Portals
  const portalPad = Math.max(8, tol * 0.5);
  for (let i = ir.portals.length - 1; i >= 0; i--) {
    const pt = ir.portals[i];
    const hitArrow =
      Math.abs(x - pt.x) <= portalPad &&
      Math.abs(y - pt.y) <= portalPad;
    let hitLabel = false;
    if (!hitArrow && !pt.hideLabel && pt.label) {
      let labelW = 0;
      for (const ch of pt.label) {
        labelW += /[\u4e00-\u9fa5（）【】、，。]/.test(ch) ? 11 : 6.4;
      }
      const lx0 = pt.dir === 1 ? pt.x + 8 : pt.x - 10 - labelW - 4;
      const lx1 = pt.dir === 1 ? pt.x + 10 + labelW + 4 : pt.x - 8;
      hitLabel = x >= lx0 && x <= lx1 && Math.abs(y - pt.y) <= Math.max(8, portalPad);
    }
    if (hitArrow || hitLabel) {
      return {
        entityKind: pt.entityKind,
        entityId: pt.entityId,
        label: pt.label,
        status: pt.status,
      };
    }
  }

  // 4. Check Tracks (segments, facilities, depot leads)
  const pt: Point2D = { x, y };
  let bestEffDist = tol;
  let bestTrack: HitResult | null = null;

  for (const tr of ir.tracks) {
    if (tr.points.length < 2) continue;
    const halfW = (tr.width || 0) / 2;
    const pad = tol + halfW;
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const p of tr.points) {
      if (p.x < minX) minX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.x > maxX) maxX = p.x;
      if (p.y > maxY) maxY = p.y;
    }
    if (x < minX - pad || x > maxX + pad || y < minY - pad || y > maxY + pad) {
      continue;
    }

    for (let i = 0; i < tr.points.length - 1; i++) {
      const distSq = pointToSegmentDistSq(pt, tr.points[i], tr.points[i + 1]);
      const effDist = Math.max(0, Math.sqrt(distSq) - halfW);
      if (effDist <= bestEffDist) {
        bestEffDist = effDist;
        bestTrack = {
          entityKind: tr.entityKind,
          entityId: tr.entityId,
          label: tr.label ?? tr.entityId,
          status: tr.status,
          note: tr.note,
        };
      }
    }
  }

  return bestTrack;
}
