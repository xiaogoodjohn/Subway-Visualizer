import { describe, expect, it } from 'vitest';
import { LineDataSchema, type LineDataInput } from '@subway/shared';
import { diffLineData, mergeLineData } from '../db/merge.js';

function makeLine(overrides: Partial<LineDataInput> = {}) {
  return LineDataSchema.parse({
    topology: 'linear',
    directions: { up: 's1', down: 's2', upRail: 'top' },
    stations: [
      { id: 's1', name: '一站', status: '主体结构封顶' },
      { id: 's2', name: '二站', status: '未施工' },
    ],
    segments: [
      { id: 'seg_1_2_up', source: 's1', target: 's2', direction: 'up', trackType: 'double', status: '未施工' },
      { id: 'seg_1_2_down', source: 's1', target: 's2', direction: 'down', trackType: 'double', status: '未施工' },
    ],
    facilities: [
      { id: 'fac_1', kind: 'center-track', stationId: 's1', side: 'east', order: 0, trackLayout: 'single-stub', length: 56, status: '未施工' },
    ],
    depots: [],
    customTracks: [],
    ...overrides,
  });
}

describe('Three-way LineData merge and diff', () => {
  it('merges disjoint webpage edits and seed additions cleanly without conflicts', () => {
    const base = makeLine();
    const local = makeLine({
      facilities: [
        { id: 'fac_1', kind: 'center-track', stationId: 's1', side: 'east', order: 0, trackLayout: 'single-stub', length: 56, status: '土方&主体施工' },
      ],
    });
    const seed = makeLine({
      directions: { up: 's1', down: 's3', upRail: 'top' },
      stations: [
        { id: 's1', name: '一站', status: '主体结构封顶' },
        { id: 's2', name: '二站', status: '未施工' },
        { id: 's3', name: '三站', status: '未施工', transferLines: ['Z4线'] },
      ],
      segments: [
        { id: 'seg_1_2_up', source: 's1', target: 's2', direction: 'up', trackType: 'double', status: '未施工' },
        { id: 'seg_1_2_down', source: 's1', target: 's2', direction: 'down', trackType: 'double', status: '未施工' },
        { id: 'seg_2_3_up', source: 's2', target: 's3', direction: 'up', trackType: 'double', status: '未施工' },
        { id: 'seg_2_3_down', source: 's2', target: 's3', direction: 'down', trackType: 'double', status: '未施工' },
      ],
      depots: [
        {
          id: 'dep_south',
          name: '南端停车场',
          status: '规划中',
          anchor: { type: 'station', stationId: 's3', side: 'east', leadType: 'double', ySide: 'up', leadLength: 48, yDistance: 80 },
        },
      ],
    });

    const result = mergeLineData(base, local, seed);
    expect(result.changed).toBe(true);
    expect(result.conflicts).toHaveLength(0);
    expect(result.localEditsPreserved).toBeGreaterThan(0);
    expect(result.seedChangesApplied).toBeGreaterThan(0);
    expect(result.data.directions?.down).toBe('s3');
    expect(result.data.stations.map((s) => s.id)).toEqual(['s1', 's2', 's3']);
    expect(result.data.depots.map((d) => d.id)).toEqual(['dep_south']);
    expect(result.data.facilities.find((f) => f.id === 'fac_1')?.status).toBe('土方&主体施工');
  });

  it('preserves local webpage value on same-field conflict and reports the conflict', () => {
    const base = makeLine();
    const local = makeLine({
      stations: [
        { id: 's1', name: '一站', status: '铺轨' },
        { id: 's2', name: '二站', status: '未施工' },
      ],
    });
    const seed = makeLine({
      stations: [
        { id: 's1', name: '一站', status: '装修', note: '新增百科备注' },
        { id: 's2', name: '二站', status: '未施工' },
      ],
    });

    const result = mergeLineData(base, local, seed);
    expect(result.changed).toBe(true);
    expect(result.conflicts).toHaveLength(1);
    expect(result.conflicts[0]).toMatchObject({
      collection: 'stations',
      itemId: 's1',
      field: 'status',
      localValue: '铺轨',
      seedValue: '装修',
      resolution: 'kept-local',
    });
    const s1 = result.data.stations.find((s) => s.id === 's1')!;
    expect(s1.status).toBe('铺轨');
    expect(s1.note).toBe('新增百科备注');
  });

  it('keeps locally added items and respects untouched deletions', () => {
    const base = makeLine({
      stations: [
        { id: 's1', name: '一站', status: '主体结构封顶' },
        { id: 's2', name: '二站', status: '未施工' },
        { id: 's_obsolete', name: '待删站', status: '规划中' },
      ],
    });
    const local = makeLine({
      stations: [
        { id: 's1', name: '一站', status: '主体结构封顶' },
        { id: 's_custom', name: '网页临时加站', status: '规划中' },
        { id: 's2', name: '二站', status: '未施工' },
        { id: 's_obsolete', name: '待删站', status: '规划中' },
      ],
    });
    const seed = makeLine({
      stations: [
        { id: 's1', name: '一站', status: '主体结构封顶' },
        { id: 's2', name: '二站', status: '已贯通' },
        { id: 's3', name: '三站', status: '未施工' },
      ],
    });

    const result = mergeLineData(base, local, seed);
    expect(result.conflicts).toHaveLength(0);
    expect(result.data.stations.map((s) => s.id)).toEqual(['s1', 's_custom', 's2', 's3']);
    expect(result.data.stations.find((s) => s.id === 's2')?.status).toBe('已贯通');
  });

  it('handles facility kind changes atomically without schema errors', () => {
    const base = makeLine();
    const local = makeLine({
      facilities: [
        { id: 'fac_1', kind: 'center-track', stationId: 's1', side: 'east', order: 0, trackLayout: 'single-stub', length: 56, status: '铺轨' },
      ],
    });
    const seed = makeLine({
      facilities: [
        { id: 'fac_1', kind: 'crossover', stationId: 's1', side: 'east', order: 0, crossoverType: 'double', status: '已贯通' },
      ],
    });

    const result = mergeLineData(base, local, seed);
    expect(result.conflicts).toHaveLength(1);
    expect(result.data.facilities[0].kind).toBe('center-track');
    expect(result.data.facilities[0].status).toBe('铺轨');
  });

  it('diffs seed vs local line data accurately', () => {
    const seed = makeLine();
    const local = makeLine({
      stations: [
        { id: 's1', name: '一站', status: '运营中' },
        { id: 's2', name: '二站', status: '未施工' },
        { id: 's_extra', name: '加站', status: '规划中' },
      ],
      facilities: [],
    });

    const diffs = diffLineData(seed, local);
    expect(diffs).toEqual([
      { collection: 'stations', kind: 'changed', itemId: 's1', field: 'status', seedValue: '主体结构封顶', localValue: '运营中' },
      { collection: 'stations', kind: 'added', itemId: 's_extra', localValue: local.stations[2] },
      { collection: 'facilities', kind: 'removed', itemId: 'fac_1', seedValue: seed.facilities[0] },
    ]);
  });
});
