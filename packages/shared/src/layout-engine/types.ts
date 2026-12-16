import type { LineData, Station, Segment, Facility, Depot, CustomTrack } from '../schema.js';

export interface Point2D {
  x: number;
  y: number;
}

export type EntityKind = 'station' | 'segment' | 'facility' | 'depot' | 'custom-track';

export interface IRTrack {
  id: string;
  entityKind: EntityKind;
  entityId: string;
  label?: string;
  points: Point2D[];
  drawParts?: Point2D[][];
  status: string;
  width: number;
  style?: 'solid' | 'dashed' | 'abandoned';
  isMainLine?: boolean;
  progress?: number;
  note?: string;
  meta?: Record<string, string | number | boolean | undefined>;
}

export interface IRBridgeGap {
  id: string;
  x: number;
  y: number;
  angleDeg: number;
  width: number;
}

export interface IRTurnoutMark {
  id: string;
  x: number;
  y: number;
  kind: 'crossover-center' | 'double-slip' | 'switch';
  status: string;
}

export interface IRBufferStop {
  id: string;
  x: number;
  y: number;
  halfHeight?: number;
  dir: 1 | -1; // 1 = facing east (bar on right), -1 = facing west (bar on left)
  status: string;
}

export interface IRPlatformRect {
  x: number;
  y: number;
  width: number;
  height: number;
  rx?: number;
  strokeWidth?: number;
  layer?: 'normal' | 'stacked-upper' | 'stacked-lower' | 'inactive';
}

export interface IRStationNode {
  id: string;
  name: string;
  x: number;
  y: number;
  radius: number;
  halfWidth: number;
  topY: number;
  bottomY: number;
  platforms: IRPlatformRect[];
  hasInStationTrack?: boolean;
  hasPassingLoop?: boolean;
  railCapWest?: boolean;
  railCapEast?: boolean;
  isSingleTrack?: boolean;
  status: string;
  type: Station['type'];
  platformType: Station['platformType'];
  stackedUpperRail?: 'top' | 'bottom';
  stackedTopFloor?: string;
  stackedBottomFloor?: string;
  transferLines: string[];
  note?: string;
  progress?: number;
  yLevel: number;
}

export interface IRDepotBox {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  status: string;
  note?: string;
  connectionLabel: string;
}

export interface IRPortalArrow {
  id: string;
  entityKind: EntityKind;
  entityId: string;
  x: number;
  y: number;
  dir: 1 | -1;
  label: string;
  hideLabel?: boolean;
  status: string;
  portalType: 'loop-wrap' | 'connecting-line';
}

export interface IRLabel {
  id: string;
  x: number;
  y: number;
  text: string;
  anchor: 'start' | 'middle' | 'end';
  priority: 'primary' | 'secondary';
  italic?: boolean;
  colorHint?: 'muted' | 'normal';
  transferLines?: string[];
  placement?: 'below' | 'above';
}

export interface LayoutBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
}

export interface CompiledLineIR {
  topology: LineData['topology'];
  tracks: IRTrack[];
  bridges: IRBridgeGap[];
  turnouts: IRTurnoutMark[];
  bufferStops: IRBufferStop[];
  stations: IRStationNode[];
  depots: IRDepotBox[];
  portals: IRPortalArrow[];
  labels: IRLabel[];
  stationPositions: Record<string, Point2D>;
  bounds: LayoutBounds;
  sourceData: {
    stationsById: Record<string, Station>;
    segmentsById: Record<string, Segment>;
    facilitiesById: Record<string, Facility>;
    depotsById: Record<string, Depot>;
    customTracksById: Record<string, CustomTrack>;
  };
}
