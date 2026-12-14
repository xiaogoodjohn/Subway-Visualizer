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

  it('compiles the Z4 operating boundary without guessing directional progress', () => {
    const data = getLine('tianjin', 'lineZ4');
    const ir = compileLineLayout(data);

    const upSeg = ir.tracks.find((t) => t.entityId === 't_dijiu_diwu_up');
    const downSeg = ir.tracks.find((t) => t.entityId === 't_dijiu_diwu_down');
    expect(upSeg?.status).toBe('建设中');
    expect(downSeg?.status).toBe('建设中');
    expect(upSeg?.progress).toBeUndefined();
    expect(downSeg?.progress).toBeUndefined();
    expect(ir.stations.filter((station) => station.status === '运营中').at(-1)?.id).toBe('beitang');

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

  it('checks the direction table and graph track positions for all 13 Tianjin lines', () => {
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
      ['lineZ4', '寨上', '滨海站', 'top'],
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
      if (seg.source === 'chegongzhuang' && seg.target === 'xizhimen') continue;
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

  it('keeps one verifiable encyclopedia source per concise real-line milestone', () => {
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
        expect(source.protocol).toBe('https:');
        expect(['baike.baidu.com', 'zh.wikipedia.org']).toContain(source.hostname);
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
    expect(hosts.size).toBe(2);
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
