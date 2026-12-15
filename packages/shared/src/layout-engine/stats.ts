import type { LineData, StatusSummary } from '../schema.js';
import { getStatusMeta, normalizeStatus } from '../statuses.js';

export function computeLineStats(data: LineData): StatusSummary {
  const visibleStations = data.stations.filter(
    (s) => !s.hide && s.type !== 'virtual_end',
  );
  const visibleStationIds = new Set(visibleStations.map((s) => s.id));
  const passengerStations = visibleStations.filter(
    (s) => s.type !== 'ventilation_shaft',
  );

  const breakdownMap: Record<string, number> = Object.create(null);

  let weightSum = 0;
  let weightCount = 0;
  let operatingStations = 0;

  for (const st of passengerStations) {
    const canonical = normalizeStatus(st.status);
    breakdownMap[canonical] = (breakdownMap[canonical] ?? 0) + 1;
    if (canonical === '运营中') operatingStations++;
    if (canonical !== '废弃') {
      const meta = getStatusMeta(canonical);
      weightSum += st.progress ?? meta.weight;
      weightCount++;
    }
  }

  const visibleSegments = data.segments.filter(
    (seg) => visibleStationIds.has(seg.source) && visibleStationIds.has(seg.target),
  );
  let operatingSegments = 0;
  for (const seg of visibleSegments) {
    const canonical = normalizeStatus(seg.status);
    if (canonical === '运营中') operatingSegments++;
    if (canonical !== '废弃') {
      const meta = getStatusMeta(canonical);
      weightSum += seg.progress ?? meta.weight;
      weightCount++;
    }
  }

  const completionPercent =
    weightCount > 0 ? Math.round((weightSum / weightCount) * 10) / 10 : 0;

  const statusBreakdown: Record<string, number> = {};
  for (const [k, v] of Object.entries(breakdownMap)) {
    statusBreakdown[k] = v;
  }

  return {
    completionPercent,
    totalStations: passengerStations.length,
    operatingStations,
    totalSegments: visibleSegments.length,
    operatingSegments,
    statusBreakdown,
  };
}
