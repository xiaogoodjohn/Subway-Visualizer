import type { IRTrack } from '@subway/shared';

export function trackSvgPath(track: IRTrack): string {
  return (track.drawParts ?? [track.points]).map((points) =>
    points.map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(' '),
  ).join(' ');
}
