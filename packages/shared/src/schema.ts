import { z } from 'zod';
import { isKnownStatus } from './statuses.js';

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype', 'toString', 'valueOf', 'hasOwnProperty']);

export const SafeHttpUrlSchema = z
  .string()
  .trim()
  .max(2048)
  .refine((val) => {
    try {
      const parsed = new URL(val);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
      return false;
    }
  }, '仅支持 http:// 或 https:// 协议链接');

export const SafeLocalOrHttpUrlSchema = z
  .string()
  .trim()
  .max(2048)
  .refine((val) => {
    if (!val) return false;
    if (val.startsWith('/')) {
      return !val.startsWith('//') && !/[\s"'()<>\\]/.test(val);
    }
    try {
      const parsed = new URL(val);
      return (
        (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
        !/[\s"'()<>\\]/.test(val)
      );
    } catch {
      return false;
    }
  }, '仅支持站内相对路径（以 / 开头）或 http(s) 链接');

export const SafeUploadUrlSchema = z
  .string()
  .trim()
  .regex(/^\/uploads\/[a-zA-Z0-9._-]+$/, '凭证图片地址仅支持本站已上传图片');

export const IsoDateSchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, '日期格式需为 YYYY-MM-DD')
  .refine((val) => {
    const [y, m, d] = val.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return (
      dt.getUTCFullYear() === y &&
      dt.getUTCMonth() + 1 === m &&
      dt.getUTCDate() === d
    );
  }, '无效的日历日期');

export const SafeStatusSchema = z
  .string()
  .trim()
  .min(1)
  .max(40)
  .refine((val) => !FORBIDDEN_KEYS.has(val) && isKnownStatus(val), '不支持的施工状态值');

export const StationTypeSchema = z.enum([
  'station',
  'ventilation_shaft',
  'virtual_end',
]);

export const PlatformTypeSchema = z.enum([
  'island',
  'side',
  'double-island-4',
  'double-island-3',
  'double-island-reserved',
  'island-2side-3',
  'stacked',
  'single',
]);

export const StationSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  status: z.string().min(1),
  type: StationTypeSchema.default('station'),
  platformType: PlatformTypeSchema.default('island'),
  sidePlatformsInactive: z.boolean().optional(),
  stackedUpperRail: z.enum(['top', 'bottom']).optional(),
  stackedFloorLabels: z.tuple([z.string().min(1), z.string().min(1)]).optional(),
  hide: z.boolean().default(false),
  branchId: z.string().optional(),
  yLevel: z.number().default(0),
  transferLines: z.array(z.string()).default([]),
  note: z.string().optional(),
  progress: z.number().min(0).max(100).optional(),
});

export const SegmentDirectionSchema = z.enum([
  'up',
  'down',
  'up&down',
  'express-up',
  'express-down',
]);

export const CustomTrackPointSchema = z.object({
  stationId: z.string().min(1),
  dx: z.number(),
  trackSlot: z.number(),
});

export const SegmentSchema = z.object({
  id: z.string().min(1),
  source: z.string().min(1),
  target: z.string().min(1),
  direction: SegmentDirectionSchema.default('up'),
  trackType: z.enum(['double', 'single']).default('double'),
  status: z.string().min(1),
  progress: z.number().min(0).max(100).optional(),
  style: z.enum(['solid', 'dashed', 'abandoned']).optional(),
  waypoints: z.array(CustomTrackPointSchema).optional(),
  label: z.string().optional(),
  note: z.string().optional(),
});

export const SideSchema = z.enum(['west', 'east']);

const FacilityBaseSchema = z.object({
  id: z.string().min(1),
  stationId: z.string().min(1),
  side: SideSchema,
  order: z.number().int().min(0).default(0),
  status: z.string().optional(),
  note: z.string().optional(),
});

export const CrossoverFacilitySchema = FacilityBaseSchema.extend({
  kind: z.literal('crossover'),
  crossoverType: z.enum([
    'up-down',
    'down-up',
    'double',
    'scissors',
    'double-slip',
  ]),
});

export const CenterTrackFacilitySchema = FacilityBaseSchema.extend({
  kind: z.literal('center-track'),
  trackLayout: z.enum([
    'single-stub',
    'through',
    'double-stub',
    'double-stub-return',
    'triple-stub',
  ]),
  length: z.number().min(24).default(70),
  placement: z.enum(['outside', 'in-station']).default('outside'),
  connectFrom: z.enum(['both', 'up', 'down']).default('both'),
  hasScissors: z.boolean().optional(),
  hasReturnScissors: z.boolean().optional(),
  outerTracks: z.boolean().optional(),
});

export const SidingFacilitySchema = FacilityBaseSchema.extend({
  kind: z.literal('siding'),
  fromTrack: z.enum(['up', 'down']).default('down'),
  direction: z.enum(['out-up', 'out-down']),
  facing: z.enum(['away-from-station', 'toward-station']).optional(),
  sidingType: z.enum(['siding', 'safety', 'connecting', 'abandoned']).default('siding'),
  hasBufferStop: z.boolean().optional(),
  length: z.number().positive().default(46),
  label: z.string().optional(),
  targetLineName: z.string().optional(),
});

export const TailTrackFacilitySchema = FacilityBaseSchema.extend({
  kind: z.literal('tail-track'),
  length: z.number().positive().default(68),
  hasBufferStop: z.boolean().default(true),
  trackCount: z.union([z.literal(1), z.literal(2)]).default(2),
  extendPastFacilities: z.boolean().optional(),
  targetLineName: z.string().optional(),
});

export const BalloonLoopFacilitySchema = FacilityBaseSchema.extend({
  kind: z.literal('balloon-loop'),
  radius: z.number().min(12).default(28),
  throughTrack: z
    .object({
      label: z.string().min(1),
      targetLineName: z.string().optional(),
      length: z.number().positive().default(54),
      style: z.enum(['solid', 'dashed', 'abandoned']).default('dashed'),
      status: z.string().optional(),
    })
    .optional(),
});

export const PassingLoopFacilitySchema = FacilityBaseSchema.extend({
  kind: z.literal('passing-loop'),
  sides: z.enum(['both', 'up-only', 'down-only']).default('both'),
  position: z.enum(['outer', 'inner']).optional(),
  length: z.number().positive().default(72),
});

export const FacilitySchema = z.discriminatedUnion('kind', [
  CrossoverFacilitySchema,
  CenterTrackFacilitySchema,
  SidingFacilitySchema,
  TailTrackFacilitySchema,
  BalloonLoopFacilitySchema,
  PassingLoopFacilitySchema,
]);

export const DepotAnchorSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('station'),
    stationId: z.string().min(1),
    side: SideSchema,
    leadType: z.enum(['single', 'double', 'eight-way']).default('single'),
    straddleStation: z.boolean().optional(),
    straddleCrossoverId: z.string().min(1).optional(),
    tapCrossoverIds: z.tuple([z.string().min(1), z.string().min(1)]).optional(),
    customLeadTrackIds: z.array(z.string().min(1)).min(1).max(3).optional(),
    ySide: z.enum(['up', 'down']).default('up'),
    leadLength: z.number().positive().default(56),
    yDistance: z.number().min(28).default(74),
  }),
  z.object({
    type: z.literal('facility-end'),
    facilityId: z.string().min(1),
    ySide: z.enum(['up', 'down']).default('down'),
    nonConnectingCrossing: z.boolean().optional(),
    bendLength: z.number().min(8).default(34),
    yDistance: z.number().min(28).default(64),
  }),
]);

export const DepotSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  status: z.string().min(1),
  note: z.string().optional(),
  anchor: DepotAnchorSchema,
});

export const CustomTrackSchema = z.object({
  id: z.string().min(1),
  points: z.array(CustomTrackPointSchema).min(2),
  status: z.string().min(1),
  style: z.enum(['solid', 'dashed', 'abandoned']).optional(),
  hasBridgeGap: z.boolean().default(false),
  bufferStopAt: z.enum(['start', 'end', 'both']).optional(),
  label: z.string().optional(),
  labelPlacement: z.enum(['auto', 'above-mid', 'below-mid']).optional(),
  note: z.string().optional(),
});

export const LineTopologySchema = z.enum(['linear', 'branch', 'loop']);

export const LineDataSchema = z.object({
  topology: LineTopologySchema.default('linear'),
  directions: z.object({
    up: z.string().min(1),
    down: z.string().min(1),
    upRail: z.enum(['top', 'bottom']).optional(),
  }).optional(),
  stations: z.array(StationSchema).min(1),
  segments: z.array(SegmentSchema).default([]),
  facilities: z.array(FacilitySchema).default([]),
  depots: z.array(DepotSchema).default([]),
  customTracks: z.array(CustomTrackSchema).default([]),
}).superRefine((data, ctx) => {
  const checkUnique = (items: Array<{ id: string }>, pathName: string) => {
    const seen = new Set<string>();
    for (let i = 0; i < items.length; i++) {
      const id = items[i].id;
      if (seen.has(id)) {
        ctx.addIssue({
          code: 'custom',
          path: [pathName, i, 'id'],
          message: `Duplicate id "${id}" in ${pathName}`,
        });
      }
      seen.add(id);
    }
  };
  checkUnique(data.stations, 'stations');
  checkUnique(data.segments, 'segments');
  checkUnique(data.facilities, 'facilities');
  checkUnique(data.depots, 'depots');
  checkUnique(data.customTracks, 'customTracks');

  const stationById = new Map(data.stations.map((station) => [station.id, station]));
  const facilityById = new Map(data.facilities.map((facility) => [facility.id, facility]));
  const issueAt = (path: (string | number)[], message: string) =>
    ctx.addIssue({ code: 'custom', path, message });

  data.segments.forEach((seg, i) => {
    if (!stationById.has(seg.source)) {
      issueAt(['segments', i, 'source'], `Segment source "${seg.source}" is not a station id`);
    }
    if (!stationById.has(seg.target)) {
      issueAt(['segments', i, 'target'], `Segment target "${seg.target}" is not a station id`);
    }
    seg.waypoints?.forEach((wp, j) => {
      if (!stationById.has(wp.stationId)) {
        issueAt(['segments', i, 'waypoints', j, 'stationId'], `Waypoint station "${wp.stationId}" does not exist`);
      }
    });
    if (seg.direction === 'express-up' || seg.direction === 'express-down') {
      for (const endpoint of [seg.source, seg.target]) {
        const st = stationById.get(endpoint);
        if (st && !['island', 'stacked', 'single'].includes(st.platformType)) {
          issueAt(
            ['segments', i, 'direction'],
            `Express track at "${endpoint}" requires island/stacked/single platforms; side and double-island platforms would sit on the express rail`,
          );
        }
      }
    }
  });

  const passingLoopCount = new Map<string, number>();
  data.facilities.forEach((f, i) => {
    if (!stationById.has(f.stationId)) {
      issueAt(['facilities', i, 'stationId'], `Facility station "${f.stationId}" does not exist`);
    }
    if (f.kind === 'passing-loop') {
      const count = (passingLoopCount.get(f.stationId) ?? 0) + 1;
      passingLoopCount.set(f.stationId, count);
      if (count > 1) {
        issueAt(['facilities', i, 'stationId'], `Station "${f.stationId}" already has a passing-loop; merge both sides into one facility`);
      }
      if (f.position === 'inner') {
        if (f.sides !== 'both') {
          issueAt(['facilities', i, 'sides'], 'Inner passing-loop requires sides "both"');
        }
        const st = stationById.get(f.stationId);
        if (st && !['side', 'double-island-4', 'double-island-3', 'double-island-reserved', 'single'].includes(st.platformType)) {
          issueAt(['facilities', i, 'position'], `Inner passing-loop at "${f.stationId}" conflicts with platformType "${st.platformType}"`);
        }
      }
    }
  });

  data.depots.forEach((d, i) => {
    const anchor = d.anchor;
    if (anchor.type === 'station') {
      if (!stationById.has(anchor.stationId)) {
        issueAt(['depots', i, 'anchor', 'stationId'], `Depot station "${anchor.stationId}" does not exist`);
      }
      const sideCrossovers = data.facilities.filter(
        (f) => f.kind === 'crossover' && f.stationId === anchor.stationId && f.side === anchor.side,
      );
      if (anchor.straddleCrossoverId && !sideCrossovers.some((f) => f.id === anchor.straddleCrossoverId)) {
        issueAt(
          ['depots', i, 'anchor', 'straddleCrossoverId'],
          `straddleCrossoverId "${anchor.straddleCrossoverId}" must be a crossover on the same station and side`,
        );
      }
      anchor.tapCrossoverIds?.forEach((tid, j) => {
        if (!sideCrossovers.some((f) => f.id === tid)) {
          issueAt(['depots', i, 'anchor', 'tapCrossoverIds', j], `tapCrossoverId "${tid}" must be a crossover on the same station and side`);
        }
      });
    } else {
      const target = facilityById.get(anchor.facilityId);
      if (!target) {
        issueAt(['depots', i, 'anchor', 'facilityId'], `facility-end target "${anchor.facilityId}" does not exist`);
      } else if (
        target.kind !== 'center-track' ||
        target.placement === 'in-station' ||
        !['single-stub', 'double-stub', 'triple-stub'].includes(target.trackLayout)
      ) {
        issueAt(
          ['depots', i, 'anchor', 'facilityId'],
          'facility-end anchor requires an outside single-stub / double-stub / triple-stub center track',
        );
      }
    }
  });

  data.customTracks.forEach((ct, i) => {
    ct.points.forEach((p, j) => {
      if (!stationById.has(p.stationId)) {
        issueAt(['customTracks', i, 'points', j, 'stationId'], `Custom track station "${p.stationId}" does not exist`);
      }
    });
  });

  const customTracks = new Map(data.customTracks.map((track) => [track.id, track]));
  const visibleStations = new Set(data.stations.filter((station) => !station.hide && station.type !== 'virtual_end').map((station) => station.id));
  const assignedLeads = new Set<string>();
  data.depots.forEach(({ anchor }, depotIndex) => {
    if (anchor.type !== 'station' || !anchor.customLeadTrackIds) return;
    let firstEnd: CustomTrack['points'][number] | undefined;
    const endOffsets = new Set<number>();
    anchor.customLeadTrackIds.forEach((id, leadIndex) => {
      const issue = (message: string) => ctx.addIssue({
        code: 'custom',
        path: ['depots', depotIndex, 'anchor', 'customLeadTrackIds', leadIndex],
        message,
      });
      const track = customTracks.get(id);
      if (!track || !visibleStations.has(anchor.stationId) || track.points.some((p) => !visibleStations.has(p.stationId))) {
        issue(`Depot lead "${id}" must reference an existing custom track and visible stations`);
        return;
      }
      if (assignedLeads.has(id)) issue(`Depot lead "${id}" is assigned more than once`);
      assignedLeads.add(id);
      if (track.bufferStopAt === 'end' || track.bufferStopAt === 'both') {
        issue(`Depot lead "${id}" must not end at a buffer stop`);
      }
      const end = track.points[track.points.length - 1];
      firstEnd ??= end;
      if (end.stationId !== firstEnd.stationId || end.trackSlot !== firstEnd.trackSlot || endOffsets.has(end.dx)) {
        issue(`Depot lead "${id}" must end at a distinct point on the same depot edge`);
      }
      endOffsets.add(end.dx);
    });
  });
});

export type Station = z.infer<typeof StationSchema>;
export type StationInput = z.input<typeof StationSchema>;
export type Segment = z.infer<typeof SegmentSchema>;
export type SegmentInput = z.input<typeof SegmentSchema>;
export type Facility = z.infer<typeof FacilitySchema>;
export type FacilityInput = z.input<typeof FacilitySchema>;
export type Depot = z.infer<typeof DepotSchema>;
export type DepotInput = z.input<typeof DepotSchema>;
export type CustomTrack = z.infer<typeof CustomTrackSchema>;
export type LineData = z.infer<typeof LineDataSchema>;
export type LineDataInput = z.input<typeof LineDataSchema>;

// API DTO Schemas
export const StatusSummarySchema = z.object({
  completionPercent: z.number(),
  totalStations: z.number(),
  operatingStations: z.number(),
  totalSegments: z.number(),
  operatingSegments: z.number(),
  statusBreakdown: z.record(z.string(), z.number()),
});

export const LineSummarySchema = z.object({
  id: z.number(),
  cityCode: z.string(),
  code: z.string(),
  name: z.string(),
  lineColor: z.string(),
  topology: LineTopologySchema,
  logoUrl: z.string().nullable().optional(),
  backgroundUrl: z.string().nullable().optional(),
  published: z.boolean(),
  updatedAt: z.string(),
  statusSummary: StatusSummarySchema,
});

export const CityWithLinesSchema = z.object({
  code: z.string(),
  name: z.string(),
  logoUrl: z.string().nullable().optional(),
  sortOrder: z.number(),
  lines: z.array(LineSummarySchema),
});

export const MilestoneSchema = z.object({
  id: z.number(),
  lineId: z.number(),
  eventDate: z.string(),
  title: z.string(),
  description: z.string().nullable().optional(),
  targetType: z.enum(['station', 'segment', 'facility', 'depot', 'line']),
  targetId: z.string().nullable().optional(),
  sourceUrl: z.string().nullable().optional(),
  createdAt: z.string(),
});

export const SubmissionTargetTypeSchema = z.enum([
  'station',
  'segment',
  'facility',
  'depot',
]);

export const SubmissionCreateSchema = z.object({
  cityCode: z.string().min(1).max(60),
  lineCode: z.string().min(1).max(60),
  targetType: SubmissionTargetTypeSchema,
  targetId: z.string().min(1).max(120),
  targetLabel: z.string().min(1).max(120),
  proposedStatus: SafeStatusSchema,
  proposedProgress: z.number().min(0).max(100).optional(),
  eventDate: IsoDateSchema.optional().or(z.literal('')),
  description: z.string().min(2).max(1000),
  sourceUrl: SafeHttpUrlSchema.optional().or(z.literal('')),
  evidenceImageUrl: SafeUploadUrlSchema.optional().or(z.literal('')),
  submitterNickname: z.string().min(1).max(60).default('热心网友'),
  contact: z.string().max(120).optional(),
});

export type StatusSummary = z.infer<typeof StatusSummarySchema>;
export type LineSummary = z.infer<typeof LineSummarySchema>;
export type CityWithLines = z.infer<typeof CityWithLinesSchema>;
export type Milestone = z.infer<typeof MilestoneSchema>;
export type SubmissionCreate = z.infer<typeof SubmissionCreateSchema>;
