import type { LineData, StatusSummary } from '../schema.js';
import { getStatusMeta, normalizeStatus } from '../statuses.js';

export function computeLineStats(data: LineData): StatusSummary {
  const visibleStations = data.stations.filter(
    (s) => !s.hide && s.type !== 'virtual_end',
  );
  const statusBreakdown: Record<string, number> = {};

  let weightSum = 0;
  let weightCount = 0;
  let operatingStations = 0;

  for (const st of visibleStations) {
    const canonical = normalizeStatus(st.status);
    statusBreakdown[canonical] = (statusBreakdown[canonical] ?? 0) + 1;
    if (canonical === '运营中') operatingStations++;
    const meta = getStatusMeta(canonical);
    weightSum += st.progress ?? meta.weight;
    weightCount++;
  }

  let operatingSegments = 0;
  for (const seg of data.segments) {
    const canonical = normalizeStatus(seg.status);
    if (canonical === '运营中') operatingSegments++;
    const meta = getStatusMeta(canonical);
    weightSum += seg.progress ?? meta.weight;
    weightCount++;
  }

  const completionPercent =
    weightCount > 0 ? Math.round((weightSum / weightCount) * 10) / 10 : 0;

  return {
    completionPercent,
    totalStations: visibleStations.length,
    operatingStations,
    totalSegments: data.segments.length,
    operatingSegments,
    statusBreakdown,
  };
}
