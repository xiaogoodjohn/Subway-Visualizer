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
  // 1. Check Stations first (highest priority)
  for (let i = ir.stations.length - 1; i >= 0; i--) {
    const st = ir.stations[i];
    const hitR = st.radius + Math.max(4, tolerance * 0.4);
    const dx = x - st.x;
    const dy = y - st.y;
    if (st.type === 'ventilation_shaft') {
      if (Math.abs(dx) <= hitR && Math.abs(dy) <= hitR) {
        return {
          entityKind: 'station',
          entityId: st.id,
          label: st.name,
          status: st.status,
          note: st.note,
        };
      }
    } else if (dx * dx + dy * dy <= hitR * hitR) {
      return {
        entityKind: 'station',
        entityId: st.id,
        label: st.name,
        status: st.status,
        note: st.note,
      };
    }
  }

  // 2. Check Depots
  for (let i = ir.depots.length - 1; i >= 0; i--) {
    const dep = ir.depots[i];
    if (
      x >= dep.x - 4 &&
      x <= dep.x + dep.width + 4 &&
      y >= dep.y - 4 &&
      y <= dep.y + dep.height + 4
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

  // 3. Check Tracks (segments, facilities, depot leads)
  const pt: Point2D = { x, y };
  const maxDistSq = tolerance * tolerance;
  let bestDistSq = maxDistSq;
  let bestTrack: HitResult | null = null;

  for (const tr of ir.tracks) {
    for (let i = 0; i < tr.points.length - 1; i++) {
      const distSq = pointToSegmentDistSq(pt, tr.points[i], tr.points[i + 1]);
      if (distSq <= bestDistSq) {
        bestDistSq = distSq;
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
