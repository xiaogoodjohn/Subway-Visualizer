import { describe, expect, it } from 'vitest';
import {
  LineDataSchema,
  canAccessCity,
  canAccessCityScope,
  canAccessLineScope,
  compileLineLayout,
  computeLineStats,
  getStatusColor,
  getStatusTextColor,
  hasPermission,
  hitTestIR,
  normalizeAdminRole,
  validatePasswordStrength,
} from '../index.js';
import { SEED_LINES } from '../../../../apps/api/src/db/seed-data.js';

function getLine(cityCode: string, lineCode: string) {
  const found = SEED_LINES.find(
    (l) => l.cityCode === cityCode && l.code === lineCode,
  );
  if (!found) throw new Error(`Missing seed line ${cityCode}/${lineCode}`);
  return LineDataSchema.parse(found.data);
}

describe('Shared Layout Engine & Track Geometry Compiler', () => {
  it('validates all 16 migrated seed lines via Zod schema', () => {
    expect(SEED_LINES).toHaveLength(16);
    for (const line of SEED_LINES) {
      const parsed = LineDataSchema.parse(line.data);
      const ir = compileLineLayout(parsed);
      expect(ir.stations.length).toBeGreaterThan(0);
      expect(Number.isFinite(ir.bounds.width)).toBe(true);
      expect(Number.isFinite(ir.bounds.height)).toBe(true);
    }
  });

  it('compiles all 13 Tianjin lines with valid references, zero station overlap, and complete facility/depot IR', () => {
    const tianjinLines = SEED_LINES.filter((l) => l.cityCode === 'tianjin');
    expect(tianjinLines).toHaveLength(13);

    for (const line of tianjinLines) {
      const data = LineDataSchema.parse(line.data);
      const ir = compileLineLayout(data);
      const stationIds = new Set(data.stations.map((s) => s.id));
      const facilityIds = new Set(data.facilities.map((f) => f.id));

      // All IDs unique within each collection
      expect(stationIds.size).toBe(data.stations.length);
      expect(new Set(data.segments.map((s) => s.id)).size).toBe(data.segments.length);
      expect(facilityIds.size).toBe(data.facilities.length);
      expect(new Set(data.depots.map((d) => d.id)).size).toBe(data.depots.length);
      expect(new Set(data.customTracks.map((c) => c.id)).size).toBe(data.customTracks.length);

      // No floating terminal facilities: outer side of first/last main station must have tail-track or balloon-loop if any facility/station-depot sits on it
      const mainOrdered = data.stations.filter((s) => !s.hide && s.type !== 'virtual_end' && s.yLevel === 0);
      const terminalChecks: Array<{ stId: string; side: 'west' | 'east' }> = [
        { stId: mainOrdered[0].id, side: 'west' },
        { stId: mainOrdered[mainOrdered.length - 1].id, side: 'east' },
      ];
      for (const { stId, side } of terminalChecks) {
        const sideFacs = data.facilities.filter((f) => f.stationId === stId && f.side === side);
        const sideDepots = data.depots.filter(
          (d) => d.anchor.type === 'station' && d.anchor.stationId === stId && d.anchor.side === side,
        );
        const nonTailFacs = sideFacs.filter((f) => f.kind !== 'tail-track' && f.kind !== 'balloon-loop');
        const hasLoop = sideFacs.some((f) => f.kind === 'balloon-loop');
        const dirSign = side === 'west' ? -1 : 1;
        const hasBridgedCenterDepot =
          sideDepots.length === 0 &&
          nonTailFacs.length === 1 &&
          nonTailFacs[0].kind === 'center-track' &&
          data.depots.some(
            (d) => d.anchor.type === 'facility-end' && d.anchor.facilityId === nonTailFacs[0].id,
          ) &&
          data.customTracks.some(
            (ct) =>
              ct.points.some((p) => p.stationId === stId && p.dx === 0 && p.trackSlot === -1) &&
              ct.points.some((p) => p.stationId === stId && p.dx === dirSign * 36 && p.trackSlot === -1),
          ) &&
          data.customTracks.some(
            (ct) =>
              ct.points.some((p) => p.stationId === stId && p.dx === 0 && p.trackSlot === 1) &&
              ct.points.some((p) => p.stationId === stId && p.dx === dirSign * 36 && p.trackSlot === 1),
          );
        if ((nonTailFacs.length > 0 || sideDepots.length > 0) && !hasLoop && !hasBridgedCenterDepot) {
          const tails = sideFacs.filter((f) => f.kind === 'tail-track');
          expect(tails.length, `${line.code} ${stId} ${side} must have tail-track`).toBeGreaterThan(0);
          const tailTracks = ir.tracks.filter((t) => tails.some((tf) => tf.id === t.entityId));
          const tailMinX = Math.min(...tailTracks.flatMap((t) => t.points.map((p) => p.x)));
          const tailMaxX = Math.max(...tailTracks.flatMap((t) => t.points.map((p) => p.x)));

          for (const f of nonTailFacs) {
            const fTracks = ir.tracks.filter((t) => t.entityId === f.id);
            const anchorXs = f.kind === 'crossover' ? fTracks.flatMap((t) => t.points.map((p) => p.x)) : fTracks.map((t) => t.points[0].x);
            for (const ax of anchorXs) {
              expect(ax, `${line.code} ${f.id} X=${ax} outside tail [${tailMinX}, ${tailMaxX}]`).toBeGreaterThanOrEqual(tailMinX - 1);
              expect(ax, `${line.code} ${f.id} X=${ax} outside tail [${tailMinX}, ${tailMaxX}]`).toBeLessThanOrEqual(tailMaxX + 1);
            }
          }
          for (const d of sideDepots) {
            const dTracks = ir.tracks.filter((t) => t.entityKind === 'depot' && t.entityId === d.id);
            for (const dt of dTracks) {
              const tapX = dt.points[0].x;
              expect(tapX, `${line.code} ${d.id} tapX=${tapX} outside tail [${tailMinX}, ${tailMaxX}]`).toBeGreaterThanOrEqual(tailMinX - 1);
              expect(tapX, `${line.code} ${d.id} tapX=${tapX} outside tail [${tailMinX}, ${tailMaxX}]`).toBeLessThanOrEqual(tailMaxX + 1);
            }
          }
        }
      }

      // All segment references valid
      for (const seg of data.segments) {
        expect(stationIds.has(seg.source)).toBe(true);
        expect(stationIds.has(seg.target)).toBe(true);
      }

      // All facility references valid & crossovers emit track geometry
      for (const fac of data.facilities) {
        expect(stationIds.has(fac.stationId)).toBe(true);
        if (fac.kind === 'crossover') {
          expect(ir.tracks.some((t) => t.entityId === fac.id)).toBe(true);
        }
      }

      // All depot anchors valid & compile into IR depots
      for (const dep of data.depots) {
        if (dep.anchor.type === 'station') {
          expect(stationIds.has(dep.anchor.stationId)).toBe(true);
        } else {
          expect(facilityIds.has(dep.anchor.facilityId)).toBe(true);
        }
      }
      expect(ir.depots).toHaveLength(data.depots.length);

      // All customTrack points reference valid stations
      for (const ct of data.customTracks) {
        for (const pt of ct.points) {
          expect(stationIds.has(pt.stationId)).toBe(true);
        }
      }

      // Zero adjacent main-line station overlap
      const mainStations = ir.stations.filter((s) => s.yLevel === 0);
      for (let i = 1; i < mainStations.length; i++) {
        expect(mainStations[i].x - mainStations[i - 1].x).toBeGreaterThanOrEqual(112);
      }
    }
  });

  it('compiles Tianjin Line 1 gold-standard track topology accurately', () => {
    const data = getLine('tianjin', 'line1');
    const ir = compileLineLayout(data);

    // 1. No adjacent main-line stations overlap
    for (let i = 1; i < ir.stations.length; i++) {
      expect(ir.stations[i].x - ir.stations[i - 1].x).toBeGreaterThanOrEqual(112);
    }

    // 2. Liuyuan west: 2 crossovers + tail tracks + double-lead depot
    const liuyuanTracks = ir.tracks.filter(
      (t) => t.entityId === 'c_liuyuan_1' || t.entityId === 'c_liuyuan_2',
    );
    expect(liuyuanTracks).toHaveLength(2);
    const liuyuanDepotTracks = ir.tracks.filter(
      (t) => t.entityKind === 'depot' && t.entityId === 'd_liuyuan',
    );
    expect(liuyuanDepotTracks).toHaveLength(2);

    // 3. Haiguangsi, Fuxingmen, Caijingdaxue sidings (including dashed abandoned)
    const fuxingmenSiding = ir.tracks.find((t) => t.entityId === 'sid_fuxingmen');
    expect(fuxingmenSiding?.style).toBe('abandoned');
    const caijingSiding = ir.tracks.find((t) => t.entityId === 'sid_caijing');
    expect(caijingSiding?.style).toBe('abandoned');

    // 4. Qinjian through center track & Lilou/Guojiahuizhan double-stub-return
    const qinjianRet = ir.tracks.filter(
      (t) => t.entityId === 'ct_qinjian' && t.id.includes('_out_'),
    );
    expect(qinjianRet).toHaveLength(2);

    const lilouRet = ir.tracks.filter(
      (t) => t.entityId === 'ct_lilou' && t.id.includes('_ret_'),
    );
    expect(lilouRet).toHaveLength(2);

    // 5. Shuangqiaohe Depot connects directly to Xianshuigubei double-stub end ports (no buffer stops on connected port)
    const xsgBufferStops = ir.bufferStops.filter((b) =>
      b.id.startsWith('bs_ct_xianshuigubei'),
    );
    expect(xsgBufferStops).toHaveLength(0);

    const shuangDepotLeads = ir.tracks.filter(
      (t) => t.entityKind === 'depot' && t.entityId === 'd_shuangqiaohe',
    );
    expect(shuangDepotLeads).toHaveLength(2);
    // Check 45-degree parallel geometry (dx == dy on initial bend)
    for (const lead of shuangDepotLeads) {
      const [p0, p1] = lead.points;
      expect(Math.abs(Math.abs(p1.x - p0.x) - Math.abs(p1.y - p0.y))).toBeLessThan(0.01);
    }

    // 6. Shuangqiaohe terminal has both double-stub buffer stops & twin tail-track buffer stops
    const sqhStops = ir.bufferStops.filter(
      (b) =>
        b.id.startsWith('bs_ct_shuangqiaohe') ||
        b.id.startsWith('bs_tail_shuangqiaohe_east'),
    );
    expect(sqhStops).toHaveLength(4);
  });

  it('compiles Tianjin Z4 mixed up/down statuses and all single crossovers', () => {
    const data = getLine('tianjin', 'lineZ4');
    const ir = compileLineLayout(data);

    const upSeg = ir.tracks.find((t) => t.entityId === 't_dijiu_diwu_up');
    const downSeg = ir.tracks.find((t) => t.entityId === 't_dijiu_diwu_down');
    expect(upSeg?.status).toBe('暂缓开通');
    expect(downSeg?.status).toBe('盾构施工中');

    // Every single crossover in Z4 emits track geometry
    const z4Crossovers = data.facilities.filter((f) => f.kind === 'crossover');
    for (const cx of z4Crossovers) {
      const emitted = ir.tracks.filter((t) => t.entityId === cx.id);
      expect(emitted.length).toBeGreaterThan(0);
    }

    // Ventilation shaft preserved
    const shaft = ir.stations.find((s) => s.id === 'dungoujing_1');
    expect(shaft?.type).toBe('ventilation_shaft');
  });

  it('compiles Beijing Line 1 (with Batong & Branch) and Beijing Line 2 loop portals', () => {
    const bj1 = getLine('beijing', 'line1');
    const ir1 = compileLineLayout(bj1);
    expect(ir1.stations).toHaveLength(47);
    const branchSt = ir1.stations.find((s) => s.id === 'qinglonghudong');
    const mainSt = ir1.stations.find((s) => s.id === 'gucheng');
    expect(branchSt!.y).toBeGreaterThan(mainSt!.y);
    expect(ir1.stations.find((s) => s.id === 'pingguoyuan')?.status).toBe('运营中');
    expect(ir1.stations.some((s) => s.id === 'yuanboyuanxi')).toBe(true);
    expect(ir1.depots.map((d) => d.id)).toEqual(['d_gucheng', 'd_sihui', 'd_tuqiao', 'd_wangzuo']);
    expect(ir1.portals.filter((p) => p.portalType === 'connecting-line')).toHaveLength(4);
    expect(ir1.bridges).toHaveLength(1);
    const gaojing = ir1.stations.find((s) => s.id === 'gaojing')!;
    const gaojingLoop = ir1.tracks.find((t) => t.id === 'fac_fac_gaojing_loop_loop')!;
    expect(gaojingLoop).toBeDefined();
    expect(Math.abs(gaojingLoop.points[0].x - gaojing.x)).toBeLessThan(0.01);
    expect(Math.abs(gaojingLoop.points[gaojingLoop.points.length - 1].x - gaojing.x)).toBeLessThan(0.01);
    expect(ir1.tracks.some((t) => t.id === 'fac_fac_gaojing_loop_through')).toBe(true);
    expect(ir1.portals.some((p) => p.label.includes('国铁丰沙线'))).toBe(true);
    expect(ir1.bufferStops.some((b) => b.id.startsWith('bs_ct_huanqiu'))).toBe(true);
    expect(ir1.bufferStops.some((b) => b.id.startsWith('bs_tail_huanqiu'))).toBe(true);

    const bj1Main = ir1.stations.filter((s) => s.yLevel === 0);
    expect(bj1Main).toHaveLength(38);
    for (let i = 1; i < bj1Main.length; i++) {
      expect(bj1Main[i].x - bj1Main[i - 1].x).toBeGreaterThanOrEqual(112);
    }

    // Loop line emits 2 wrap portals and does NOT draw a full-width crossing straight line
    const bj2 = getLine('beijing', 'line2');
    const ir2 = compileLineLayout(bj2);
    expect(ir2.portals.filter((p) => p.portalType === 'loop-wrap')).toHaveLength(2);
    const wrapTrack = ir2.tracks.find((t) => t.entityId === 'seg_chegongzhuang_xizhimen_up');
    expect(wrapTrack).toBeUndefined();
  });

  it('supports future complex trackwork presets, custom tracks, hitTestIR, and 3-theme colors', () => {
    const futureLine = LineDataSchema.parse({
      topology: 'linear',
      stations: [
        { id: 's1', name: '越行站', status: '运营中', platformType: 'double-island-4' },
        { id: 's2', name: '枢纽站', status: '建设中', platformType: 'stacked' },
      ],
      segments: [
        { id: 'seg_u', source: 's1', target: 's2', direction: 'up', status: '运营中' },
        { id: 'seg_d', source: 's1', target: 's2', direction: 'down', status: '盾构施工中' },
      ],
      facilities: [
        { id: 'f_pass', kind: 'passing-loop', stationId: 's1', side: 'east', sides: 'both', length: 70 },
        { id: 'f_slip', kind: 'crossover', stationId: 's1', side: 'east', crossoverType: 'double-slip' },
        { id: 'f_safety', kind: 'siding', stationId: 's2', side: 'west', fromTrack: 'up', direction: 'out-up', sidingType: 'safety', label: '安全线', length: 30 },
        { id: 'f_bulb', kind: 'balloon-loop', stationId: 's2', side: 'east', radius: 24 },
      ],
      depots: [
        { id: 'd_ew', name: '八字接轨车辆段', status: '规划中', anchor: { type: 'station', stationId: 's1', side: 'west', leadType: 'eight-way', ySide: 'up', yDistance: 80 } },
      ],
      customTracks: [
        {
          id: 'ct_flyover',
          status: '铺轨',
          hasBridgeGap: true,
          label: '立体疏解线',
          points: [
            { stationId: 's1', dx: 40, trackSlot: 1 },
            { stationId: 's2', dx: -40, trackSlot: -1 },
          ],
        },
      ],
    });

    const ir = compileLineLayout(futureLine);
    expect(ir.bridges).toHaveLength(1);
    expect(ir.turnouts.some((t) => t.kind === 'double-slip')).toBe(true);
    expect(ir.bufferStops.some((b) => b.id === 'bs_f_safety')).toBe(true);
    expect(ir.tracks.some((t) => t.entityId === 'f_bulb')).toBe(true);

    // Hit test station, depot, and track
    const s1 = ir.stations[0];
    const hitSt = hitTestIR(s1.x + 2, s1.y - 2, ir);
    expect(hitSt?.entityKind).toBe('station');
    expect(hitSt?.entityId).toBe('s1');

    const dep = ir.depots[0];
    const hitDep = hitTestIR(dep.x + dep.width / 2, dep.y + dep.height / 2, ir);
    expect(hitDep?.entityKind).toBe('depot');

    // Theme colors including high-contrast
    expect(getStatusColor('已开通', 'light')).toBe('#107C10');
    expect(getStatusColor('盾构施工中', 'high-contrast')).toBe('#FFFF00');

    // Stats calculation
    const stats = computeLineStats(futureLine);
    expect(stats.totalStations).toBe(2);
    expect(stats.operatingStations).toBe(1);
    expect(stats.completionPercent).toBeGreaterThan(0);
  });

  it('compiles redesigned demo showcase line with all facility kinds, depot modes, and zero overlap', () => {
    const demo = getLine('demo', 'demo-line');
    const ir = compileLineLayout(demo);

    // All 6 facility kinds represented in source data
    const kinds = new Set(demo.facilities.map((f) => f.kind));
    expect(kinds).toEqual(
      new Set(['crossover', 'center-track', 'siding', 'tail-track', 'passing-loop', 'balloon-loop']),
    );

    // All 3 depot anchor/lead modes represented
    expect(demo.depots.some((d) => d.anchor.type === 'station' && d.anchor.leadType === 'eight-way')).toBe(true);
    expect(demo.depots.some((d) => d.anchor.type === 'facility-end')).toBe(true);
    expect(demo.depots.some((d) => d.anchor.type === 'station' && d.anchor.leadType === 'single')).toBe(true);

    // Compiled IR features
    expect(ir.bridges.length).toBeGreaterThanOrEqual(1);
    expect(ir.turnouts.some((t) => t.kind === 'double-slip')).toBe(true);
    expect(ir.portals.some((p) => p.portalType === 'connecting-line')).toBe(true);
    expect(ir.bufferStops.length).toBeGreaterThanOrEqual(5);
    expect(ir.stations.some((s) => s.type === 'ventilation_shaft')).toBe(true);
    expect(ir.stations.some((s) => s.platformType === 'double-island-4')).toBe(true);

    // Zero adjacent main-line station overlap
    const mainStations = ir.stations.filter((s) => s.yLevel === 0);
    for (let i = 1; i < mainStations.length; i++) {
      expect(mainStations[i].x - mainStations[i - 1].x).toBeGreaterThanOrEqual(112);
    }
  });

  it('computes accessible badge text colors and RBAC permission helpers', () => {
    expect(getStatusTextColor('运营中', 'light')).toBe('#ffffff');
    expect(getStatusTextColor('试运行', 'high-contrast')).toBe('#000000');
    expect(getStatusTextColor('盾构施工中', 'high-contrast')).toBe('#000000');

    expect(normalizeAdminRole('admin')).toBe('super_admin');
    expect(normalizeAdminRole('editor')).toBe('editor');
    expect(normalizeAdminRole('unknown')).toBe('reviewer');

    expect(hasPermission('super_admin', 'admins:manage')).toBe(true);
    expect(hasPermission('editor', 'tracks:edit')).toBe(true);
    expect(hasPermission('editor', 'cities:write')).toBe(false);
    expect(hasPermission('reviewer', 'submissions:review')).toBe(true);
    expect(hasPermission('reviewer', 'tracks:edit')).toBe(false);

    expect(canAccessCity('super_admin', ['tianjin'], 'beijing')).toBe(true);
    expect(canAccessCity('editor', ['tianjin'], 'tianjin')).toBe(true);
    expect(canAccessCity('editor', ['tianjin'], 'beijing')).toBe(false);
    expect(canAccessCity('editor', null, 'beijing')).toBe(true);

    expect(
      canAccessCityScope(
        { role: 'editor', scopeType: 'lines', allowedCities: null, allowedLines: ['tianjin/lineZ4'] },
        'tianjin',
      ),
    ).toBe(true);
    expect(
      canAccessCityScope(
        { role: 'editor', scopeType: 'lines', allowedCities: null, allowedLines: ['tianjin/lineZ4'] },
        'beijing',
      ),
    ).toBe(false);
    expect(
      canAccessLineScope(
        { role: 'editor', scopeType: 'lines', allowedCities: null, allowedLines: ['tianjin/lineZ4'] },
        'tianjin',
        'lineZ4',
      ),
    ).toBe(true);
    expect(
      canAccessLineScope(
        { role: 'editor', scopeType: 'lines', allowedCities: null, allowedLines: ['tianjin/lineZ4'] },
        'tianjin',
        'line1',
      ),
    ).toBe(false);

    expect(validatePasswordStrength('short').valid).toBe(false);
    expect(validatePasswordStrength('admin123').valid).toBe(false);
    expect(validatePasswordStrength('MyUser#2026', 'MyUser').valid).toBe(false);
    expect(validatePasswordStrength('Subway#2026', 'editor').valid).toBe(true);
    expect(validatePasswordStrength('longpassphrase12', 'editor').valid).toBe(true);
  });
});
