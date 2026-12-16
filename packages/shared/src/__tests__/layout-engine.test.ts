import { describe, expect, it } from 'vitest';
import {
  ALL_CANONICAL_STATUSES,
  CITY_LINE_COLORS,
  LineDataSchema,
  SubmissionCreateSchema,
  canAccessCity,
  canAccessCityScope,
  canAccessLineScope,
  compileLineLayout,
  computeLineStats,
  getRolePermissions,
  getStatusColor,
  getStatusTextColor,
  hasPermission,
  hitTestIR,
  normalizeAdminRole,
  normalizeStatus,
  parseTransferLineToken,
  resolveBuiltinRole,
  resolveTransferLineColor,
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
  it('validates all 47 migrated seed lines via Zod schema', () => {
    expect(SEED_LINES).toHaveLength(47);
    for (const line of SEED_LINES) {
      const parsed = LineDataSchema.parse(line.data);
      const ir = compileLineLayout(parsed);
      expect(ir.stations.length).toBeGreaterThan(0);
      expect(Number.isFinite(ir.bounds.width)).toBe(true);
      expect(Number.isFinite(ir.bounds.height)).toBe(true);
    }
  });

  it('compiles all 15 Tianjin lines with valid references, zero station overlap, and complete facility/depot IR', () => {
    const tianjinLines = SEED_LINES.filter((l) => l.cityCode === 'tianjin');
    expect(tianjinLines).toHaveLength(15);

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
              const stationX = ir.stationPositions[stId].x;
              if (d.anchor.type === 'station' && d.anchor.straddleStation &&
                  (side === 'west' ? tapX > stationX : tapX < stationX)) continue;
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
    const { yingkoudao, xinhualu, xiaobailou } = ir.stationPositions;
    expect(xinhualu.x).toBeGreaterThan(yingkoudao.x);
    expect(xinhualu.x).toBeLessThan(xiaobailou.x);
    expect(ir.stations.find((s) => s.id === 'xinhualu')?.status).toBe('废弃');
    expect(ir.tracks.some((track) => track.entityId === 'c_xinhualu')).toBe(false);
  });

  it('puts Liuyuan depot leads on the up rail and on either end of the far crossover only', () => {
    const data = getLine('tianjin', 'line1');
    const ir = compileLineLayout(data);
    const station = ir.stationPositions.liuyuan;
    const [upRail, downRail] = ['up', 'down'].map((direction) =>
      ir.tracks.find((track) => track.entityId === `seg_liuyuan_ruijingxinyuan_${direction}`)!.points[0],
    );
    expect(data.directions).toEqual({ up: 'shuangqiaohe', down: 'liuyuan', upRail: 'bottom' });
    expect(upRail.y).toBeGreaterThan(station.y);
    expect(downRail.y).toBeLessThan(station.y);

    const [farLeft, farRight] = ir.tracks.find((track) => track.entityId === 'c_liuyuan_1')!.points;
    const [nearLeft, nearRight] = ir.tracks.find((track) => track.entityId === 'c_liuyuan_2')!.points;
    expect(farLeft.y).toBe(upRail.y);
    expect(farRight.y).toBe(downRail.y);
    expect(nearLeft.y).toBe(downRail.y);
    expect(nearRight.y).toBe(upRail.y);
    expect(nearRight.x).toBeLessThan(station.x);

    const leads = ir.tracks.filter((track) => track.entityId === 'd_liuyuan');
    expect(leads).toHaveLength(2);
    const [farLead, nearLead] = leads;
    expect(farLead.points[0].x).toBeLessThan(farLeft.x);
    expect(nearLead.points[0].x).toBeGreaterThan(farRight.x);
    expect(nearLead.points[0].x).toBeLessThan(nearLeft.x);
    const depot = ir.depots.find((box) => box.id === 'd_liuyuan')!;
    expect(depot.y).toBeGreaterThan(upRail.y);
    for (const { points: [tap, bend, end] } of leads) {
      expect(tap.y).toBe(upRail.y);
      expect(bend.y - tap.y).toBe(tap.x - bend.x);
      expect(end.x).toBeLessThan(bend.x);
      expect(end.y).toBe(bend.y);
      expect(end.x).toBe(depot.x + depot.width);
      expect(end.y).toBeGreaterThan(depot.y);
      expect(end.y).toBeLessThan(depot.y + depot.height);
    }
    expect(farLead.points[2].y).toBeLessThan(nearLead.points[2].y);
  });

  it('compiles the Z4 operating boundary and south-section progress & trackwork accurately', () => {
    const data = getLine('tianjin', 'lineZ4');
    const ir = compileLineLayout(data);

    const upSeg = ir.tracks.find((t) => t.entityId === 't_dijiu_diwu_up');
    const downSeg = ir.tracks.find((t) => t.entityId === 't_dijiu_diwu_down');
    expect(upSeg?.status).toBe('盾构施工中');
    expect(downSeg?.status).toBe('盾构施工中');
    expect(ir.tracks.find((t) => t.entityId === 't_diwu_disan_up')?.status).toBe('盾构施工中');
    expect(ir.tracks.find((t) => t.entityId === 't_diwu_disan_down')?.status).toBe('已贯通');
    expect(ir.tracks.find((t) => t.entityId === 't_disan_taida_up')?.status).toBe('未施工');
    expect(ir.tracks.find((t) => t.entityId === 't_disan_taida_down')?.status).toBe('未施工');
    expect(ir.tracks.find((t) => t.entityId === 'seg_binhaizhan_rongrenlu_up')?.status).toBe('未施工');
    expect(ir.tracks.find((t) => t.entityId === 'seg_binhaizhan_rongrenlu_down')?.status).toBe('已贯通');
    expect(ir.tracks.find((t) => t.entityId === 'seg_xinchengsan_xinchengwu_up')?.status).toBe('未施工');
    expect(ir.tracks.find((t) => t.entityId === 'seg_xinchengsan_xinchengwu_down')?.status).toBe('盾构施工中');
    expect(ir.stations.filter((station) => station.status === '运营中').at(-1)?.id).toBe('beitang');
    expect(ir.stations.find((station) => station.id === 'kejidaxue')?.status).toBe('主体结构封顶');
    expect(ir.depots.find((depot) => depot.id === 'd_zhongbu')?.status).toBe('土方&主体施工');
    expect(ir.stations.find((s) => s.id === 'binhaizhan')?.platformType).toBe('island');
    expect(ir.stations.find((s) => s.id === 'xinchengsan')?.transferLines).toContain('B1线');

    // 融仁路东侧四线并行贯通式双停车线（无内部剪刀渡）、金临道西侧交叉渡线、石油新村西侧单渡线（\）
    const rongrenPos = ir.stationPositions.rongrenlu;
    const jinlinPos = ir.stationPositions.jinlindao;
    const daguPos = ir.stationPositions.daguchuanchang;
    const shiyouPos = ir.stationPositions.shiyouxincun;
    const xc6Pos = ir.stationPositions.xinchengliu;

    const rrTracks = ir.tracks.filter((t) => t.entityId === 'ct_rongrenlu');
    expect(rrTracks.filter((t) => t.id.includes('_body_'))).toHaveLength(2);
    expect(rrTracks.filter((t) => t.id.includes('_ret_'))).toHaveLength(2);
    expect(rrTracks.filter((t) => t.id.includes('_sc_'))).toHaveLength(0);
    expect(rrTracks.every((t) => t.points.every((p) => p.x > rongrenPos.x && p.x < jinlinPos.x))).toBe(true);

    const rrMaxX = Math.max(...rrTracks.flatMap((t) => t.points.map((p) => p.x)));
    const jlTracks = ir.tracks.filter((t) => t.entityId === 'c_jinlindao_w');
    expect(jlTracks).toHaveLength(2);
    expect(jlTracks.every((t) => t.points.every((p) => p.x > rrMaxX && p.x < jinlinPos.x))).toBe(true);

    const syTracks = ir.tracks.filter((t) => t.entityId === 'c_shiyouxincun_w');
    expect(syTracks).toHaveLength(1);
    expect(syTracks[0].points.every((p) => p.x > daguPos.x && p.x < shiyouPos.x)).toBe(true);
    expect(syTracks[0].points[0].y).toBeLessThan(shiyouPos.y);
    expect(syTracks[0].points[1].y).toBeGreaterThan(shiyouPos.y);

    // 新城六东侧交叉渡线位于车站与中部新城停车场引线接入点之间，高架尾轨状态非盾构
    const xc6Crossover = ir.tracks.filter((t) => t.entityId === 'c_xinchengliu_e');
    const zhongbuLeads = ir.tracks.filter((t) => t.entityId === 'd_zhongbu');
    const minLeadTapX = Math.min(...zhongbuLeads.map((t) => t.points[0].x));
    expect(xc6Crossover).toHaveLength(2);
    expect(xc6Crossover.every((t) => t.points.every((p) => p.x > xc6Pos.x && p.x < minLeadTapX))).toBe(true);
    expect(ir.tracks.filter((t) => t.entityId === 'tail_xc6').every((t) => t.status === '土方&主体施工')).toBe(true);

    // 北塘西侧双岛四线六股折返联络咽喉 + 滨海文化中心西侧双股折返线
    const btTracks = ir.tracks.filter((t) => t.entityId === 'ct_beitang_w');
    expect(btTracks.filter((t) => t.id.includes('_body_'))).toHaveLength(2);
    expect(btTracks.filter((t) => t.id.includes('_sc_'))).toHaveLength(2);
    expect(btTracks.filter((t) => t.id.includes('_outer_'))).toHaveLength(2);
    expect(ir.bufferStops.filter((b) => b.id.startsWith('bs_ct_beitang_w_'))).toHaveLength(2);
    const bhwTracks = ir.tracks.filter((t) => t.entityId === 'ct_binhaiwenhuazhongxin');
    expect(bhwTracks.filter((t) => t.id.includes('_ret_'))).toHaveLength(2);
    expect(bhwTracks.filter((t) => t.id.includes('_sc_'))).toHaveLength(2);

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

  it('compiles Tianjin B1 and Z2 stations, asymmetric rails, and depots accurately', () => {
    const b1 = getLine('tianjin', 'lineB1');
    const irB1 = compileLineLayout(b1);
    expect(b1.stations).toHaveLength(23);
    expect(irB1.stations.find((s) => s.id === 'qujianfengjing')?.type).toBe('ventilation_shaft');
    expect(irB1.stations.find((s) => s.id === 'xinchengyi')?.status).toBe('土方&主体施工');
    expect(irB1.stations.find((s) => s.id === 'xinchenger')?.status).toBe('未施工');
    expect(irB1.stations.find((s) => s.id === 'xinchengsan')?.transferLines).toContain('Z4线');
    expect(irB1.stations.find((s) => s.id === 'xinchengsi')?.status).toBe('未施工');
    expect(irB1.depots.find((d) => d.id === 'd_huanggang')?.status).toBe('设备安装');
    expect(irB1.depots.find((d) => d.id === 'd_yantian')?.status).toBe('规划中');

    // B1 upRail='top': up (top rail) is 盾构施工中, down (bottom rail) is 未施工
    const b1Up = irB1.tracks.find((t) => t.entityId === 'seg_wenhuajie_binhaizhan_up')!;
    const b1Down = irB1.tracks.find((t) => t.entityId === 'seg_wenhuajie_binhaizhan_down')!;
    expect(b1Up.status).toBe('盾构施工中');
    expect(b1Down.status).toBe('未施工');
    expect(b1Up.points[0].y).toBeLessThan(b1Down.points[0].y);

    const z2 = getLine('tianjin', 'lineZ2');
    const irZ2 = compileLineLayout(z2);
    expect(z2.stations).toHaveLength(20);
    expect(irZ2.stations.filter((s) => s.type === 'ventilation_shaft')).toHaveLength(4);
    expect(irZ2.depots.find((d) => d.id === 'd_huashandao')?.status).toBe('主体结构封顶');
    expect(irZ2.tracks.filter((t) => t.entityId === 'd_huashandao').every((t) => (t.drawParts?.length ?? 0) === 2)).toBe(true);

    // Z2 upRail='bottom': down (top rail) is 未施工, up (bottom rail) is 盾构施工中
    const z2Top = irZ2.tracks.find((t) => t.entityId === 'seg_ninghailu_dungoujing_down')!;
    const z2Bottom = irZ2.tracks.find((t) => t.entityId === 'seg_ninghailu_dungoujing_up')!;
    expect(z2Top.status).toBe('未施工');
    expect(z2Bottom.status).toBe('盾构施工中');
    expect(z2Top.points[0].y).toBeLessThan(z2Bottom.points[0].y);

    // Z2 北塘：双岛四线、东端交叉渡线、双股往 Z4线联络线、尽头折返尾轨
    expect(irZ2.stations.find((s) => s.id === 'beitang')?.platformType).toBe('double-island-4');
    const z2BtPortals = irZ2.portals.filter((p) => p.label === 'Z4线');
    expect(z2BtPortals).toHaveLength(2);
    expect(irZ2.tracks.filter((t) => t.entityId === 'c_beitang_e')).toHaveLength(2);
    expect(irZ2.bufferStops.filter((b) => b.id.startsWith('bs_tail_beitang_e_'))).toHaveLength(2);

    // 9 号线：塘沽换乘B1线、泰达换乘Z4线、军粮城专用线向西接轨、钢管公司西中央单股存车线
    const l9 = getLine('tianjin', 'line9');
    const ir9 = compileLineLayout(l9);
    expect(ir9.stations.find((s) => s.id === 'tanggu')?.transferLines).toContain('B1线');
    expect(ir9.stations.find((s) => s.id === 'taida')?.transferLines).toContain('Z4线');
    const jlFreight = ir9.tracks.find((t) => t.entityId === 'sid_junliangcheng_freight')!;
    expect(jlFreight.points[1].x).toBeLessThan(jlFreight.points[0].x);
    expect(ir9.tracks.some((t) => t.entityId === 'ct_gangguangongsi_west' && t.id.endsWith('_body'))).toBe(true);
    expect(ir9.bufferStops.some((b) => b.id === 'bs_ct_gangguangongsi_west')).toBe(true);
  });

  it('places audited turnouts, opposite-facing links and depot leads in the referenced intervals', () => {
    const line2 = compileLineLayout(getLine('tianjin', 'line2'));
    const cao = line2.stationPositions.caozhuang;
    const caoLeads = line2.tracks.filter((track) => track.entityId === 'd_caozhuang');
    expect(caoLeads).toHaveLength(2);
    expect(caoLeads[0].points[0].x).toBeLessThan(cao.x);
    expect(caoLeads[1].points[0].x).toBeGreaterThan(cao.x);
    for (const lead of caoLeads) {
      const [start, bend] = lead.points;
      expect(bend.y).toBeLessThan(start.y);
      expect(Math.abs(bend.x - start.x)).toBe(Math.abs(bend.y - start.y));
    }

    const line8 = compileLineLayout(getLine('tianjin', 'line8'));
    const { xikanglu, chengdoudao, tiandaliulitai } = line8.stationPositions;
    const chengdouTurnout = line8.tracks.find((track) => track.entityId === 'c_xikanglu')!;
    expect(chengdouTurnout.points[0].x).toBeGreaterThan((xikanglu.x + chengdoudao.x) / 2);
    expect(chengdouTurnout.points[1].x).toBeLessThan(chengdoudao.x);
    expect(chengdouTurnout.points[1].y).toBeGreaterThan(chengdouTurnout.points[0].y);
    const liulitaiLink = line8.tracks.find((track) => track.entityId === 'sid_liulitai_7_conn')!;
    expect(liulitaiLink.points[0].x).toBeLessThan(liulitaiLink.points[1].x);
    expect(liulitaiLink.points.at(-1)!.x).toBeLessThan(tiandaliulitai.x);
    expect(liulitaiLink.points.at(-1)!.y).toBeGreaterThan(liulitaiLink.points[0].y);

    for (const track of line8.tracks.filter((track) => track.entityId === 'd_haijiaoyuan')) {
      const centerTrack = line8.tracks.find((center) =>
        center.entityId === 'ct_haihejiaoyu_depot' &&
        center.points.at(-1)!.x === track.points[0].x &&
        center.points.at(-1)!.y === track.points[0].y,
      );
      expect(centerTrack).toBeDefined();
    }
    expect(line8.tracks.filter((track) => track.entityId === 'd_haijiaoyuan')).toHaveLength(2);
    expect(line8.bufferStops.some((stop) => stop.id.startsWith('bs_ct_haihejiaoyu_depot'))).toBe(false);
  });

  it('checks the direction table and graph track positions for all 15 Tianjin lines', () => {
    const directionTable = [
      ['line1', '双桥河', '刘园', 'bottom'],
      ['line2', '滨海国际机场', '曹庄', 'bottom'],
      ['line3', '南站', '小淀', 'bottom'],
      ['line4', '小街', '新兴村', 'top'],
      ['line5', '京华东道', '北辰科技园北', 'bottom'],
      ['line6', '渌水道', '南孙庄', 'bottom'],
      ['line7', '喜峰道', '赛达路', 'bottom'],
      ['line8', '咸水沽西', '中北', 'bottom'],
      ['line9', '天津站', '东海路', 'top'],
      ['line10', '屿东城', '于台', 'bottom'],
      ['line11', '东丽六经路', '文洁路', 'bottom'],
      ['jinjing', '团泊医学园', '京华东道', 'bottom'],
      ['lineB1', '欣嘉园东', '新城四', 'top'],
      ['lineZ2', '北塘', '金钟河大街', 'bottom'],
      ['lineZ4', '寨上', '新城六', 'top'],
    ] as const;
    for (const [code, upName, downName, upRail] of directionTable) {
      const data = getLine('tianjin', code);
      const ir = compileLineLayout(data);
      expect(ir.sourceData.stationsById[data.directions!.up].name, code).toBe(upName);
      expect(ir.sourceData.stationsById[data.directions!.down].name, code).toBe(downName);
      expect(data.directions!.upRail, code).toBe(upRail);
      for (const track of ir.tracks.filter((track) => track.entityKind === 'segment')) {
        const segment = ir.sourceData.segmentsById[track.entityId];
        if (segment.trackType !== 'double' || !['up', 'down'].includes(segment.direction)) continue;
        const isTop = (segment.direction === 'up') === (upRail === 'top');
        const y = ir.stationPositions[segment.source].y;
        expect(Math.sign(track.points[0].y - y), `${code}/${segment.id}`).toBe(isTop ? -1 : 1);
      }
    }
  });

  it('matches the audited Beijing Line 2 loop track configuration', () => {
    const data = getLine('beijing', 'line2');
    const ir = compileLineLayout(data);

    // 全线双线、18 站、18 个区间（含成环区间），无单线区段。
    expect(data.stations).toHaveLength(18);
    expect(data.segments).toHaveLength(36);
    expect(data.segments.every((seg) => seg.trackType === 'double')).toBe(true);

    // 上行=外环=图上股，下行=内环=图下股。
    expect(data.directions).toEqual({ up: 'xizhimen', down: 'jishuitan', upRail: 'top' });
    for (const track of ir.tracks.filter((t) => t.entityKind === 'segment')) {
      const seg = ir.sourceData.segmentsById[track.entityId];
      // 成环区间被折成两端的环续接箭头，不按单一股道断言。
      if (seg.source === 'fuchengmen' && seg.target === 'chegongzhuang') continue;
      const y = ir.stationPositions[seg.source].y;
      expect(Math.sign(track.points[0].y - y), seg.id).toBe(seg.direction === 'up' ? -1 : 1);
    }

    // 太平湖车辆段两条出入段线均自图上股引出，落在西直门—积水潭区间北侧。
    const leads = ir.tracks.filter((t) => t.entityId === 'd_taipinghu');
    expect(leads).toHaveLength(2);
    const xizhimen = ir.stationPositions.xizhimen;
    const jishuitan = ir.stationPositions.jishuitan;
    for (const lead of leads) {
      expect(lead.points[0].x).toBeGreaterThan(xizhimen.x);
      expect(lead.points[0].x).toBeLessThan(jishuitan.x);
      expect(lead.points[0].y).toBe(jishuitan.y - 10);
      expect(lead.points.at(-1)!.y).toBeLessThan(lead.points[0].y);
    }

    // 北京站站前（图面建国门侧）双股尽头折返线，喉部为交叉渡线。
    const beijingzhan = ir.stationPositions.beijingzhan;
    const stub = ir.tracks.filter((t) => t.entityId === 'ct_beijingzhan_w');
    expect(stub.filter((t) => t.id.includes('_body_'))).toHaveLength(2);
    expect(stub.filter((t) => t.id.includes('_sc_'))).toHaveLength(2);
    expect(stub.every((t) => t.points.every((p) => p.x < beijingzhan.x))).toBe(true);
    expect(ir.bufferStops.filter((b) => b.id.startsWith('bs_ct_beijingzhan_w'))).toHaveLength(2);

    // 单渡线只设在雍和宫东、建国门北（图面西）、复兴门北（图面东）。
    const crossovers = data.facilities.filter((f) => f.kind === 'crossover');
    expect(crossovers.map((f) => `${f.stationId}:${f.side}`).sort()).toEqual([
      'fuxingmen:east',
      'jianguomen:west',
      'jishuitan:west',
      'xizhimen:east',
      'yonghegong:east',
    ]);
    // 建国门与复兴门的站北单渡线朝向互为镜像。
    const crossoverType = (id: string) =>
      data.facilities.find((f) => f.id === id) as { crossoverType: string };
    expect(crossoverType('c_jianguomen_w').crossoverType).toBe('up-down');
    expect(crossoverType('c_fuxingmen_e').crossoverType).toBe('up-down');
    expect(crossoverType('c_yonghegong_e').crossoverType).toBe('down-up');

    // 建国门、复兴门各有两条通往 1 号线的引出线：外环向环外、内环向环内。
    const links = data.facilities.filter((f) => f.kind === 'siding' && f.sidingType === 'connecting');
    expect(links.map((f) => `${f.stationId}:${f.side}`).sort()).toEqual([
      'fuxingmen:west',
      'fuxingmen:west',
      'jianguomen:east',
      'jianguomen:east',
    ]);
    expect(links.every((f) => f.targetLineName === '1号线')).toBe(true);
    for (const [outerId, innerId, stationId, sign] of [
      ['sid_jianguomen_e1', 'sid_jianguomen_e2', 'jianguomen', 1],
      ['sid_fuxingmen_w1', 'sid_fuxingmen_w2', 'fuxingmen', -1],
    ] as const) {
      const stationY = ir.stationPositions[stationId].y;
      const outer = ir.tracks.find((t) => t.entityId === outerId)!;
      const inner = ir.tracks.find((t) => t.entityId === innerId)!;
      expect(Math.sign(outer.points[0].x - ir.stationPositions[stationId].x)).toBe(sign);
      expect(Math.sign(inner.points[0].x - ir.stationPositions[stationId].x)).toBe(sign);
      expect(outer.points[0].y).toBe(stationY - 10);
      expect(outer.points.at(-1)!.y).toBeLessThan(stationY - 10);
      expect(inner.points[0].y).toBe(stationY + 10);
      expect(inner.points.at(-1)!.y).toBeGreaterThan(stationY + 10);
    }

    // 西直门三股尽头线：东侧两股（分外接外环、内环），西侧一股接内环。
    const xzmStubIds = ['sid_xizhimen_e1', 'sid_xizhimen_e2', 'sid_xizhimen_w'];
    expect(ir.bufferStops.filter((b) => xzmStubIds.some((id) => b.id === `bs_${id}`))).toHaveLength(3);
    const xzmEastInner = ir.tracks.find((t) => t.entityId === 'sid_xizhimen_e2')!;
    expect(xzmEastInner.points[0].y).toBe(ir.stationPositions.xizhimen.y + 10);
    expect(xzmEastInner.points.at(-1)!.y).toBeLessThan(ir.stationPositions.xizhimen.y - 10);
    const xzmWest = ir.tracks.find((t) => t.entityId === 'sid_xizhimen_w')!;
    expect(xzmWest.points[0].x).toBeLessThan(ir.stationPositions.xizhimen.x);

    // 宣和副线自外环（图上股）引出，跨越内环股道处设无道岔跨线桥。
    const xuanhe = ir.tracks.find((t) => t.entityId === 'ct_xuanhe_branch')!;
    const xuanwumen = ir.stationPositions.xuanwumen;
    expect(xuanhe.points[0]).toEqual({ x: xuanwumen.x - 41, y: xuanwumen.y - 10 });
    expect(xuanhe.points.at(-1)!.y).toBeGreaterThan(xuanwumen.y + 10);
    expect(ir.bridges).toHaveLength(1);
    expect(ir.bridges[0].y).toBe(xuanwumen.y + 10);
    expect(ir.labels.some((l) => l.text === '宣和副线')).toBe(true);
  });

  it('imports the audited Beijing under-construction lines with sourced trackwork only', () => {
    const line22 = getLine('beijing', 'line22');
    const ir22 = compileLineLayout(line22);
    expect(line22.stations).toHaveLength(22);
    expect(line22.segments).toHaveLength(42);
    expect(line22.segments.every((s) => s.trackType === 'double')).toBe(true);
    // 左侧行车：东行为下行、居图上股，故上行在图下股。
    expect(line22.directions).toEqual({ up: 'dongdaqiao', down: 'pinggu', upRail: 'bottom' });
    for (const track of ir22.tracks.filter((t) => t.entityKind === 'segment')) {
      const seg = ir22.sourceData.segmentsById[track.entityId];
      const y = ir22.stationPositions[seg.source].y;
      expect(Math.sign(track.points[0].y - y), seg.id).toBe(seg.direction === 'up' ? 1 : -1);
    }
    // 七处越行/待避站按正线两侧越行线表达。
    const loops = line22.facilities.filter((f) => f.kind === 'passing-loop');
    expect(loops.map((f) => f.stationId).sort()).toEqual([
      'furongxilu', 'ganluyuan', 'guanzhuang', 'guononggang', 'mafangwuliugang', 'qixinzhuang', 'yanjiao',
    ]);
    expect(loops.every((f) => f.sides === 'both')).toBe(true);
    // 红庙站西初期折返渡线、潞源东东区间渡线、运河商务区站西折返线、平谷站前交叉渡线及站后双股尽头折返线。
    const hmCrossover = ir22.tracks.filter((t) => t.entityId === 'c_hongmiao_w');
    expect(hmCrossover).toHaveLength(1);
    expect(hmCrossover[0].points.every((p) => p.x < ir22.stationPositions.hongmiao.x)).toBe(true);
    const lydCrossover = ir22.tracks.filter((t) => t.entityId === 'c_luyuandong_e');
    expect(lydCrossover).toHaveLength(1);
    expect(lydCrossover[0].points.every((p) => p.x > ir22.stationPositions.luyuandong.x)).toBe(true);
    const bzStub = ir22.tracks.filter((t) => t.entityId === 'ct_yunheshangwuqu_w');
    expect(bzStub.filter((t) => t.id.includes('_body_'))).toHaveLength(2);
    expect(bzStub.every((t) => t.points.every((p) => p.x < ir22.stationPositions.yunheshangwuqu.x))).toBe(true);
    const pingguSc = ir22.tracks.filter((t) => t.entityId === 'c_pinggu_w');
    expect(pingguSc).toHaveLength(2);
    expect(pingguSc.every((t) => t.points.every((p) => p.x < ir22.stationPositions.pinggu.x))).toBe(true);
    const pingguTail = ir22.tracks.filter((t) => t.entityId === 'tail_pinggu');
    expect(pingguTail).toHaveLength(2);
    expect(pingguTail.every((t) => t.points[0].x === ir22.stationPositions.pinggu.x)).toBe(true);
    expect(pingguTail.every((t) => t.points.at(-1)!.x > ir22.stationPositions.pinggu.x)).toBe(true);
    expect(ir22.bufferStops.filter((b) => b.id.startsWith('bs_tail_pinggu'))).toHaveLength(2);
    expect(line22.depots.map((d) => d.id).sort()).toEqual(['d_pingfang', 'd_yanjiao']);
    // 平房停车场出入场线自定福庄站后引出，落在定福庄—管庄区间（2021 年北京段环评）。
    for (const lead of ir22.tracks.filter((t) => t.entityId === 'd_pingfang')) {
      expect(lead.points[0].x).toBeGreaterThan(ir22.stationPositions.dingfuzhuang.x);
      expect(lead.points[0].x).toBeLessThan(ir22.stationPositions.guanzhuang.x);
    }
    // 燕郊车辆综合维修基地引线落在潞源东—燕郊区间（燕郊站西侧，RDT/22 实证）。
    const yjDepotLeads = ir22.tracks.filter((t) => t.entityId === 'd_yanjiao');
    expect(yjDepotLeads).toHaveLength(2);
    for (const lead of yjDepotLeads) {
      expect(lead.points[0].x).toBeGreaterThan(ir22.stationPositions.luyuandong.x);
      expect(lead.points[0].x).toBeLessThan(ir22.stationPositions.yanjiao.x);
    }
    const yjLoopMinX = Math.min(...ir22.tracks.filter((t) => t.entityId === 'pl_yanjiao').flatMap((t) => t.points.map((p) => p.x)));
    const yjDepotBox = ir22.depots.find((d) => d.id === 'd_yanjiao')!;
    expect(yjDepotBox.x + yjDepotBox.width).toBeLessThan(yjLoopMinX);
    // 东大桥站后折返线位于车站西侧（沿朝阳门外大街向西，兼预留北线延伸）。
    const ddqStub = ir22.tracks.filter((t) => t.entityId === 'ct_dongdaqiao_w');
    expect(ddqStub.filter((t) => t.id.includes('_body_'))).toHaveLength(2);
    expect(ddqStub.every((t) => t.points.every((p) => p.x < ir22.stationPositions.dongdaqiao.x))).toBe(true);

    // 28 号线：9 座地下岛式车站，两端折返线及广渠东路车辆段双线出入段线来自 2020 环评，中间 7 站无臆造配线。
    const line28 = getLine('beijing', 'line28');
    const ir28 = compileLineLayout(line28);
    expect(line28.stations).toHaveLength(9);
    expect(line28.stations.every((s) => s.platformType === 'island')).toBe(true);
    expect(line28.facilities.map((f) => `${f.stationId}:${f.side}:${f.kind}`).sort()).toEqual([
      'dongdaqiao:west:crossover',
      'dongdaqiao:west:tail-track',
      'guangqudonglu:east:crossover',
      'guangqudonglu:east:tail-track',
    ]);
    expect(line28.depots.map((d) => d.id)).toEqual(['d_guangqudonglu']);
    expect(ir28.tracks.filter((t) => t.entityId === 'd_guangqudonglu')).toHaveLength(2);
    expect(line28.stations.find((s) => s.id === 'guanghualu')?.status).toBe('主体结构封顶');
    expect(line28.stations.find((s) => s.id === 'hexinqu')?.status).toBe('主体结构封顶');
    expect(line28.depots.find((d) => d.id === 'd_guangqudonglu')?.status).toBe('已进场');

    // M101 配线取自 2022 征求意见稿与 2023 正式版环评：两处终点折返、通州西/北京大剧院/体育中心两端渡线、通州会议中心配线及富豪村停车场。
    const lineM101 = getLine('beijing', 'lineM101');
    const irM101 = compileLineLayout(lineM101);
    expect(lineM101.stations).toHaveLength(14);
    expect(lineM101.facilities.map((f) => `${f.stationId}:${f.side}:${f.kind}`).sort()).toEqual([
      'beijingdajuyuan:east:crossover',
      'beijingdajuyuan:west:crossover',
      'shangwuyuan:west:crossover',
      'shangwuyuan:west:tail-track',
      'tiyuzhongxin:east:center-track',
      'tiyuzhongxin:east:crossover',
      'tiyuzhongxin:west:crossover',
      'tongzhouhuiyizhongxin:east:center-track',
      'tongzhouhuiyizhongxin:west:crossover',
      'tongzhouxi:east:crossover',
      'tongzhouxi:west:crossover',
      'zhangjiawandong:east:crossover',
      'zhangjiawandong:east:tail-track',
    ]);
    expect(lineM101.depots.map((d) => d.id)).toEqual(['d_fuhaochun']);
    for (const lead of irM101.tracks.filter((t) => t.entityId === 'd_fuhaochun')) {
      expect(lead.points[0].x).toBeLessThan(irM101.stationPositions.shangwuyuan.x);
    }
    expect(lineM101.stations.find((s) => s.id === 'tongzhouxi')?.platformType).toBe('double-island-4');
    expect(lineM101.stations.find((s) => s.id === 'tiyuzhongxin')?.platformType).toBe('double-island-3');
    expect(lineM101.stations.find((s) => s.id === 'xingzhengbangongxiqu')?.platformType).toBe('side');
    expect(lineM101.stations.find((s) => s.id === 'zhangjiawan')?.status).toBe('主体结构封顶');
    expect(lineM101.stations.find((s) => s.id === 'tongshunlu')?.status).toBe('土方&主体施工');

    for (const code of ['line22', 'line28', 'lineM101']) {
      const data = getLine('beijing', code);
      const ir = compileLineLayout(data);
      expect(ir.stations.length).toBe(data.stations.length);
      for (const st of data.stations) {
        expect(ALL_CANONICAL_STATUSES, `${code}/${st.id}`).toContain(st.status);
      }
      // 站间距自适应，配线不得压到相邻车站。
      const xs = ir.stations.map((s) => s.x).sort((a, b) => a - b);
      for (let i = 1; i < xs.length; i++) {
        expect(xs[i] - xs[i - 1], code).toBeGreaterThanOrEqual(112);
      }
      // 车辆段框不得与任何车站节点重叠。
      for (const depot of ir.depots) {
        for (const st of ir.stations) {
          const overlapsX = depot.x < st.x + 14 && depot.x + depot.width > st.x - 14;
          const overlapsY = depot.y < st.y + 14 && depot.y + depot.height > st.y - 14;
          expect(overlapsX && overlapsY, `${code}/${depot.id}/${st.id}`).toBe(false);
        }
      }
    }
  });

  it('routes depot throat crossovers between the lead rails rather than across the main rails', () => {
    for (const [code, facilityId, depotId] of [
      ['line3', 'c_gaoxinqu', 'd_huayuan'],
      ['line4', 'ct_xinxingcun', 'd_minhangdaxue'],
      ['line5', 'c_liqizhuangnan_e', 'd_liyuantou'],
      ['line7', 'c_saidalu', 'd_dasi'],
      ['line8', 'ct_haihejiaoyu_depot', 'd_haijiaoyuan'],
      ['line9', 'ct_hujiayuan_west', 'd_hujiayuan'],
      ['line10', 'c_yutai_w', 'd_liyuantou'],
      ['line11', 'c_dongliliujinglu_e', 'd_qijinglu'],
      ['lineB1', 'ct_huanggang_leads', 'd_huanggang'],
      ['lineZ2', 'ct_huashandao_leads', 'd_huashandao'],
      ['lineZ4', 'ct_hangu_leads', 'd_hangu'],
    ]) {
      const ir = compileLineLayout(getLine('tianjin', code));
      const facility = ir.sourceData.facilitiesById[facilityId];
      const stationY = ir.stationPositions[facility.stationId].y;
      const tracks = ir.tracks.filter((track) => track.entityId === facilityId);
      const depotLeads = ir.tracks.filter((track) => track.entityId === depotId);
      const scissors = tracks.filter((track) => track.id.includes('_sc_'));
      expect(scissors, code).toHaveLength(2);
      expect(scissors.every((track) => track.points.every((point) => Math.abs(point.y - stationY) < 10)), code).toBe(true);
      expect(depotLeads, code).toHaveLength(2);
      for (const lead of depotLeads) {
        expect(tracks.some((track) => track.id.includes('_body_') &&
          track.points.at(-1)?.x === lead.points[0].x &&
          track.points.at(-1)?.y === lead.points[0].y), code).toBe(true);
      }
      expect(ir.bufferStops.some((stop) => stop.id.startsWith(`bs_${facilityId}`)), code).toBe(false);
    }
  });

  it('keeps Jinghua East Road through tracks paired and distinguishes Lushui Road transfers', () => {
    for (const [code, target, dir] of [['line5', '津静线', 1], ['jinjing', '5号线', -1]] as const) {
      const ir = compileLineLayout(getLine('tianjin', code));
      const exits = ir.portals.filter((portal) => portal.label === target);
      expect(exits).toHaveLength(2);
      expect(new Set(exits.map((exit) => exit.y)).size).toBe(2);
      for (const exit of exits) {
        expect(exit.dir).toBe(dir);
        expect(ir.tracks.some((track) => track.entityId === exit.entityId &&
          track.points.at(-1)?.x === exit.x - dir * 6 &&
          track.points.at(-1)?.y === exit.y)).toBe(true);
      }
    }
    const line6 = compileLineLayout(getLine('tianjin', 'line6'));
    expect(line6.portals.some((portal) => portal.label === '8号线')).toBe(false);
    expect(line6.stations.find((station) => station.id === 'lushuidao')?.transferLines).toContain('8号线');
    const parking = line6.tracks.filter((track) => track.entityId === 'c_jianshanlu');
    expect(parking.filter((track) => track.id.includes('_outer_'))).toHaveLength(2);
    expect(parking.filter((track) => track.id.includes('_ret_'))).toHaveLength(2);
    expect(parking.filter((track) => track.id.includes('_return_sc_'))).toHaveLength(2);
  });

  it('compiles Jin-Jing double-island reserved stations, flared corridor, and crossovers accurately', () => {
    const ir = compileLineLayout(getLine('tianjin', 'jinjing'));
    const jingwu = ir.stations.find((s) => s.id === 'jingwu')!;
    const tuanbo = ir.stations.find((s) => s.id === 'tuanbojiankangcheng')!;
    expect(jingwu.platformType).toBe('double-island-reserved');
    expect(jingwu.platforms).toHaveLength(2);
    expect(tuanbo.platformType).toBe('double-island-reserved');
    expect(tuanbo.platforms).toHaveLength(2);

    const segDown = ir.tracks.find((t) => t.entityId === 'seg_jingwu_tuanbojiankangcheng_down')!;
    const segUp = ir.tracks.find((t) => t.entityId === 'seg_jingwu_tuanbojiankangcheng_up')!;
    expect(segDown.points).toHaveLength(6);
    expect(segUp.points).toHaveLength(6);
    expect(Math.min(...segDown.points.map((p) => p.y))).toBe(jingwu.y - 27);
    expect(Math.max(...segUp.points.map((p) => p.y))).toBe(jingwu.y + 27);

    for (const bsId of [
      'bs_ct_ct_jingwu_inner_stub_down_end',
      'bs_ct_ct_jingwu_inner_stub_up_end',
      'bs_ct_ct_jingwu_outer_stub_down_end',
      'bs_ct_ct_jingwu_outer_stub_up_end',
    ]) {
      expect(ir.bufferStops.some((b) => b.id === bsId), bsId).toBe(true);
    }

    const tbCross = ir.tracks.find((t) => t.entityId === 'c_tuanbojiankangcheng_w')!;
    expect(tbCross.meta?.crossoverType).toBe('up-down');
    for (const bsId of ['bs_ct_ct_tuanbo_reserved_down_end', 'bs_ct_ct_tuanbo_reserved_up_end']) {
      const stop = ir.bufferStops.find((b) => b.id === bsId);
      expect(stop, bsId).toBeDefined();
      expect(stop!.dir).toBe(1);
    }

    const yxyFront = ir.tracks.find((t) => t.entityId === 'c_tuanboyixueyuan_w')!;
    expect(yxyFront.meta?.crossoverType).toBe('down-up');
  });

  it('joins each Xiaodian depot lead to a different crossover toe on the bottom rail', () => {
    const ir = compileLineLayout(getLine('tianjin', 'line3'));
    const y = ir.stationPositions.xiaodian.y + 10;
    const leads = ir.tracks.filter((track) => track.entityId === 'd_xiaodian');
    const taps = ['c_xiaodian_w2', 'c_xiaodian'].map((id) =>
      ir.tracks.find((track) => track.entityId === id)!.points.find((point) => point.y === y),
    );
    expect(leads.map((lead) => lead.points[0])).toEqual(taps);
  });

  it('draws the depot approach across the main track without a turnout at the crossing', () => {
    const ir = compileLineLayout(getLine('tianjin', 'line5'));
    const y = ir.stationPositions.liqizhuangnan.y + 10;
    const leads = ir.tracks.filter((track) => track.entityId === 'd_liyuantou');
    expect(leads).toHaveLength(2);
    for (const lead of leads) {
      expect(lead.drawParts).toHaveLength(2);
      const [before, after] = lead.drawParts!;
      expect(before.at(-1)!.y).toBeLessThan(y);
      expect(after[0].y).toBeGreaterThan(y);
      expect(before[0]).toEqual(lead.points[0]);
      expect(after.at(-1)).toEqual(lead.points.at(-1));
    }
  });

  it('keeps one verifiable source URL per concise real-line milestone', () => {
    const hosts = new Set<string>();
    for (const line of SEED_LINES.filter((line) => line.cityCode !== 'demo')) {
      expect(line.milestones.length).toBeGreaterThan(0);
      const data = LineDataSchema.parse(line.data);
      if (line.cityCode === 'tianjin') {
        expect(data.directions?.up).not.toBe(data.directions?.down);
        for (const id of [data.directions?.up, data.directions?.down]) {
          expect(data.stations.some((station) => station.id === id)).toBe(true);
        }
      }
      for (const milestone of line.milestones) {
        const source = new URL(milestone.sourceUrl!);
        expect(['http:', 'https:']).toContain(source.protocol);
        expect(source.hostname.length).toBeGreaterThan(0);
        if (source.hostname === 'zh.wikipedia.org') expect(source.pathname).toMatch(/^\/wiki\/[^/]+$/);
        if (source.hostname === 'baike.baidu.com') expect(source.pathname).toMatch(/^\/item\/[^/]+(?:\/\d+)?$/);
        expect(milestone.title.length).toBeLessThanOrEqual(36);
        expect(milestone.eventDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        if (milestone.targetType !== 'line') {
          const targets = {
            station: data.stations,
            segment: data.segments,
            facility: data.facilities,
            depot: data.depots,
          }[milestone.targetType];
          expect(targets.some((target) => target.id === milestone.targetId)).toBe(true);
        }
        hosts.add(source.hostname);
      }
    }
    expect(hosts.size).toBeGreaterThan(2);
  });

  it('compiles Beijing Line 1 (with Batong & Branch) and Beijing Line 2 loop portals', () => {
    const bj1 = getLine('beijing', 'line1');
    const ir1 = compileLineLayout(bj1);
    expect(bj1.directions).toEqual({ up: 'huanqiu', down: 'pingguoyuan', upRail: 'bottom' });
    expect(bj1.customTracks.some((ct) => ct.id === 'ct_bj1_lefthand_swap' && ct.hasBridgeGap)).toBe(true);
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
    const wrapTrack = ir2.tracks.find(
      (t) => !t.id.startsWith('loop_stub_') && t.entityId === 'seg_fuchengmen_chegongzhuang_up',
    );
    expect(wrapTrack).toBeUndefined();
    expect(ir2.tracks.some((t) => t.id === 'loop_stub_west_-10' && t.entityId === 'seg_fuchengmen_chegongzhuang_up')).toBe(true);
    expect(ir2.tracks.some((t) => t.id === 'loop_stub_west_10' && t.entityId === 'seg_fuchengmen_chegongzhuang_down')).toBe(true);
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
    // Whitespace should not count as a special symbol
    expect(validatePasswordStrength('A        1', 'editor').valid).toBe(false);
    expect(validatePasswordStrength('        1234', 'editor').valid).toBe(false);

    // Fail-closed permission helpers for null/unknown/custom roles & empty city arrays
    expect(resolveBuiltinRole('unknown')).toBeNull();
    expect(getRolePermissions(null)).toEqual([]);
    expect(getRolePermissions('custom_observer')).toEqual([]);
    expect(hasPermission(null, 'submissions:review')).toBe(false);
    expect(hasPermission(undefined, 'cities:read')).toBe(false);
    expect(hasPermission('custom_observer', 'submissions:review')).toBe(false);
    expect(canAccessCity('editor', [], 'beijing')).toBe(false);
    const perms = getRolePermissions('editor');
    perms.push('admins:manage');
    expect(getRolePermissions('editor')).not.toContain('admins:manage');
  });

  it('fixes geometry edge cases: eastward branch, eight-way clearance, passing-loop upRail/overlap, toward-station siding, loop dual wrap, portals hitTest, WCAG contrast, and prototype status safety', () => {
    // 1. Eastward branch (demo/demo-line) advances rightward cleanly without hairpin reversal
    const demoIr = compileLineLayout(getLine('demo', 'demo-line'));
    const hub = demoIr.stationPositions.demo_branch_hub;
    const br1 = demoIr.stationPositions.demo_br_1;
    const br2 = demoIr.stationPositions.demo_br_2;
    const br3 = demoIr.stationPositions.demo_br_3;
    expect(br1.x).toBeGreaterThan(hub.x);
    expect(br2.x).toBeGreaterThan(br1.x);
    expect(br3.x).toBeGreaterThan(br2.x);

    // 2. Non-straddling eight-way depot inner leg stays clear of station circle and same-side crossovers
    const ewLine = LineDataSchema.parse({
      topology: 'linear',
      stations: [
        { id: 's1', name: '站1', status: '运营中' },
        { id: 's2', name: '站2', status: '运营中' },
      ],
      segments: [{ id: 'seg1', source: 's1', target: 's2', direction: 'up', status: '运营中' }],
      facilities: [{ id: 'cx1', kind: 'crossover', stationId: 's1', side: 'west', crossoverType: 'up-down' }],
      depots: [
        {
          id: 'dep_ew',
          name: '八字段',
          status: '规划中',
          anchor: { type: 'station', stationId: 's1', side: 'west', leadType: 'eight-way', ySide: 'up', yDistance: 80 },
        },
      ],
    });
    const ewIr = compileLineLayout(ewLine);
    const ewS1 = ewIr.stationPositions.s1;
    const ewCxMaxMin = Math.min(...ewIr.tracks.find((t) => t.entityId === 'cx1')!.points.map((p) => p.x));
    const ewLeads = ewIr.tracks.filter((t) => t.entityId === 'dep_ew');
    for (const lead of ewLeads) {
      expect(lead.points[0].x).toBeLessThan(ewCxMaxMin);
      expect(Math.abs(lead.points[0].x - ewS1.x)).toBeGreaterThan(20);
    }

    // 3. Passing-loop on upRail='bottom' flips labels & avoids overlap with same-side crossover
    const plCxLine = LineDataSchema.parse({
      topology: 'linear',
      directions: { up: 's2', down: 's1', upRail: 'bottom' },
      stations: [
        { id: 's1', name: '越行站', status: '运营中' },
        { id: 's2', name: '下站', status: '运营中' },
      ],
      segments: [{ id: 'seg1', source: 's1', target: 's2', direction: 'up', status: '运营中' }],
      facilities: [
        { id: 'pl1', kind: 'passing-loop', stationId: 's1', side: 'east', sides: 'both', length: 70 },
        { id: 'cx1', kind: 'crossover', stationId: 's1', side: 'east', crossoverType: 'double-slip' },
      ],
    });
    const plCxIr = compileLineLayout(plCxLine);
    expect(plCxIr.tracks.find((t) => t.id === 'fac_pl1_up')?.label).toBe('越行站下行越行线');
    expect(plCxIr.tracks.find((t) => t.id === 'fac_pl1_down')?.label).toBe('越行站上行越行线');
    const plMaxX = Math.max(...plCxIr.tracks.filter((t) => t.entityId === 'pl1').flatMap((t) => t.points.map((p) => p.x)));
    const cxMinX = Math.min(...plCxIr.tracks.filter((t) => t.entityId === 'cx1').flatMap((t) => t.points.map((p) => p.x)));
    expect(cxMinX).toBeGreaterThan(plMaxX);

    // 4. Siding status-driven dashed style & toward-station label placement + portal hitTest
    const sidLine = LineDataSchema.parse({
      topology: 'linear',
      stations: [
        { id: 's1', name: 'A', status: '运营中' },
        { id: 's2', name: 'B', status: '规划中' },
      ],
      segments: [{ id: 'seg1', source: 's1', target: 's2', direction: 'up', status: '运营中' }],
      facilities: [
        {
          id: 'sid_in',
          kind: 'siding',
          stationId: 's1',
          side: 'east',
          fromTrack: 'up',
          direction: 'out-up',
          facing: 'toward-station',
          sidingType: 'siding',
          label: '向站存车线',
          status: '规划中',
          length: 40,
        },
        {
          id: 'sid_conn',
          kind: 'siding',
          stationId: 's2',
          side: 'east',
          fromTrack: 'down',
          direction: 'out-down',
          sidingType: 'connecting',
          targetLineName: '9号线',
          length: 40,
        },
      ],
    });
    const sidIr = compileLineLayout(sidLine);
    const sidTrack = sidIr.tracks.find((t) => t.entityId === 'sid_in')!;
    expect(sidTrack.style).toBeUndefined();
    const sidLbl = sidIr.labels.find((l) => l.id === 'lbl_fac_sid_in')!;
    expect(sidLbl.anchor).toBe('end');
    expect(sidLbl.x).toBeLessThan(sidTrack.points[2].x);

    const portal = sidIr.portals[0];
    const portalHit = hitTestIR(portal.x, portal.y, sidIr);
    expect(portalHit?.entityId).toBe('sid_conn');

    // 5. Loop asymmetric wrap preserves distinct up/down statuses
    const loopLine = LineDataSchema.parse({
      topology: 'loop',
      directions: { up: 's1', down: 's3', upRail: 'top' },
      stations: [
        { id: 's1', name: 'A', status: '运营中' },
        { id: 's2', name: 'B', status: '运营中' },
        { id: 's3', name: 'C', status: '运营中' },
      ],
      segments: [
        { id: 'ab_u', source: 's1', target: 's2', direction: 'up', status: '运营中' },
        { id: 'bc_u', source: 's2', target: 's3', direction: 'up', status: '运营中' },
        { id: 'ca_u', source: 's3', target: 's1', direction: 'up', status: '已贯通' },
        { id: 'ca_d', source: 's3', target: 's1', direction: 'down', status: '盾构施工中' },
      ],
    });
    const loopIr = compileLineLayout(loopLine);
    expect(loopIr.tracks.find((t) => t.id === 'loop_stub_west_-10')?.status).toBe('已贯通');
    expect(loopIr.tracks.find((t) => t.id === 'loop_stub_west_10')?.status).toBe('盾构施工中');

    // 6. WCAG badge contrast, whitespace normalizeStatus, prototype key safety, and safe submission schema
    expect(getStatusTextColor('试运行', 'light')).toBe('#000000');
    expect(getStatusTextColor('主体结构封顶', 'dark')).toBe('#000000');
    expect(normalizeStatus('   ')).toBe('规划中');
    expect(normalizeStatus('toString')).toBe('toString');
    expect(
      SubmissionCreateSchema.safeParse({
        cityCode: 'tianjin',
        lineCode: 'line1',
        targetType: 'station',
        targetId: 'liuyuan',
        targetLabel: '刘园',
        proposedStatus: 'toString',
        description: '测试状态校验',
      }).success,
    ).toBe(false);
    expect(
      SubmissionCreateSchema.safeParse({
        cityCode: 'tianjin',
        lineCode: 'line1',
        targetType: 'station',
        targetId: 'liuyuan',
        targetLabel: '刘园',
        proposedStatus: '运营中',
        sourceUrl: 'javascript:alert(1)',
        description: '测试非法URL校验',
      }).success,
    ).toBe(false);
  });

  it('compiles platform blocks, in-station center tracks (Xikanglu), and transfer line colors', () => {
    const l3 = getLine('tianjin', 'line3');
    const ir3 = compileLineLayout(l3);
    const xk = ir3.stations.find((s) => s.id === 'xikanglu')!;
    expect(xk.platformType).toBe('side');
    expect(xk.transferLines).toContain('8号线');
    expect(xk.hasInStationTrack).toBe(true);
    expect(xk.platforms).toHaveLength(2);

    const xkTracks = ir3.tracks.filter((t) => t.entityId === 'ct_xikanglu');
    const inUp = xkTracks.find((t) => t.id === 'fac_ct_xikanglu_in_up')!;
    const inDown = xkTracks.find((t) => t.id === 'fac_ct_xikanglu_in_down')!;
    const body = xkTracks.find((t) => t.id === 'fac_ct_xikanglu_body')!;
    expect(inUp.points[0].x).toBeLessThan(xk.x - xk.halfWidth);
    expect(inDown.points[0].x).toBeLessThan(xk.x - xk.halfWidth);
    expect(body.points[0].x).toBeLessThan(xk.x);
    expect(body.points[1].x).toBeGreaterThan(xk.x);
    expect(body.points[1].x).toBeLessThan(xk.x + xk.halfWidth);

    const xkStop = ir3.bufferStops.find((b) => b.id === 'bs_ct_xikanglu')!;
    expect(xkStop.x).toBe(body.points[1].x);
    expect(xkStop.y).toBe(xk.y);

    // Clicking inside the middle gap at Xikanglu hits ct_xikanglu; clicking a side platform hits xikanglu
    const hitCenter = hitTestIR(xk.x, xk.y, ir3);
    expect(hitCenter?.entityKind).toBe('facility');
    expect(hitCenter?.entityId).toBe('ct_xikanglu');

    const topPlat = xk.platforms[0];
    const hitPlat = hitTestIR(xk.x, xk.y + topPlat.y + topPlat.height / 2, ir3);
    expect(hitPlat?.entityKind).toBe('station');
    expect(hitPlat?.entityId).toBe('xikanglu');

    // Station platform layouts across Tianjin lines
    const ir1 = compileLineLayout(getLine('tianjin', 'line1'));
    for (const sid of ['yingkoudao', 'caijingdaxue', 'shuanglin']) {
      const st = ir1.stations.find((s) => s.id === sid)!;
      expect(st.platformType, sid).toBe('side');
      expect(st.platforms, sid).toHaveLength(2);
    }
    for (const sid of ['xiaobailou', 'shuangqiaohe']) {
      const st = ir1.stations.find((s) => s.id === sid)!;
      expect(st.platformType, sid).toBe('island');
      expect(st.platforms, sid).toHaveLength(1);
    }

    const ir9 = compileLineLayout(getLine('tianjin', 'line9'));
    const tjz9 = ir9.stations.find((s) => s.id === 'tianjinzhan')!;
    expect(tjz9.platformType).toBe('island-2side-3');
    expect(tjz9.platforms).toHaveLength(3);
    expect(tjz9.railCapWest).toBe(true);
    expect(tjz9.railCapEast).toBe(false);

    const ir5 = compileLineLayout(getLine('tianjin', 'line5'));
    const cld5 = ir5.stations.find((s) => s.id === 'chenglindao')!;
    expect(cld5.platformType).toBe('stacked');
    expect(cld5.platforms).toHaveLength(2);
    expect(cld5.stackedUpperRail).toBe('top');
    expect(cld5.stackedTopFloor).toBe('-1F');
    expect(cld5.stackedBottomFloor).toBe('-3F');
    expect(cld5.platforms[0].layer).toBe('stacked-upper');
    expect(cld5.platforms[1].layer).toBe('stacked-lower');

    const jtl5 = ir5.stations.find((s) => s.id === 'jintanglu')!;
    expect(jtl5.stackedUpperRail).toBe('top');
    expect(jtl5.stackedTopFloor).toBe('-1F');
    expect(jtl5.stackedBottomFloor).toBe('-2F');

    const tjbg5 = ir5.stations.find((s) => s.id === 'tianjinbinguan')!;
    expect(tjbg5.stackedUpperRail).toBe('bottom');
    expect(tjbg5.stackedTopFloor).toBe('-3F');
    expect(tjbg5.stackedBottomFloor).toBe('-2F');
    expect(tjbg5.platforms[0].layer).toBe('stacked-lower');
    expect(tjbg5.platforms[1].layer).toBe('stacked-upper');

    const zlyy5 = ir5.stations.find((s) => s.id === 'zhongliuyiyuan')!;
    expect(zlyy5.stackedUpperRail).toBe('top');
    expect(zlyy5.stackedTopFloor).toBe('-2F');
    expect(zlyy5.stackedBottomFloor).toBe('-3F');

    // Line 6 in-station through center tracks (Waiyuanfuzhong, Renminyiyuan, Shuishanggongyuandonglu) & stacked floors
    const ir6 = compileLineLayout(getLine('tianjin', 'line6'));
    for (const [stId, facId] of [
      ['waiyuanfuzhong', 'ct_waiyuanfuzhong'],
      ['renminyiyuan', 'ct_renminyiyuan'],
      ['shuishanggongyuandonglu', 'ct_shuishanggongyuandonglu'],
    ] as const) {
      const st = ir6.stations.find((s) => s.id === stId)!;
      expect(st.platformType, stId).toBe('side');
      expect(st.hasInStationTrack, stId).toBe(true);
      const body = ir6.tracks.find((t) => t.id === `fac_${facId}_body`)!;
      const inUp = ir6.tracks.find((t) => t.id === `fac_${facId}_in_up`)!;
      const outUp = ir6.tracks.find((t) => t.id === `fac_${facId}_out_up`)!;
      expect(inUp.points[0].x).toBeGreaterThan(st.x + st.halfWidth);
      expect(outUp.points[1].x).toBeLessThan(st.x - st.halfWidth);
      expect(Math.min(body.points[0].x, body.points[1].x)).toBeLessThan(st.x);
      expect(Math.max(body.points[0].x, body.points[1].x)).toBeGreaterThan(st.x);
      expect(ir6.bufferStops.some((b) => b.id.startsWith(`bs_${facId}`))).toBe(false);
    }
    for (const stId of ['zhongliuyiyuan', 'tianjinbinguan'] as const) {
      const st = ir6.stations.find((s) => s.id === stId)!;
      expect(st.stackedUpperRail).toBe('bottom');
      expect(st.stackedTopFloor).toBe('-3F');
      expect(st.stackedBottomFloor).toBe('-2F');
      expect(st.platforms[0].layer).toBe('stacked-lower');
      expect(st.platforms[1].layer).toBe('stacked-upper');
    }

    const ir10 = compileLineLayout(getLine('tianjin', 'line10'));
    const cj10 = ir10.stations.find((s) => s.id === 'caijingdaxue')!;
    expect(cj10.stackedUpperRail).toBe('bottom');
    expect(cj10.stackedTopFloor).toBe('-2F');
    expect(cj10.stackedBottomFloor).toBe('-1F');

    const ir22 = compileLineLayout(getLine('beijing', 'line22'));
    const gz22 = ir22.stations.find((s) => s.id === 'guanzhuang')!;
    expect(gz22.stackedUpperRail).toBe('bottom');
    expect(gz22.stackedTopFloor).toBe('-3F');
    expect(gz22.stackedBottomFloor).toBe('-2F');
    const gng22 = ir22.stations.find((s) => s.id === 'guononggang')!;
    expect(gng22.stackedUpperRail).toBe('bottom');
    expect(gng22.stackedTopFloor).toBe('下层');
    expect(gng22.stackedBottomFloor).toBe('上层');

    // Transfer line token parsing & theme-aware color resolution
    expect(parseTransferLineToken('8号线')).toEqual({ lineName: '8号线', suffix: '' });
    expect(parseTransferLineToken('7号线(在建)')).toEqual({ lineName: '7号线', suffix: '(在建)' });
    expect(parseTransferLineToken('11号线二期(规划)')).toEqual({ lineName: '11号线', suffix: '二期(规划)' });

    for (const theme of ['light', 'dark', 'high-contrast'] as const) {
      for (const token of ['8号线', '2号线', '7号线(在建)', 'Z4线', 'B1线', '未知线']) {
        const col = resolveTransferLineColor(token, theme, 'tianjin');
        expect(col, `${theme}/${token}`).toMatch(/^#[0-9A-Fa-f]{6}$/);
      }
    }
    expect(resolveTransferLineColor('8号线', 'light', 'tianjin')).toBe('#663399');
  });

  it('compiles all 4 Beijing BJMTR lines with official branding, geometry invariants, and Beijing transfer colors', () => {
    const bjmtrSpecs = [
      {
        code: 'line4',
        lineColor: '#008C95',
        directions: { up: 'anheqiaobei', down: 'tiangongyuan', upRail: 'top' as const },
      },
      {
        code: 'line14',
        lineColor: '#CA9A8E',
        directions: { up: 'shangezhuang', down: 'zhangguozhuang', upRail: 'bottom' as const },
      },
      {
        code: 'line16',
        lineColor: '#6BA539',
        directions: { up: 'beianhe', down: 'wanpingcheng', upRail: 'top' as const },
      },
      {
        code: 'line17',
        lineColor: '#00A9A9',
        directions: { up: 'weilaikexuechengbei', down: 'jiahuihu', upRail: 'top' as const },
      },
    ];

    for (const spec of bjmtrSpecs) {
      const seed = SEED_LINES.find((l) => l.cityCode === 'beijing' && l.code === spec.code);
      expect(seed, `Missing seed line beijing/${spec.code}`).toBeDefined();
      expect(seed!.logoUrl).toBe('/bjmtr-logo.png');
      expect(seed!.lineColor).toBe(spec.lineColor);

      const data = LineDataSchema.parse(seed!.data);
      expect(data.directions).toEqual(spec.directions);

      const ir = compileLineLayout(data);
      const stationIds = new Set(data.stations.map((s) => s.id));
      const segmentIds = new Set(data.segments.map((s) => s.id));
      const facilityIds = new Set(data.facilities.map((f) => f.id));
      const depotIds = new Set(data.depots.map((d) => d.id));
      const customTrackIds = new Set(data.customTracks.map((c) => c.id));

      // Unique IDs across collections
      expect(stationIds.size).toBe(data.stations.length);
      expect(segmentIds.size).toBe(data.segments.length);
      expect(facilityIds.size).toBe(data.facilities.length);
      expect(depotIds.size).toBe(data.depots.length);
      expect(customTrackIds.size).toBe(data.customTracks.length);

      // All segment, facility, depot, and customTrack references resolve
      for (const seg of data.segments) {
        expect(stationIds.has(seg.source), `${spec.code} seg ${seg.id} source`).toBe(true);
        expect(stationIds.has(seg.target), `${spec.code} seg ${seg.id} target`).toBe(true);
      }
      for (const fac of data.facilities) {
        expect(stationIds.has(fac.stationId), `${spec.code} fac ${fac.id} stationId`).toBe(true);
        if (fac.kind === 'crossover') {
          expect(ir.tracks.some((t) => t.entityId === fac.id), `${spec.code} fac ${fac.id} track`).toBe(true);
        }
      }
      for (const dep of data.depots) {
        if (dep.anchor.type === 'station') {
          expect(stationIds.has(dep.anchor.stationId), `${spec.code} depot ${dep.id} stationId`).toBe(true);
        } else {
          expect(facilityIds.has(dep.anchor.facilityId), `${spec.code} depot ${dep.id} facilityId`).toBe(true);
        }
      }
      expect(ir.depots).toHaveLength(data.depots.length);
      for (const ct of data.customTracks) {
        for (const pt of ct.points) {
          expect(stationIds.has(pt.stationId), `${spec.code} customTrack ${ct.id} stationId`).toBe(true);
        }
      }

      // All milestone targetIds resolve to valid entities
      for (const ms of seed!.milestones) {
        if (ms.targetType !== 'line' && ms.targetId) {
          const idPool =
            ms.targetType === 'station'
              ? stationIds
              : ms.targetType === 'segment'
                ? segmentIds
                : ms.targetType === 'facility'
                  ? facilityIds
                  : depotIds;
          expect(idPool.has(ms.targetId), `${spec.code} milestone target ${ms.targetType}:${ms.targetId}`).toBe(true);
        }
      }

      // Zero station overlaps in compiled IR
      const mainStations = ir.stations.filter((s) => s.yLevel === 0);
      for (let i = 1; i < mainStations.length; i++) {
        expect(mainStations[i].x - mainStations[i - 1].x, `${spec.code} station spacing`).toBeGreaterThanOrEqual(112);
      }

      // Terminal tail-track coverage on both outer ends whenever facilities/depots sit there
      const mainOrdered = data.stations.filter((s) => !s.hide && s.type !== 'virtual_end' && s.yLevel === 0);
      for (const { stId, side } of [
        { stId: mainOrdered[0].id, side: 'west' as const },
        { stId: mainOrdered[mainOrdered.length - 1].id, side: 'east' as const },
      ]) {
        const sideFacs = data.facilities.filter((f) => f.stationId === stId && f.side === side);
        const sideDepots = data.depots.filter(
          (d) => d.anchor.type === 'station' && d.anchor.stationId === stId && d.anchor.side === side,
        );
        const nonTailFacs = sideFacs.filter((f) => f.kind !== 'tail-track' && f.kind !== 'balloon-loop');
        const hasLoop = sideFacs.some((f) => f.kind === 'balloon-loop');
        if ((nonTailFacs.length > 0 || sideDepots.length > 0) && !hasLoop) {
          const tails = sideFacs.filter((f) => f.kind === 'tail-track');
          expect(tails.length, `${spec.code} ${stId} ${side} must have tail-track`).toBeGreaterThan(0);
          const tailTracks = ir.tracks.filter((t) => tails.some((tf) => tf.id === t.entityId));
          const tailMinX = Math.min(...tailTracks.flatMap((t) => t.points.map((p) => p.x)));
          const tailMaxX = Math.max(...tailTracks.flatMap((t) => t.points.map((p) => p.x)));

          for (const f of nonTailFacs) {
            const fTracks = ir.tracks.filter((t) => t.entityId === f.id);
            const anchorXs = f.kind === 'crossover' ? fTracks.flatMap((t) => t.points.map((p) => p.x)) : fTracks.map((t) => t.points[0].x);
            for (const ax of anchorXs) {
              expect(ax, `${spec.code} ${f.id} X=${ax} outside tail [${tailMinX}, ${tailMaxX}]`).toBeGreaterThanOrEqual(tailMinX - 1);
              expect(ax, `${spec.code} ${f.id} X=${ax} outside tail [${tailMinX}, ${tailMaxX}]`).toBeLessThanOrEqual(tailMaxX + 1);
            }
          }
          for (const d of sideDepots) {
            const dTracks = ir.tracks.filter((t) => t.entityKind === 'depot' && t.entityId === d.id);
            for (const dt of dTracks) {
              const tapX = dt.points[0].x;
              const stationX = ir.stationPositions[stId].x;
              if (d.anchor.type === 'station' && d.anchor.straddleStation &&
                  (side === 'west' ? tapX > stationX : tapX < stationX)) continue;
              expect(tapX, `${spec.code} ${d.id} tapX=${tapX} outside tail [${tailMinX}, ${tailMaxX}]`).toBeGreaterThanOrEqual(tailMinX - 1);
              expect(tapX, `${spec.code} ${d.id} tapX=${tapX} outside tail [${tailMinX}, ${tailMaxX}]`).toBeLessThanOrEqual(tailMaxX + 1);
            }
          }
        }
      }

      // Every transferLines entry resolves to a real Beijing color in CITY_LINE_COLORS.beijing
      const bjColors = CITY_LINE_COLORS.beijing;
      for (const st of data.stations) {
        for (const token of st.transferLines ?? []) {
          const { lineName } = parseTransferLineToken(token);
          const stripped = token.trim().replace(/[（(][^）)]*[）)]/g, '');
          const normName = parseTransferLineToken(stripped).lineName;
          const rawHex = bjColors[token] ?? bjColors[lineName] ?? bjColors[normName];
          expect(rawHex, `${spec.code} ${st.id} transfer "${token}" missing from CITY_LINE_COLORS.beijing`).toBeDefined();
          for (const theme of ['light', 'dark', 'high-contrast'] as const) {
            expect(resolveTransferLineColor(token, theme, 'beijing')).toMatch(/^#[0-9A-Fa-f]{6}$/);
          }
        }
      }
    }
  });

  it('imports Beijing batch 1 lines with audited directions, colors, and depot anchors', () => {
    const specs = [
      {
        code: 'line3',
        lineColor: '#C8102E',
        stations: 10,
        directions: { up: 'dongbabei', down: 'dongsishitiao', upRail: 'bottom' as const },
        depots: ['d_dongba'],
      },
      {
        code: 'line5',
        lineColor: '#AA0061',
        stations: 23,
        directions: { up: 'tiantongyuanbei', down: 'songjiazhuang', upRail: 'bottom' as const },
        depots: ['d_songjiazhuang', 'd_taipingzhuang'],
      },
      {
        code: 'line6',
        lineColor: '#B58500',
        stations: 36,
        directions: { up: 'luyang', down: 'jinanqiao', upRail: 'bottom' as const },
        depots: ['d_wulu', 'd_wuliqiao', 'd_dongxiaoying'],
      },
    ];
    for (const spec of specs) {
      const seed = SEED_LINES.find((l) => l.cityCode === 'beijing' && l.code === spec.code);
      expect(seed, `Missing beijing/${spec.code}`).toBeDefined();
      expect(seed!.lineColor).toBe(spec.lineColor);
      const data = LineDataSchema.parse(seed!.data);
      expect(data.stations).toHaveLength(spec.stations);
      expect(data.directions).toEqual(spec.directions);
      expect(data.depots.map((d) => d.id)).toEqual(spec.depots);
      const ir = compileLineLayout(data);
      expect(ir.depots).toHaveLength(spec.depots.length);
      for (const station of data.stations) {
        for (const token of station.transferLines ?? []) {
          expect(resolveTransferLineColor(token, 'light', 'beijing')).toMatch(/^#[0-9A-Fa-f]{6}$/);
        }
      }
    }
    const line6 = getLine('beijing', 'line6');
    const nanluoguxiang = line6.stations.find((s) => s.id === 'nanluoguxiang')!;
    expect(nanluoguxiang.platformType).toBe('stacked');
    expect(nanluoguxiang.stackedUpperRail).toBe('top');
    expect(nanluoguxiang.stackedFloorLabels).toEqual(['B2', 'B3']);
    const line5 = getLine('beijing', 'line5');
    const yonghegong = line5.stations.find((s) => s.id === 'yonghegong')!;
    expect(yonghegong.platformType).toBe('stacked');
    expect(yonghegong.stackedUpperRail).toBe('bottom');
    expect(yonghegong.stackedFloorLabels).toEqual(['B3较高层', 'B3较低层']);

    const l5f = (id: string) => line5.facilities.find((f) => f.id === id);
    for (const [id, side, crossoverType] of [
      ['c_dongdan_w', 'west', 'down-up'],
      ['c_huixinxijienankou_w', 'west', 'up-down'],
      ['c_datunludong_e', 'east', 'up-down'],
      ['c_lishuiqiao_e', 'east', 'up-down'],
    ] as const) {
      expect(l5f(id)).toMatchObject({ kind: 'crossover', side, crossoverType });
    }
    for (const [id, targetLineName, side, fromTrack] of [
      ['sid_lishuiqiao_13', '13号线', 'east', 'up'],
      ['sid_huixinxijienankou_10', '10号线', 'west', 'down'],
      ['sid_dongdan_1', '1号线', 'west', 'up'],
      ['sid_ciqikou_7', '7号线', 'west', 'down'],
    ] as const) {
      expect(l5f(id)).toMatchObject({ kind: 'siding', targetLineName, side, fromTrack, facing: 'toward-station' });
    }
    const ir5 = compileLineLayout(line5);
    expect(ir5.portals.map((p) => p.label).sort()).toEqual(['10号线', '13号线', '1号线', '7号线']);
    expect(line5.stations.find((s) => s.id === 'datunludong')?.transferLines).toContain('15号线');
    const datun = ir5.tracks.find((track) => track.id === 'ct_datunludong_outside')!;
    const datunY = ir5.stationPositions.datunludong.y;
    expect(datun.points.map((p) => p.y - datunY)).toEqual([10, 23, 23, 10]);
    for (const [depot, tail, station] of [
      ['d_taipingzhuang', 'lead_tiantongyuanbei_e', 'tiantongyuanbei'],
      ['d_songjiazhuang', 'fac_tail_songjiazhuang_w', 'songjiazhuang'],
    ] as const) {
      expect(line5.facilities.filter((f) => f.kind === 'crossover' && f.stationId === station)).toHaveLength(1);
      const railEnds = ir5.tracks.filter((track) => track.entityId === tail).map((track) => track.points.at(-1));
      expect(ir5.tracks.filter((track) => track.entityId === depot).map((track) => track.points[0])).toEqual(railEnds);
      expect(ir5.bufferStops.some((stop) => stop.id.startsWith(`bs_${tail}`))).toBe(false);
    }
    for (const station of ['tiantandongmen', 'hepinglibeijie']) {
      const body = ir5.tracks.find((track) => track.id.match(new RegExp(`^fac_ct_${station}_[we]_body$`)))!;
      const { x, y } = ir5.tracks.find((track) => track.id === `ct_return_${station}`)!.points[0];
      expect(x).toBeGreaterThan(Math.min(body.points[0].x, body.points[1].x));
      expect(x).toBeLessThan(Math.max(body.points[0].x, body.points[1].x));
      expect(y).toBe(body.points[0].y);
    }

    // line6 中间存车线/渡线朝向/越行/车辆段三处接轨（MTR2.8.0 矢量逐站核对）
    const l6f = (id: string) => line6.facilities.find((f) => f.id === id)!;
    for (const id of ['ct_pingguoyuan_w', 'ct_chegongzhuangxi_w', 'ct_chaoyangmen_w'] as const) {
      const c = l6f(id);
      expect(c.kind).toBe('center-track');
      if (c.kind === 'center-track') {
        expect(c.trackLayout).toBe('single-stub');
        expect(c.side).toBe('west');
      }
    }
    const l6qn = l6f('ct_qingnianlu_e');
    expect(l6qn.kind).toBe('center-track');
    if (l6qn.kind === 'center-track') {
      expect(l6qn.trackLayout).toBe('double-stub');
      expect(l6qn.hasScissors).toBe(true);
      expect(l6qn.hasReturnScissors).toBeUndefined();
    }
    for (const [id, type, side] of [
      ['c_pinganli_w', 'up-down', 'west'],
      ['c_jintailu_e', 'down-up', 'east'],
      ['c_dalianpo_e', 'up-down', 'east'],
      ['c_haojiafu_w', 'up-down', 'west'],
      ['c_lucheng_w', 'down-up', 'west'],
      ['c_liaogongzhuang_e', 'down-up', 'east'],
      ['c_jinanqiao_e', 'down-up', 'east'],
    ] as const) {
      const c = l6f(id);
      expect(c.kind).toBe('crossover');
      if (c.kind === 'crossover') {
        expect(c.crossoverType).toBe(type);
        expect(c.side).toBe(side);
      }
    }
    const ir6 = compileLineLayout(line6);
    const wuluju = ir6.stations.find((station) => station.id === 'haidianwuluju');
    expect(wuluju?.platforms.map((platform) => platform.layer)).toEqual(['inactive', undefined, 'inactive']);
    expect(wuluju?.hasPassingLoop).toBe(false);
    for (const station of ['changying', 'tongyunmen']) {
      const y = ir6.stationPositions[station].y;
      const loops = ir6.tracks.filter((track) => track.entityId === `fac_pass_${station}`);
      expect(loops.map((track) => track.points.map((p) => p.y - y))).toEqual([[-10, -3, -3, -10], [10, 3, 3, 10]]);
      const platforms = ir6.stations.find((st) => st.id === station)!.platforms;
      expect(platforms.map(({ y, height, strokeWidth }) => [y, height, strokeWidth])).toEqual([[-7, 2, 1], [5, 2, 1]]);
    }
    for (const [depotId, drawPartCounts] of [
      ['d_wulu', [1, 3]],
      ['d_wuliqiao', [2, 2, 1]],
      ['d_dongxiaoying', [2, 2]],
    ] as const) {
      expect(ir6.tracks.filter((track) => track.entityId === depotId).map((track) => track.drawParts?.length ?? 1))
        .toEqual(drawPartCounts);
    }
    expect(ir6.bufferStops.filter((stop) => stop.id.startsWith('bs_ct_qingnianlu_e'))).toHaveLength(2);
    expect(ir6.bufferStops.some((stop) => stop.id.startsWith('bs_c_lucheng_throat'))).toBe(false);
    expect(SEED_LINES.find((seed) => seed.cityCode === 'beijing' && seed.code === 'line6')?.milestones)
      .toEqual(expect.arrayContaining([expect.objectContaining({ targetId: 'tongyunmen', eventDate: '2026-06-30' })]));
  });

  it('imports Beijing batch 2 lines with audited directions, colors, and depot anchors', () => {
    const specs = [
      {
        code: 'line7',
        lineColor: '#FFC56E',
        stations: 30,
        directions: { up: 'huanqiudujiaqu', down: 'beijingxizhan', upRail: 'bottom' as const },
        depots: ['d_jiaohuachang', 'd_zhangjiawan'],
      },
      {
        code: 'line8',
        lineColor: '#009B77',
        stations: 35,
        directions: { up: 'zhuxinzhuang', down: 'yinghai', upRail: 'top' as const },
        depots: ['d_pingxifu', 'd_yinghai'],
      },
      {
        code: 'line9',
        lineColor: '#97D700',
        stations: 13,
        directions: { up: 'guojiatushuguan', down: 'guogongzhuang', upRail: 'bottom' as const },
        depots: ['d_guogongzhuang'],
      },
    ];
    for (const spec of specs) {
      const seed = SEED_LINES.find((l) => l.cityCode === 'beijing' && l.code === spec.code);
      expect(seed, `Missing beijing/${spec.code}`).toBeDefined();
      expect(seed!.lineColor).toBe(spec.lineColor);
      const data = LineDataSchema.parse(seed!.data);
      expect(data.stations).toHaveLength(spec.stations);
      expect(data.directions).toEqual(spec.directions);
      expect(data.depots.map((d) => d.id)).toEqual(spec.depots);
      const ir = compileLineLayout(data);
      expect(ir.depots).toHaveLength(spec.depots.length);
    }
    const line8 = getLine('beijing', 'line8');
    const nanluoguxiang = line8.stations.find((s) => s.id === 'nanluoguxiang')!;
    expect(nanluoguxiang.platformType).toBe('stacked');
    expect(nanluoguxiang.stackedFloorLabels).toEqual(['B3', 'B4']);
    const line9 = getLine('beijing', 'line9');
    const guogongzhuangTail = line9.facilities.find((f) => f.id === 'fac_tail_guogongzhuang_w')!;
    expect(guogongzhuangTail.kind).toBe('tail-track');
    if (guogongzhuangTail.kind === 'tail-track') {
      expect(guogongzhuangTail.targetLineName).toBe('房山线');
    }
  });

  it('uses custom depot leads as selectable depot tracks without creating template connections', () => {
    const source = {
      stations: [
        { id: 'a', name: 'A', status: '运营中' },
        { id: 'b', name: 'B', status: '运营中' },
      ],
      segments: [
        { id: 'ab', source: 'a', target: 'b', direction: 'up', status: '运营中' },
        { id: 'ba', source: 'b', target: 'a', direction: 'down', status: '运营中' },
      ],
      depots: [{
        id: 'yard',
        name: 'Depot',
        status: '运营中',
        anchor: { type: 'station', stationId: 'a', side: 'east', ySide: 'up', customLeadTrackIds: ['near', 'over'] },
      }],
      customTracks: [
        {
          id: 'near', status: '运营中',
          points: [{ stationId: 'a', dx: 36, trackSlot: -1 }, { stationId: 'a', dx: 68, trackSlot: -6 }],
        },
        {
          id: 'over', status: '运营中', hasBridgeGap: true,
          points: [{ stationId: 'a', dx: 45, trackSlot: 2.8 }, { stationId: 'a', dx: 97, trackSlot: -6 }],
        },
      ],
    } satisfies import('../schema.js').LineDataInput;
    const data = LineDataSchema.parse(source);
    const ir = compileLineLayout(data);
    const leads = ir.tracks.filter((track) => track.entityKind === 'depot');
    expect(leads.map((track) => [track.id, track.entityId])).toEqual([['ct_near', 'yard'], ['ct_over', 'yard']]);
    expect(leads[0].drawParts).toBeUndefined();
    expect(leads[1].drawParts).toHaveLength(3);
    const box = ir.depots[0];
    for (const lead of leads) {
      const end = lead.points.at(-1)!;
      expect(end.y).toBe(box.y + box.height);
      expect(end.x).toBeGreaterThan(box.x);
      expect(end.x).toBeLessThan(box.x + box.width);
    }

    data.customTracks[1].points.at(-1)!.trackSlot = -5;
    expect(LineDataSchema.safeParse(data).success).toBe(false);
    data.customTracks[1].points.at(-1)!.trackSlot = -6;
    data.customTracks.pop();
    expect(LineDataSchema.safeParse(data).success).toBe(false);
  });

  it('connects Beijing line 7 depots to their three-track stations and separates the four aligned Universal Resort stops', () => {
    const data = getLine('beijing', 'line7');
    const ir = compileLineLayout(data);
    for (const [station, depot, crossingParts] of [
      ['shuanghe', 'd_jiaohuachang', [1, 2]],
      ['gaoloujin', 'd_zhangjiawan', [3, 4]],
    ] as const) {
      expect(data.stations.find((s) => s.id === station)?.platformType).toBe('double-island-3');
      expect(data.depots.find((d) => d.id === depot)?.anchor).toMatchObject({ stationId: station, side: 'east' });
      const leads = ir.tracks.filter((track) => track.entityId === depot);
      expect(leads.map((track) => track.drawParts?.length ?? 1).sort()).toEqual(crossingParts);
      const center = ir.tracks.find((track) => track.id === `fac_ctr_${station}_body`)!;
      const centerLead = leads.find((track) => track.id.endsWith('_center'))!;
      expect(center.points[0]).toEqual(centerLead.points[0]);
    }
    expect(ir.portals.map((p) => p.label).sort()).toEqual(['1号线', '5号线', '8号线', '9号线', '9号线']);
    const terminal = ir.stationPositions.huanqiudujiaqu;
    const stops = ir.bufferStops.filter((stop) => stop.x > terminal.x).sort((a, b) => a.y - b.y);
    expect(stops).toHaveLength(4);
    expect(new Set(stops.map((stop) => stop.x)).size).toBe(1);
    for (let i = 1; i < stops.length; i++) {
      const a = stops[i - 1];
      const b = stops[i];
      expect(b.y - (b.halfHeight ?? 5) - (a.y + (a.halfHeight ?? 5))).toBeGreaterThan(2.5);
    }
  });

  it('separates Beijing line 8 depot approaches from the Changping and main-line connections', () => {
    const ir = compileLineLayout(getLine('beijing', 'line8'));
    expect(ir.portals.filter((portal) => portal.label === '昌平线').map((portal) => portal.entityId))
      .toEqual(['sid_zhuxinzhuang_changping']);
    const pingxifu = ir.tracks.filter((track) => track.entityId === 'd_pingxifu');
    expect(pingxifu.map((track) => track.drawParts?.length ?? 1)).toEqual([1, 2, 2]);
    expect(ir.tracks.filter((track) => track.entityId === 'd_yinghai')).toHaveLength(2);
    const yinghai = ir.stationPositions.yinghai;
    const terminalStops = ir.bufferStops.filter((stop) => stop.x > yinghai.x);
    expect(terminalStops.map((stop) => stop.y - yinghai.y).sort((a, b) => a - b)).toEqual([-10, 10]);
    expect(ir.portals.filter((portal) => portal.label === '10号线')).toHaveLength(3);
    expect(ir.portals.some((portal) => portal.entityId === 'sid_zhushikou_line7')).toBe(true);
  });

  it('imports Beijing batch 3 lines with loop topology and audited depot anchors', () => {
    const specs = [
      {
        code: 'line10',
        lineColor: '#0092BC',
        stations: 45,
        topology: 'loop' as const,
        directions: { up: 'bagou', down: 'huoqiying', upRail: 'top' as const },
        depots: ['d_wanliu', 'd_songjiazhuang10', 'd_wulu10'],
      },
      {
        code: 'line11',
        lineColor: '#ED796B',
        stations: 4,
        topology: 'linear' as const,
        directions: { up: 'xinshougang', down: 'moshikou', upRail: 'bottom' as const },
        depots: [],
      },
      {
        code: 'line12',
        lineColor: '#9C5F22',
        stations: 20,
        topology: 'linear' as const,
        directions: { up: 'dongbabei', down: 'sijiqingqiao', upRail: 'bottom' as const },
        depots: ['d_tiancun', 'd_dongba12'],
      },
    ];
    for (const spec of specs) {
      const seed = SEED_LINES.find((l) => l.cityCode === 'beijing' && l.code === spec.code);
      expect(seed, `Missing beijing/${spec.code}`).toBeDefined();
      expect(seed!.lineColor).toBe(spec.lineColor);
      const data = LineDataSchema.parse(seed!.data);
      expect(data.stations).toHaveLength(spec.stations);
      expect(data.topology).toBe(spec.topology);
      expect(data.directions).toEqual(spec.directions);
      expect(data.depots.map((d) => d.id)).toEqual(spec.depots);
      const ir = compileLineLayout(data);
      expect(ir.depots).toHaveLength(spec.depots.length);
      if (spec.topology === 'loop') {
        expect(ir.portals.filter((p) => p.portalType === 'loop-wrap')).toHaveLength(2);
      }
    }
  });

  it('keeps Beijing line 10 wrap rails continuous through the Bagou crossover and draws each depot approach separately', () => {
    const data = getLine('beijing', 'line10');
    const ir = compileLineLayout(data);
    const bagou = ir.tracks.filter((track) => track.entityId === 'c_bagou_w');
    expect(bagou).toHaveLength(2);
    const westRails = ir.tracks.filter((track) => track.id.startsWith('loop_stub_west_'));
    expect(westRails).toHaveLength(2);
    for (const track of bagou) {
      for (const point of [track.points[0], track.points.at(-1)!]) {
        expect(westRails.some((rail) => rail.points[0].y === point.y && rail.points[0].x < point.x && point.x < rail.points[1].x)).toBe(true);
      }
    }
    expect(data.stations.find((station) => station.id === 'songjiazhuang')?.platformType).toBe('double-island-3');
    for (const [depot, parts] of [['d_wanliu', [1, 3]], ['d_songjiazhuang10', [2, 2]], ['d_wulu10', [2, 2]]] as const) {
      const leads = ir.tracks.filter((track) => track.entityId === depot);
      expect(leads.map((track) => track.drawParts?.length ?? 1)).toEqual(parts);
    }
    const songjiazhuangApproach = ir.tracks.find((track) => track.id === 'ct_songjiazhuang_track3_to_depot')!;
    const songjiazhuangLead = ir.tracks.find((track) => track.id === 'ct_songjiazhuang_lead')!;
    expect(songjiazhuangLead.points).toContainEqual(songjiazhuangApproach.points.at(-1));
    const milestones = SEED_LINES.find((line) => line.cityCode === 'beijing' && line.code === 'line10')!.milestones;
    expect(milestones.map((record) => record.eventDate)).toEqual(['2008-07-19', '2012-12-30', '2013-05-05']);
    expect(milestones.find((record) => record.title.includes('成环'))?.eventDate).toBe('2013-05-05');
    expect(data.stations.filter((station) => station.note?.startsWith('2013-05-05')).map((station) => station.id))
      .toEqual(['jiaomendong', 'fengtaizhan', 'niwa']);
  });

  it('imports Beijing batch 4 lines with audited directions and depot anchors', () => {
    const specs = [
      {
        code: 'line13',
        lineColor: '#F4DA40',
        stations: 17,
        directions: { up: 'xizhimen', down: 'dongzhimen', upRail: 'top' as const },
        depots: ['d_huilongguan'],
      },
      {
        code: 'line15',
        lineColor: '#653279',
        stations: 20,
        directions: { up: 'fengbo', down: 'qinghuadongluxikou', upRail: 'top' as const },
        depots: ['d_maquanying', 'd_fengbo'],
      },
      {
        code: 'line18',
        lineColor: '#5753A2',
        stations: 11,
        directions: { up: 'malianwa', down: 'tiantongyuandong', upRail: 'top' as const },
        depots: ['d_xiaoxinzhuang'],
      },
    ];
    for (const spec of specs) {
      const seed = SEED_LINES.find((l) => l.cityCode === 'beijing' && l.code === spec.code);
      expect(seed, `Missing beijing/${spec.code}`).toBeDefined();
      expect(seed!.lineColor).toBe(spec.lineColor);
      const data = LineDataSchema.parse(seed!.data);
      expect(data.stations).toHaveLength(spec.stations);
      expect(data.directions).toEqual(spec.directions);
      expect(data.depots.map((d) => d.id)).toEqual(spec.depots);
      const ir = compileLineLayout(data);
      expect(ir.depots).toHaveLength(spec.depots.length);
    }
  });

  it('imports Beijing batch 5 lines with audited directions and depot anchors', () => {
    const specs = [
      {
        code: 'line19',
        lineColor: '#D3A6C8',
        stations: 10,
        directions: { up: 'mudanyuan', down: 'xingong', upRail: 'top' as const },
        depots: ['d_xingong'],
      },
      {
        code: 'lineChangping',
        lineColor: '#D986BA',
        stations: 20,
        directions: { up: 'changpingxishankou', down: 'jimenqiao', upRail: 'top' as const },
        depots: ['d_shisanling', 'd_dingsilu'],
      },
      {
        code: 'lineFangshan',
        lineColor: '#D86018',
        stations: 16,
        directions: { up: 'dongguantounan', down: 'yancundong', upRail: 'top' as const },
        depots: ['d_yancun'],
      },
    ];
    for (const spec of specs) {
      const seed = SEED_LINES.find((l) => l.cityCode === 'beijing' && l.code === spec.code);
      expect(seed, `Missing beijing/${spec.code}`).toBeDefined();
      expect(seed!.lineColor).toBe(spec.lineColor);
      const data = LineDataSchema.parse(seed!.data);
      expect(data.stations).toHaveLength(spec.stations);
      expect(data.directions).toEqual(spec.directions);
      expect(data.depots.map((d) => d.id)).toEqual(spec.depots);
      const ir = compileLineLayout(data);
      expect(ir.depots).toHaveLength(spec.depots.length);
    }
    const changping = getLine('beijing', 'lineChangping');
    const qinghexiaoyingqiao = changping.stations.find((s) => s.id === 'qinghexiaoyingqiao')!;
    expect(qinghexiaoyingqiao.platformType).toBe('stacked');
    expect(qinghexiaoyingqiao.stackedFloorLabels).toEqual(['B3', 'B4']);
  });

  it('imports Beijing batch 6 lines with audited directions and depot anchors', () => {
    const specs = [
      {
        code: 'lineYanfang',
        lineColor: '#D86018',
        stations: 9,
        directions: { up: 'yancundong', down: 'yanshan', upRail: 'bottom' as const },
        depots: ['d_yancunbei'],
      },
      {
        code: 'lineYizhuang',
        lineColor: '#D0006F',
        stations: 14,
        directions: { up: 'songjiazhuang', down: 'yizhuanghuochezhan', upRail: 'top' as const },
        depots: ['d_taihu', 'd_songjiazhuang_yizhuang'],
      },
      {
        code: 'lineS1',
        lineColor: '#A45A2A',
        stations: 8,
        directions: { up: 'pingguoyuan', down: 'shichang', upRail: 'bottom' as const },
        depots: ['d_shimenying'],
      },
    ];
    for (const spec of specs) {
      const seed = SEED_LINES.find((l) => l.cityCode === 'beijing' && l.code === spec.code);
      expect(seed, `Missing beijing/${spec.code}`).toBeDefined();
      expect(seed!.lineColor).toBe(spec.lineColor);
      const data = LineDataSchema.parse(seed!.data);
      expect(data.stations).toHaveLength(spec.stations);
      expect(data.directions).toEqual(spec.directions);
      expect(data.depots.map((d) => d.id)).toEqual(spec.depots);
      const ir = compileLineLayout(data);
      expect(ir.depots).toHaveLength(spec.depots.length);
    }
  });

  it('imports Beijing batch 7 and 8 lines with branch topology and deferred stations', () => {
    const specs = [
      {
        code: 'lineXijiao',
        lineColor: '#E20621',
        stations: 6,
        topology: 'linear' as const,
        directions: { up: 'bagou', down: 'xiangshan', upRail: 'bottom' as const },
        depots: ['d_bagou'],
      },
      {
        code: 'lineCapitalAirport',
        lineColor: '#A192B2',
        stations: 6,
        topology: 'branch' as const,
        directions: { up: 'beixinqiao', down: '2haozhanlou', upRail: 'top' as const },
        depots: ['d_tianzhu'],
      },
      {
        code: 'lineDaxingAirport',
        lineColor: '#004A9C',
        stations: 3,
        topology: 'linear' as const,
        directions: { up: 'caoqiao', down: 'daxingjichang', upRail: 'bottom' as const },
        depots: ['d_cigezhuang', 'd_daxingjichang'],
      },
      {
        code: 'lineT1',
        lineColor: '#E6081B',
        stations: 15,
        topology: 'linear' as const,
        directions: { up: 'dinghaiyuan', down: 'quzhuang', upRail: 'top' as const },
        depots: ['d_laoguanli'],
      },
    ];
    for (const spec of specs) {
      const seed = SEED_LINES.find((l) => l.cityCode === 'beijing' && l.code === spec.code);
      expect(seed, `Missing beijing/${spec.code}`).toBeDefined();
      expect(seed!.lineColor).toBe(spec.lineColor);
      const data = LineDataSchema.parse(seed!.data);
      expect(data.stations).toHaveLength(spec.stations);
      expect(data.topology).toBe(spec.topology);
      expect(data.directions).toEqual(spec.directions);
      expect(data.depots.map((d) => d.id)).toEqual(spec.depots);
      const ir = compileLineLayout(data);
      expect(ir.depots).toHaveLength(spec.depots.length);
    }
    const capital = getLine('beijing', 'lineCapitalAirport');
    const terminal2 = capital.stations.find((s) => s.id === '2haozhanlou')!;
    expect(terminal2.yLevel).toBe(1);
    expect(terminal2.branchId).toBe('airport');
    const wangjingnan = capital.stations.find((s) => s.id === 'wangjingnan')!;
    expect(wangjingnan.status).toBe('暂缓开通');
    const t1 = getLine('beijing', 'lineT1');
    const laoguanli = t1.stations.find((s) => s.id === 'laoguanli')!;
    expect(laoguanli.status).toBe('暂缓开通');
    const lastSegment = t1.segments[t1.segments.length - 1];
    expect(lastSegment.status).toBe('未施工');
  });

  it('prevents text, portal, depot, and station bounding-box overlaps across all 47 seed lines', () => {
    const estWidth = (str: string, fs: number) => {
      let w = 0;
      for (const ch of str) {
        w += /[\u4e00-\u9fa5（）【】、，。]/.test(ch) ? fs : fs * 0.58;
      }
      return w;
    };
    type Box = { id: string; kind: string; text: string; x1: number; y1: number; x2: number; y2: number };
    const boxesOverlap = (a: Box, b: Box, pad = 2) =>
      a.x1 - pad < b.x2 && a.x2 + pad > b.x1 && a.y1 - pad < b.y2 && a.y2 + pad > b.y1;

    for (const line of SEED_LINES) {
      const ir = compileLineLayout(LineDataSchema.parse(line.data));
      const boxes: Box[] = [];
      for (const lbl of ir.labels) {
        const fs = lbl.priority === 'primary' ? 12.5 : 10;
        const w = estWidth(lbl.text, fs);
        const x1 = lbl.anchor === 'middle' ? lbl.x - w / 2 : lbl.anchor === 'start' ? lbl.x : lbl.x - w;
        boxes.push({ id: lbl.id, kind: `label:${lbl.priority}`, text: lbl.text, x1, y1: lbl.y - fs + 1, x2: x1 + w, y2: lbl.y + 2 });
        if (lbl.priority === 'primary' && lbl.transferLines?.length) {
          const tText = `换乘${lbl.transferLines.join('、')}`;
          const tw = estWidth(tText, 10);
          const tx1 = lbl.anchor === 'middle' ? lbl.x - tw / 2 : lbl.anchor === 'start' ? lbl.x : lbl.x - tw;
          boxes.push({ id: `${lbl.id}_tr`, kind: 'label:transfer', text: tText, x1: tx1, y1: lbl.y + 13.5 - 9, x2: tx1 + tw, y2: lbl.y + 15.5 });
        }
      }
      for (const pt of ir.portals) {
        boxes.push({ id: `${pt.id}_arrow`, kind: 'portal', text: pt.label, x1: pt.x - 6, y1: pt.y - 6, x2: pt.x + 6, y2: pt.y + 6 });
        if (!pt.hideLabel && pt.label) {
          const pw = estWidth(pt.label, 11);
          const px1 = pt.dir === 1 ? pt.x + 10 : pt.x - 10 - pw;
          boxes.push({ id: `${pt.id}_lbl`, kind: 'portal-label', text: pt.label, x1: px1, y1: pt.y - 7, x2: px1 + pw, y2: pt.y + 6 });
        }
      }
      for (const d of ir.depots) {
        boxes.push({ id: d.id, kind: 'depot', text: d.name, x1: d.x, y1: d.y, x2: d.x + d.width, y2: d.y + d.height });
      }
      for (const s of ir.stations) {
        boxes.push({ id: `st_${s.id}`, kind: 'station', text: s.name, x1: s.x - s.halfWidth, y1: s.y + s.topY, x2: s.x + s.halfWidth, y2: s.y + s.bottomY });
      }

      const overlaps: string[] = [];
      for (let i = 0; i < boxes.length; i++) {
        for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i];
          const b = boxes[j];
          if (`${a.id}_tr` === b.id || `${b.id}_tr` === a.id) continue;
          if (a.id.replace('_arrow', '') === b.id.replace('_lbl', '')) continue;
          if (boxesOverlap(a, b, 2)) {
            overlaps.push(`${a.kind}[${a.text}] <-> ${b.kind}[${b.text}]`);
          }
        }
      }
      expect(overlaps, `${line.cityCode}/${line.code}`).toEqual([]);
    }
  });
});
