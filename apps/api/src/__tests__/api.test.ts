import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'subway-api-test-'));
process.env.SUBWAY_DATA_DIR = path.join(tmpDir, 'data');
process.env.SUBWAY_UPLOADS_DIR = path.join(tmpDir, 'uploads');

const { buildApp } = await import('../app.js');
const { sqlite } = await import('../db/index.js');
const { updateSeedReferences } = await import('../db/seed.js');

let app: FastifyInstance;
let adminCookie = '';

function extractCookie(res: { headers: Record<string, string | string[] | number | undefined> }): string {
  const setCookie = res.headers['set-cookie'];
  const raw = Array.isArray(setCookie) ? setCookie[0] : setCookie;
  if (!raw || typeof raw !== 'string') throw new Error('Missing set-cookie header');
  return raw.split(';')[0];
}

beforeAll(async () => {
  app = await buildApp({ logger: false, serveWeb: false });
});

afterAll(async () => {
  await app.close();
  sqlite.close();
  try {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  } catch {
    // Windows temp handle cleanup best-effort
  }
});

describe('Subway API Integration Tests', () => {
  it('serves public health, overview, cities, and line detail', async () => {
    const health = await app.inject({ method: 'GET', url: '/api/health' });
    expect(health.statusCode).toBe(200);
    expect(health.json().status).toBe('ok');

    const overview = await app.inject({ method: 'GET', url: '/api/overview' });
    expect(overview.statusCode).toBe(200);
    expect(overview.json().cityCount).toBe(3);
    expect(overview.json().lineCount).toBe(16);
    expect(overview.json().totalStations).toBeGreaterThan(200);
    expect(overview.json().cities).toHaveLength(3);
    expect(typeof overview.json().milestoneCount).toBe('number');
    expect(typeof overview.json().approvedSubmissionCount).toBe('number');

    const citiesRes = await app.inject({ method: 'GET', url: '/api/cities' });
    expect(citiesRes.statusCode).toBe(200);
    expect(citiesRes.json()).toHaveLength(3);
    const tianjinCity = citiesRes.json().find((c: { code: string }) => c.code === 'tianjin');
    expect(tianjinCity?.lines).toHaveLength(13);

    const tj1 = await app.inject({ method: 'GET', url: '/api/lines/tianjin/line1' });
    expect(tj1.statusCode).toBe(200);
    expect(tj1.json().data.stations.length).toBe(33);
  });

  it('serves the Tianjin line colors from the workbook HEX column', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/cities' });
    const tianjin = res.json().find((city: { code: string }) => city.code === 'tianjin');
    const colors = Object.fromEntries(
      tianjin.lines.map(({ code, lineColor }: { code: string; lineColor: string }) => [code, lineColor]),
    );

    expect(colors).toEqual({
      line1: '#CC0033',
      line2: '#CCCC00',
      line3: '#0099CC',
      line4: '#006633',
      line5: '#CC6600',
      line6: '#993366',
      line7: '#B38033',
      line8: '#663399',
      line9: '#3366CC',
      line10: '#99CC00',
      line11: '#003EB3',
      jinjing: '#CC99CC',
      lineZ4: '#A675FF',
    });
  });

  it('updates legacy Tianjin colors on startup without replacing other line data', async () => {
    const readLine = sqlite.prepare('SELECT * FROM lines WHERE city_code = ? AND code = ?');
    const setColor = sqlite.prepare('UPDATE lines SET line_color = ? WHERE city_code = ? AND code = ?');
    const originalTianjin = readLine.get('tianjin', 'line1') as { line_color: string };
    const originalCustom = readLine.get('tianjin', 'line2') as { line_color: string };
    const originalBeijing = readLine.get('beijing', 'line1') as { line_color: string };

    setColor.run('#D13438', 'tianjin', 'line1');
    setColor.run('#123456', 'tianjin', 'line2');
    setColor.run('#D13438', 'beijing', 'line1');

    let restarted: FastifyInstance | undefined;
    try {
      restarted = await buildApp({ serveWeb: false });

      const detail = await restarted.inject({ method: 'GET', url: '/api/lines/tianjin/line1' });
      expect(detail.json().line.lineColor).toBe('#CC0033');
      expect(readLine.get('tianjin', 'line1')).toEqual(originalTianjin);
      expect(readLine.get('tianjin', 'line2')).toEqual({ ...originalCustom, line_color: '#123456' });
      expect(readLine.get('beijing', 'line1')).toEqual({ ...originalBeijing, line_color: '#D13438' });
    } finally {
      setColor.run(originalTianjin.line_color, 'tianjin', 'line1');
      setColor.run(originalCustom.line_color, 'tianjin', 'line2');
      setColor.run(originalBeijing.line_color, 'beijing', 'line1');
      await restarted?.close();
    }
  });

  it('refreshes seeded timeline entries while keeping manual records and edits', async () => {
    const line = sqlite.prepare(`
      SELECT id, current_data_json FROM lines WHERE city_code = 'tianjin' AND code = 'line1'
    `).get() as { id: number; current_data_json: string };
    const current = JSON.parse(line.current_data_json);
    current.stations[0].note = 'Edited station';
    sqlite.prepare('UPDATE lines SET current_data_json = ? WHERE id = ?').run(JSON.stringify(current), line.id);
    const insertMilestone = sqlite.prepare(`
      INSERT INTO milestones (line_id, event_date, title, is_seed, created_at)
      VALUES (?, '2026-01-01', ?, ?, '2026-01-01T00:00:00.000Z')
    `);
    insertMilestone.run(line.id, 'Obsolete seed', 1);
    const { lastInsertRowid } = insertMilestone.run(line.id, 'Manual note', 0);

    try {
      updateSeedReferences();
      const detail = await app.inject({ method: 'GET', url: '/api/lines/tianjin/line1' });
      const response = detail.json();
      expect(response.data.stations[0].note).toBe('Edited station');
      expect(response.milestones.map((m: { title: string }) => m.title)).not.toContain('Obsolete seed');
      expect(response.milestones.find((m: { title: string }) => m.title === 'Manual note')?.id).toBe(Number(lastInsertRowid));
      expect(response.milestones.find((m: { targetId: string }) => m.targetId === 'xinhualu')?.sourceUrl)
        .toMatch(/^https:\/\/zh\.wikipedia\.org\/wiki\//);
      updateSeedReferences();
      const repeated = await app.inject({ method: 'GET', url: '/api/lines/tianjin/line1' });
      expect(repeated.json().milestones).toEqual(response.milestones);
    } finally {
      sqlite.prepare('UPDATE lines SET current_data_json = ? WHERE id = ?').run(line.current_data_json, line.id);
      sqlite.prepare('DELETE FROM milestones WHERE id = ?').run(lastInsertRowid);
    }
  });

  it('rejects unauthenticated admin requests and authenticates valid admin login', async () => {
    const unauth = await app.inject({ method: 'GET', url: '/api/admin/cities' });
    expect(unauth.statusCode).toBe(401);

    const loginRes = await app.inject({
      method: 'POST',
      url: '/api/admin/login',
      payload: { username: 'admin', password: process.env.ADMIN_DEFAULT_PASSWORD || 'admin123' },
    });
    expect(loginRes.statusCode).toBe(200);
    expect(loginRes.json().authenticated).toBe(true);
    adminCookie = extractCookie(loginRes);

    const meRes = await app.inject({
      method: 'GET',
      url: '/api/admin/me',
      headers: { cookie: adminCookie },
    });
    expect(meRes.statusCode).toBe(200);
    expect(meRes.json().authenticated).toBe(true);
    expect(meRes.json().admin.permissions).toContain('roles:manage');
  });

  it('supports city/line CRUD, line data revision snapshots, and rollback', async () => {
    const createCity = await app.inject({
      method: 'POST',
      url: '/api/admin/cities',
      headers: { cookie: adminCookie },
      payload: { code: 'shanghai', name: '上海', sortOrder: 3 },
    });
    expect(createCity.statusCode).toBe(201);

    const createLine = await app.inject({
      method: 'POST',
      url: '/api/admin/lines',
      headers: { cookie: adminCookie },
      payload: { cityCode: 'shanghai', code: 'line10', name: '10号线', lineColor: '#C7AFD4', topology: 'linear' },
    });
    expect(createLine.statusCode).toBe(201);

    const lineBefore = await app.inject({ method: 'GET', url: '/api/lines/shanghai/line10' });
    const draft = lineBefore.json().data;
    draft.stations[0].status = '运营中';

    const saveRes = await app.inject({
      method: 'PUT',
      url: '/api/admin/lines/shanghai/line10/data',
      headers: { cookie: adminCookie },
      payload: { data: draft, changeNote: '更新起点站状态' },
    });
    expect(saveRes.statusCode).toBe(200);
    expect(saveRes.json().version).toBe(2);

    const revsRes = await app.inject({
      method: 'GET',
      url: '/api/admin/lines/shanghai/line10/revisions',
      headers: { cookie: adminCookie },
    });
    expect(revsRes.statusCode).toBe(200);
    expect(revsRes.json()).toHaveLength(2);

    const rbRes = await app.inject({
      method: 'POST',
      url: '/api/admin/lines/shanghai/line10/rollback/1',
      headers: { cookie: adminCookie },
    });
    expect(rbRes.statusCode).toBe(200);
    expect(rbRes.json().data.stations[0].status).toBe('规划中');

    const delCity = await app.inject({
      method: 'DELETE',
      url: '/api/admin/cities/shanghai',
      headers: { cookie: adminCookie },
    });
    expect(delCity.statusCode).toBe(200);
  });

  it('handles public progress submission, image upload, and one-click admin approve auto-merge', async () => {
    const tinyPngBase64 =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const uploadRes = await app.inject({
      method: 'POST',
      url: '/api/uploads/image',
      payload: { filename: 'proof.png', dataUrl: tinyPngBase64 },
    });
    expect(uploadRes.statusCode).toBe(201);
    const uploadedUrl = uploadRes.json().url;
    expect(uploadedUrl).toMatch(/^\/uploads\/.+\.png$/);

    const subRes = await app.inject({
      method: 'POST',
      url: '/api/submissions',
      payload: {
        cityCode: 'tianjin',
        lineCode: 'lineZ4',
        targetType: 'station',
        targetId: 'kejidaxue',
        targetLabel: '科技大学',
        proposedStatus: '试运行',
        proposedProgress: 92,
        eventDate: '2026-12-12',
        description: '科技大学站装修完工，具备试运行条件',
        submitterNickname: '滨海铁迷',
        evidenceImageUrl: uploadedUrl,
      },
    });
    expect(subRes.statusCode).toBe(201);
    const subId = subRes.json().id;
    expect(subRes.json().beforeStatus).toBe('建设中');

    const pubList = await app.inject({ method: 'GET', url: '/api/submissions/public' });
    expect(pubList.statusCode).toBe(200);
    expect(pubList.json().some((s: { id: number }) => s.id === subId)).toBe(true);

    const approveRes = await app.inject({
      method: 'POST',
      url: `/api/admin/submissions/${subId}/approve`,
      headers: { cookie: adminCookie },
      payload: { reviewNote: '核实有效，采纳更新' },
    });
    expect(approveRes.statusCode).toBe(200);
    expect(approveRes.json().mutatedTargetFound).toBe(true);

    const updatedLine = await app.inject({ method: 'GET', url: '/api/lines/tianjin/lineZ4' });
    const st = updatedLine.json().data.stations.find((s: { id: string }) => s.id === 'kejidaxue');
    expect(st.status).toBe('试运行');
    expect(st.progress).toBe(92);
    expect(
      updatedLine.json().milestones.some((m: { targetId: string }) => m.targetId === 'kejidaxue'),
    ).toBe(true);
  });

  it('enforces strong passwords, forced password change, brute-force lockout, custom roles, line scopes, and stateful sessions', async () => {
    // 1. Draft line privacy
    const draftLineRes = await app.inject({
      method: 'POST',
      url: '/api/admin/lines',
      headers: { cookie: adminCookie },
      payload: {
        cityCode: 'tianjin',
        code: 'line-draft-test',
        name: '测试草稿线',
        lineColor: '#FF5500',
        topology: 'linear',
        published: false,
      },
    });
    expect(draftLineRes.statusCode).toBe(201);
    expect((await app.inject({ method: 'GET', url: '/api/lines/tianjin/line-draft-test' })).statusCode).toBe(404);

    // 2. Weak password rejected
    const weakCreate = await app.inject({
      method: 'POST',
      url: '/api/admin/users',
      headers: { cookie: adminCookie },
      payload: {
        username: 'weak_user',
        password: '123',
        role: 'editor',
        scopeType: 'all',
      },
    });
    expect(weakCreate.statusCode).toBe(400);

    // 3. Create custom role (audit + submissions:read only)
    const createRole = await app.inject({
      method: 'POST',
      url: '/api/admin/roles',
      headers: { cookie: adminCookie },
      payload: {
        code: 'sub_observer',
        name: '投稿观察员',
        description: '仅查看投稿',
        permissions: ['cities:read', 'submissions:read'],
      },
    });
    expect(createRole.statusCode).toBe(201);

    // 4. Create line-scoped editor with mustChangePassword=true
    const createEditor = await app.inject({
      method: 'POST',
      url: '/api/admin/users',
      headers: { cookie: adminCookie },
      payload: {
        username: 'z4_editor',
        displayName: 'Z4线维护员',
        password: 'TempPass#2026',
        role: 'editor',
        scopeType: 'lines',
        allowedLines: ['tianjin/lineZ4'],
        mustChangePassword: true,
      },
    });
    expect(createEditor.statusCode).toBe(201);
    const editorId = createEditor.json().id;

    // Login from 2 devices before changing password
    const login1 = await app.inject({
      method: 'POST',
      url: '/api/admin/login',
      payload: { username: 'z4_editor', password: 'TempPass#2026' },
    });
    expect(login1.statusCode).toBe(200);
    expect(login1.json().admin.mustChangePassword).toBe(true);
    const editorCookie1 = extractCookie(login1);

    const login2 = await app.inject({
      method: 'POST',
      url: '/api/admin/login',
      payload: { username: 'z4_editor', password: 'TempPass#2026' },
    });
    const editorCookie2 = extractCookie(login2);

    // Must change password blocks business routes until password updated
    const blockedBeforePwd = await app.inject({
      method: 'GET',
      url: '/api/admin/lines/tianjin/lineZ4',
      headers: { cookie: editorCookie1 },
    });
    expect(blockedBeforePwd.statusCode).toBe(403);
    expect(blockedBeforePwd.json().code).toBe('PASSWORD_CHANGE_REQUIRED');

    const changePwdRes = await app.inject({
      method: 'POST',
      url: '/api/admin/change-password',
      headers: { cookie: editorCookie1 },
      payload: { currentPassword: 'TempPass#2026', newPassword: 'NewStrong#2026' },
    });
    expect(changePwdRes.statusCode).toBe(200);
    expect(changePwdRes.json().revokedOtherSessions).toBeGreaterThanOrEqual(1);

    // Other device session was automatically revoked
    const revokedOther = await app.inject({
      method: 'GET',
      url: '/api/admin/me',
      headers: { cookie: editorCookie2 },
    });
    expect(revokedOther.json().authenticated).toBe(false);

    // 5. Line-level scope enforcement: can access tianjin/lineZ4, 403 on tianjin/line1 & beijing/line1
    expect(
      (await app.inject({ method: 'GET', url: '/api/admin/lines/tianjin/lineZ4', headers: { cookie: editorCookie1 } })).statusCode,
    ).toBe(200);
    expect(
      (await app.inject({ method: 'GET', url: '/api/admin/lines/tianjin/line1', headers: { cookie: editorCookie1 } })).statusCode,
    ).toBe(403);
    expect(
      (await app.inject({ method: 'GET', url: '/api/admin/lines/beijing/line1', headers: { cookie: editorCookie1 } })).statusCode,
    ).toBe(403);

    // 6. Custom role user enforcement
    const createCustomUser = await app.inject({
      method: 'POST',
      url: '/api/admin/users',
      headers: { cookie: adminCookie },
      payload: {
        username: 'obs_user',
        password: 'ObsUser#2026',
        role: 'sub_observer',
        scopeType: 'cities',
        allowedCities: ['tianjin'],
        mustChangePassword: false,
      },
    });
    expect(createCustomUser.statusCode).toBe(201);
    const customUserId = createCustomUser.json().id;

    const obsLogin = await app.inject({
      method: 'POST',
      url: '/api/admin/login',
      payload: { username: 'obs_user', password: 'ObsUser#2026' },
    });
    const obsCookie = extractCookie(obsLogin);
    expect((await app.inject({ method: 'GET', url: '/api/admin/submissions', headers: { cookie: obsCookie } })).statusCode).toBe(200);
    expect((await app.inject({ method: 'POST', url: '/api/admin/cities', headers: { cookie: obsCookie }, payload: { code: 'x', name: 'X' } })).statusCode).toBe(403);

    // 7. Brute-force lockout after 5 wrong passwords + super admin unlock
    for (let i = 0; i < 5; i++) {
      const failRes = await app.inject({
        method: 'POST',
        url: '/api/admin/login',
        payload: { username: 'obs_user', password: 'WrongPassword#1' },
      });
      expect(failRes.statusCode).toBe(401);
    }
    const lockedRes = await app.inject({
      method: 'POST',
      url: '/api/admin/login',
      payload: { username: 'obs_user', password: 'ObsUser#2026' },
    });
    expect(lockedRes.statusCode).toBe(423);

    const unlockRes = await app.inject({
      method: 'POST',
      url: `/api/admin/users/${customUserId}/unlock`,
      headers: { cookie: adminCookie },
    });
    expect(unlockRes.statusCode).toBe(200);
    const afterUnlock = await app.inject({
      method: 'POST',
      url: '/api/admin/login',
      payload: { username: 'obs_user', password: 'ObsUser#2026' },
    });
    expect(afterUnlock.statusCode).toBe(200);

    // 8. Paginated & filtered audit logs capture denied & failed events
    const deniedLogs = await app.inject({
      method: 'GET',
      url: '/api/admin/audit-logs?result=denied&page=1&pageSize=10',
      headers: { cookie: adminCookie },
    });
    expect(deniedLogs.statusCode).toBe(200);
    expect(deniedLogs.json().total).toBeGreaterThanOrEqual(1);
    expect(deniedLogs.json().items.some((l: { result: string }) => l.result === 'denied')).toBe(true);

    // 9. Global active sessions view & revoke
    const sessionsRes = await app.inject({
      method: 'GET',
      url: '/api/admin/sessions',
      headers: { cookie: adminCookie },
    });
    expect(sessionsRes.statusCode).toBe(200);
    expect(sessionsRes.json().length).toBeGreaterThanOrEqual(2);

    // Cleanup
    await app.inject({ method: 'DELETE', url: '/api/admin/lines/tianjin/line-draft-test', headers: { cookie: adminCookie } });
    await app.inject({ method: 'DELETE', url: `/api/admin/users/${editorId}`, headers: { cookie: adminCookie } });
    await app.inject({ method: 'DELETE', url: `/api/admin/users/${customUserId}`, headers: { cookie: adminCookie } });
    await app.inject({ method: 'DELETE', url: '/api/admin/roles/sub_observer', headers: { cookie: adminCookie } });
  });
});
