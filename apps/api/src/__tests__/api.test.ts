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
const { getCaptchaAnswerForTest } = await import('../utils/captcha.js');

let app: FastifyInstance;
let adminCookie = '';

async function issueTestCaptcha(endpoint = '/api/admin/captcha'): Promise<{ captchaId: string; captchaCode: string }> {
  const res = await app.inject({ method: 'GET', url: endpoint });
  expect(res.statusCode).toBe(200);
  const body = res.json();
  expect(typeof body.captchaId).toBe('string');
  expect(body.imageDataUrl).toMatch(/^data:image\/svg\+xml;base64,/);
  expect('answer' in body).toBe(false);
  const answer = getCaptchaAnswerForTest(body.captchaId);
  if (!answer) throw new Error('Expected test captcha answer to exist');
  return { captchaId: body.captchaId, captchaCode: answer };
}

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
    expect(overview.json().lineCount).toBe(47);
    expect(overview.json().totalStations).toBeGreaterThan(200);
    expect(overview.json().cities).toHaveLength(3);
    expect(typeof overview.json().milestoneCount).toBe('number');
    expect(typeof overview.json().approvedSubmissionCount).toBe('number');
    expect('sourceUrl' in overview.json().recentMilestones[0]).toBe(true);
    expect(Array.isArray(overview.json().milestonesByCity?.tianjin)).toBe(true);
    expect(Array.isArray(overview.json().milestonesByCity?.beijing)).toBe(true);
    expect(typeof overview.json().milestoneCountByCity?.tianjin).toBe('number');
    expect(typeof overview.json().milestoneCountByCity?.beijing).toBe('number');

    const citiesRes = await app.inject({ method: 'GET', url: '/api/cities' });
    expect(citiesRes.statusCode).toBe(200);
    expect(citiesRes.json()).toHaveLength(3);
    const tianjinCity = citiesRes.json().find((c: { code: string }) => c.code === 'tianjin');
    expect(tianjinCity?.lines).toHaveLength(15);
    const tjCodes = tianjinCity.lines.map((l: { code: string }) => l.code);
    expect(tjCodes.slice(0, 2)).toEqual(['line1', 'line2']);
    expect(tjCodes.slice(-3)).toEqual(['lineB1', 'lineZ2', 'lineZ4']);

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
      lineB1: '#E24B6C',
      lineZ2: '#0172AC',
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
        .toMatch(/^https:\/\/www\.tj\.gov\.cn\//);
      updateSeedReferences();
      const repeated = await app.inject({ method: 'GET', url: '/api/lines/tianjin/line1' });
      expect(repeated.json().milestones).toEqual(response.milestones);
    } finally {
      sqlite.prepare('UPDATE lines SET current_data_json = ? WHERE id = ?').run(line.current_data_json, line.id);
      sqlite.prepare('DELETE FROM milestones WHERE id = ?').run(lastInsertRowid);
    }
  });

  it('rejects unauthenticated admin requests, enforces captcha, and authenticates valid admin login', async () => {
    const unauth = await app.inject({ method: 'GET', url: '/api/admin/cities' });
    expect(unauth.statusCode).toBe(401);

    const adminPassword = process.env.ADMIN_DEFAULT_PASSWORD || 'admin123';

    // Missing captcha rejected
    const missingCaptcha = await app.inject({
      method: 'POST',
      url: '/api/admin/login',
      payload: { username: 'admin', password: adminPassword },
    });
    expect(missingCaptcha.statusCode).toBe(400);
    expect(missingCaptcha.json().code).toBe('CAPTCHA_REQUIRED');

    // Wrong captcha rejected and single-use consumed
    const wrongCap = await issueTestCaptcha();
    const invalidCaptcha = await app.inject({
      method: 'POST',
      url: '/api/admin/login',
      payload: {
        username: 'admin',
        password: adminPassword,
        captchaId: wrongCap.captchaId,
        captchaCode: '0000',
      },
    });
    expect(invalidCaptcha.statusCode).toBe(400);
    expect(invalidCaptcha.json().code).toBe('CAPTCHA_INVALID');

    // Replaying consumed captchaId rejected as expired
    const replayCaptcha = await app.inject({
      method: 'POST',
      url: '/api/admin/login',
      payload: {
        username: 'admin',
        password: adminPassword,
        captchaId: wrongCap.captchaId,
        captchaCode: wrongCap.captchaCode,
      },
    });
    expect(replayCaptcha.statusCode).toBe(400);
    expect(replayCaptcha.json().code).toBe('CAPTCHA_EXPIRED');

    // Valid captcha (case-insensitive) succeeds
    const validCap = await issueTestCaptcha();
    const loginRes = await app.inject({
      method: 'POST',
      url: '/api/admin/login',
      payload: {
        username: 'admin',
        password: adminPassword,
        captchaId: validCap.captchaId,
        captchaCode: validCap.captchaCode.toLowerCase(),
      },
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

  it('supports per-line logoUrl across admin CRUD and public routes', async () => {
    const createCity = await app.inject({
      method: 'POST',
      url: '/api/admin/cities',
      headers: { cookie: adminCookie },
      payload: { code: 'logo-city', name: '徽标城', logoUrl: '/beijing-logo.png', sortOrder: 8 },
    });
    expect(createCity.statusCode).toBe(201);

    const createLine = await app.inject({
      method: 'POST',
      url: '/api/admin/lines',
      headers: { cookie: adminCookie },
      payload: {
        cityCode: 'logo-city',
        code: 'line4',
        name: '4号线',
        lineColor: '#008C95',
        logoUrl: '/bjmtr-logo.png',
      },
    });
    expect(createLine.statusCode).toBe(201);
    expect(createLine.json().logoUrl).toBe('/bjmtr-logo.png');

    const overviewRes = await app.inject({ method: 'GET', url: '/api/overview' });
    expect(overviewRes.statusCode).toBe(200);
    const overviewCity = overviewRes.json().cities.find((c: { code: string }) => c.code === 'logo-city');
    expect(overviewCity.lines[0].logoUrl).toBe('/bjmtr-logo.png');

    const citiesRes = await app.inject({ method: 'GET', url: '/api/cities' });
    expect(citiesRes.statusCode).toBe(200);
    const pubCity = citiesRes.json().find((c: { code: string }) => c.code === 'logo-city');
    expect(pubCity.lines[0].logoUrl).toBe('/bjmtr-logo.png');

    const detailRes = await app.inject({ method: 'GET', url: '/api/lines/logo-city/line4' });
    expect(detailRes.statusCode).toBe(200);
    expect(detailRes.json().line.logoUrl).toBe('/bjmtr-logo.png');

    const clearLogoRes = await app.inject({
      method: 'PUT',
      url: '/api/admin/lines/logo-city/line4',
      headers: { cookie: adminCookie },
      payload: { logoUrl: null },
    });
    expect(clearLogoRes.statusCode).toBe(200);
    expect(clearLogoRes.json().logoUrl).toBeNull();

    const delCity = await app.inject({
      method: 'DELETE',
      url: '/api/admin/cities/logo-city',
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

    const basePayload = {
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
    };

    // Missing captcha rejected
    const missingCapRes = await app.inject({
      method: 'POST',
      url: '/api/submissions',
      payload: basePayload,
    });
    expect(missingCapRes.statusCode).toBe(400);
    expect(missingCapRes.json().code).toBe('CAPTCHA_REQUIRED');

    // Wrong captcha rejected
    const wrongSubCap = await issueTestCaptcha('/api/submissions/captcha');
    const wrongCapRes = await app.inject({
      method: 'POST',
      url: '/api/submissions',
      payload: { ...basePayload, captchaId: wrongSubCap.captchaId, captchaCode: '0000' },
    });
    expect(wrongCapRes.statusCode).toBe(400);
    expect(wrongCapRes.json().code).toBe('CAPTCHA_INVALID');

    // Login captcha cannot be used for submission (purpose isolation)
    const loginCapForSub = await issueTestCaptcha('/api/admin/captcha');
    const crossPurposeRes = await app.inject({
      method: 'POST',
      url: '/api/submissions',
      payload: { ...basePayload, ...loginCapForSub },
    });
    expect(crossPurposeRes.statusCode).toBe(400);
    expect(crossPurposeRes.json().code).toBe('CAPTCHA_INVALID');

    // Valid submission captcha succeeds
    const validSubCap = await issueTestCaptcha('/api/submissions/captcha');
    const subRes = await app.inject({
      method: 'POST',
      url: '/api/submissions',
      payload: {
        ...basePayload,
        captchaId: validSubCap.captchaId,
        captchaCode: validSubCap.captchaCode.toLowerCase(),
      },
    });
    expect(subRes.statusCode).toBe(201);
    const subId = subRes.json().id;
    expect(subRes.json().beforeStatus).toBe('主体结构封顶');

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
    const cap1 = await issueTestCaptcha();
    const login1 = await app.inject({
      method: 'POST',
      url: '/api/admin/login',
      payload: { username: 'z4_editor', password: 'TempPass#2026', ...cap1 },
    });
    expect(login1.statusCode).toBe(200);
    expect(login1.json().admin.mustChangePassword).toBe(true);
    const editorCookie1 = extractCookie(login1);

    const cap2 = await issueTestCaptcha();
    const login2 = await app.inject({
      method: 'POST',
      url: '/api/admin/login',
      payload: { username: 'z4_editor', password: 'TempPass#2026', ...cap2 },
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
    const rotatedEditorCookie = extractCookie(changePwdRes);

    // Old & other device sessions were automatically revoked
    const revokedOld = await app.inject({
      method: 'GET',
      url: '/api/admin/me',
      headers: { cookie: editorCookie1 },
    });
    expect(revokedOld.json().authenticated).toBe(false);

    const revokedOther = await app.inject({
      method: 'GET',
      url: '/api/admin/me',
      headers: { cookie: editorCookie2 },
    });
    expect(revokedOther.json().authenticated).toBe(false);

    // 5. Line-level scope enforcement: can access tianjin/lineZ4, 403 on tianjin/line1 & beijing/line1
    expect(
      (await app.inject({ method: 'GET', url: '/api/admin/lines/tianjin/lineZ4', headers: { cookie: rotatedEditorCookie } })).statusCode,
    ).toBe(200);
    expect(
      (await app.inject({ method: 'GET', url: '/api/admin/lines/tianjin/line1', headers: { cookie: rotatedEditorCookie } })).statusCode,
    ).toBe(403);
    expect(
      (await app.inject({ method: 'GET', url: '/api/admin/lines/beijing/line1', headers: { cookie: rotatedEditorCookie } })).statusCode,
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

    const obsCap = await issueTestCaptcha();
    const obsLogin = await app.inject({
      method: 'POST',
      url: '/api/admin/login',
      payload: { username: 'obs_user', password: 'ObsUser#2026', ...obsCap },
    });
    const obsCookie = extractCookie(obsLogin);
    expect((await app.inject({ method: 'GET', url: '/api/admin/submissions', headers: { cookie: obsCookie } })).statusCode).toBe(200);
    expect((await app.inject({ method: 'POST', url: '/api/admin/cities', headers: { cookie: obsCookie }, payload: { code: 'x', name: 'X' } })).statusCode).toBe(403);

    // 7. Brute-force lockout after 5 wrong passwords + super admin unlock
    for (let i = 0; i < 5; i++) {
      const failCap = await issueTestCaptcha();
      const failRes = await app.inject({
        method: 'POST',
        url: '/api/admin/login',
        payload: { username: 'obs_user', password: 'WrongPassword#1', ...failCap },
      });
      expect(failRes.statusCode).toBe(401);
    }
    const lockedCap = await issueTestCaptcha();
    const lockedRes = await app.inject({
      method: 'POST',
      url: '/api/admin/login',
      payload: { username: 'obs_user', password: 'ObsUser#2026', ...lockedCap },
    });
    expect(lockedRes.statusCode).toBe(423);

    const unlockRes = await app.inject({
      method: 'POST',
      url: `/api/admin/users/${customUserId}/unlock`,
      headers: { cookie: adminCookie },
    });
    expect(unlockRes.statusCode).toBe(200);
    const afterUnlockCap = await issueTestCaptcha();
    const afterUnlock = await app.inject({
      method: 'POST',
      url: '/api/admin/login',
      payload: { username: 'obs_user', password: 'ObsUser#2026', ...afterUnlockCap },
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

  it('three-way merges seed updates with manual /admin edits and reconstructs legacy baselines', async () => {
    const b1Row = sqlite
      .prepare("SELECT id, current_data_json, status_summary_json, updated_at FROM lines WHERE city_code = 'tianjin' AND code = 'lineB1'")
      .get() as { id: number; current_data_json: string; status_summary_json: string; updated_at: string };
    const origRevs = sqlite
      .prepare('SELECT version, data_json, change_note, operator_id, created_at FROM line_revisions WHERE line_id = ? ORDER BY version ASC')
      .all(b1Row.id) as Array<{ version: number; data_json: string; change_note: string; operator_id: number | null; created_at: string }>;
    const origBaseline = sqlite
      .prepare('SELECT seed_hash, seed_data_json, updated_at FROM seed_baselines WHERE line_id = ?')
      .get(b1Row.id) as { seed_hash: string; seed_data_json: string; updated_at: string } | undefined;

    try {
      // 1. Simulate older baseline where xinchengsi did not exist and ct_waitangongyuan_e was 未施工
      const currentSeed = JSON.parse(b1Row.current_data_json);
      const olderSeed = structuredClone(currentSeed);
      olderSeed.directions.down = 'xinchengyi';
      olderSeed.stations = olderSeed.stations.filter(
        (s: { id: string }) => !['xinchenger', 'xinchengsan', 'xinchengsi'].includes(s.id),
      );
      olderSeed.segments = olderSeed.segments.filter(
        (s: { target: string }) => !['xinchenger', 'xinchengsan', 'xinchengsi'].includes(s.target),
      );
      olderSeed.facilities = olderSeed.facilities.filter((f: { id: string }) => f.id !== 'tail_xinchengsi_e');
      olderSeed.depots = olderSeed.depots.filter((d: { id: string }) => d.id !== 'd_yantian');
      const oldWtgFac = olderSeed.facilities.find((f: { id: string }) => f.id === 'ct_waitangongyuan_e');
      oldWtgFac.status = '未施工';
      const olderSeedJson = JSON.stringify(olderSeed);

      // Admin edits ct_waitangongyuan_e on the older diagram via /admin
      const localDraft = structuredClone(olderSeed);
      localDraft.facilities.find((f: { id: string }) => f.id === 'ct_waitangongyuan_e').status = '装修';
      const saveRes = await app.inject({
        method: 'PUT',
        url: '/api/admin/lines/tianjin/lineB1/data',
        headers: { cookie: adminCookie },
        payload: { data: localDraft, changeNote: '网页端修改外滩公园存车线状态' },
      });
      expect(saveRes.statusCode).toBe(200);

      sqlite
        .prepare('UPDATE seed_baselines SET seed_hash = ?, seed_data_json = ? WHERE line_id = ?')
        .run('outdated-hash', olderSeedJson, b1Row.id);

      updateSeedReferences();

      const afterMerge = await app.inject({ method: 'GET', url: '/api/lines/tianjin/lineB1' });
      expect(afterMerge.statusCode).toBe(200);
      const mergedData = afterMerge.json().data;
      expect(mergedData.directions.down).toBe('xinchengsi');
      expect(mergedData.stations.some((s: { id: string }) => s.id === 'xinchengsi')).toBe(true);
      expect(mergedData.depots.some((d: { id: string }) => d.id === 'd_yantian')).toBe(true);
      expect(mergedData.facilities.find((f: { id: string }) => f.id === 'ct_waitangongyuan_e')?.status).toBe('装修');

      const revsAfterMerge = await app.inject({
        method: 'GET',
        url: '/api/admin/lines/tianjin/lineB1/revisions',
        headers: { cookie: adminCookie },
      });
      expect(revsAfterMerge.json()[0].changeNote).toContain('合并同步内置配线更新');

      // Idempotent on repeat
      const revCountBefore = revsAfterMerge.json().length;
      updateSeedReferences();
      const revsRepeat = await app.inject({
        method: 'GET',
        url: '/api/admin/lines/tianjin/lineB1/revisions',
        headers: { cookie: adminCookie },
      });
      expect(revsRepeat.json()).toHaveLength(revCountBefore);

      // 2. Legacy DB without seed_baselines row: reconstruct base from rev 1
      sqlite.prepare('DELETE FROM seed_baselines WHERE line_id = ?').run(b1Row.id);
      sqlite.prepare('DELETE FROM line_revisions WHERE line_id = ?').run(b1Row.id);
      sqlite.prepare(
        "INSERT INTO line_revisions (line_id, version, data_json, change_note, operator_id, created_at) VALUES (?, 1, ?, '初始迁移导入（基于原有线路数据）', NULL, '2026-12-14T00:00:00.000Z')",
      ).run(b1Row.id, olderSeedJson);
      const localJson = JSON.stringify(localDraft);
      sqlite.prepare(
        "INSERT INTO line_revisions (line_id, version, data_json, change_note, operator_id, created_at) VALUES (?, 2, ?, '更新配线与施工状态', 1, '2026-12-15T03:05:00.875Z')",
      ).run(b1Row.id, localJson);
      sqlite.prepare('UPDATE lines SET current_data_json = ? WHERE id = ?').run(localJson, b1Row.id);

      updateSeedReferences();

      const afterLegacy = await app.inject({ method: 'GET', url: '/api/lines/tianjin/lineB1' });
      expect(afterLegacy.json().data.stations.some((s: { id: string }) => s.id === 'xinchengsi')).toBe(true);
      expect(
        afterLegacy.json().data.facilities.find((f: { id: string }) => f.id === 'ct_waitangongyuan_e')?.status,
      ).toBe('装修');
      const rebuiltBaseline = sqlite.prepare('SELECT seed_hash FROM seed_baselines WHERE line_id = ?').get(b1Row.id) as
        | { seed_hash: string }
        | undefined;
      expect(rebuiltBaseline?.seed_hash).toBeTruthy();
    } finally {
      sqlite
        .prepare('UPDATE lines SET current_data_json = ?, status_summary_json = ?, updated_at = ? WHERE id = ?')
        .run(b1Row.current_data_json, b1Row.status_summary_json, b1Row.updated_at, b1Row.id);
      sqlite.prepare('DELETE FROM line_revisions WHERE line_id = ?').run(b1Row.id);
      const insRev = sqlite.prepare(
        'INSERT INTO line_revisions (line_id, version, data_json, change_note, operator_id, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      );
      for (const r of origRevs) {
        insRev.run(b1Row.id, r.version, r.data_json, r.change_note, r.operator_id, r.created_at);
      }
      sqlite.prepare('DELETE FROM seed_baselines WHERE line_id = ?').run(b1Row.id);
      if (origBaseline) {
        sqlite
          .prepare('INSERT INTO seed_baselines (line_id, seed_hash, seed_data_json, updated_at) VALUES (?, ?, ?, ?)')
          .run(b1Row.id, origBaseline.seed_hash, origBaseline.seed_data_json, origBaseline.updated_at);
      }
    }
  });

  it('blocks RBAC privilege escalation, unsafe uploads/URLs, malformed cookies, and draft leaks, and resets expired lockouts cleanly', async () => {
    // 1. Magic-byte upload check rejects fake PNG payload
    const fakePng = `data:image/png;base64,${Buffer.from('<script>alert(1)</script>').toString('base64')}`;
    const badUpload = await app.inject({
      method: 'POST',
      url: '/api/uploads/image',
      payload: { filename: 'evil.png', dataUrl: fakePng },
    });
    expect(badUpload.statusCode).toBe(400);

    // 2. Malformed Cookie header does not throw HTTP 500
    const badCookieRes = await app.inject({
      method: 'GET',
      url: '/api/admin/me',
      headers: { cookie: 'bad=%E0%A4%A; subway_session=abc' },
    });
    expect(badCookieRes.statusCode).toBe(200);
    expect(badCookieRes.json().authenticated).toBe(false);

    // 3. Submission rejects javascript: URL, prototype-key status, and draft lines
    const draftRes = await app.inject({
      method: 'POST',
      url: '/api/admin/lines',
      headers: { cookie: adminCookie },
      payload: {
        cityCode: 'tianjin',
        code: 'line-sec-draft',
        name: '保密草稿线',
        lineColor: '#333333',
        topology: 'linear',
        published: false,
      },
    });
    expect(draftRes.statusCode).toBe(201);

    try {
      const capA = await issueTestCaptcha('/api/submissions/captcha');
      const protoSub = await app.inject({
        method: 'POST',
        url: '/api/submissions',
        payload: {
          cityCode: 'tianjin',
          lineCode: 'lineZ4',
          targetType: 'station',
          targetId: 'kejidaxue',
          targetLabel: '科技大学',
          proposedStatus: 'toString',
          description: '原型键测试',
          ...capA,
        },
      });
      expect(protoSub.statusCode).toBe(400);

      const capB = await issueTestCaptcha('/api/submissions/captcha');
      const xssSub = await app.inject({
        method: 'POST',
        url: '/api/submissions',
        payload: {
          cityCode: 'tianjin',
          lineCode: 'lineZ4',
          targetType: 'station',
          targetId: 'kejidaxue',
          targetLabel: '科技大学',
          proposedStatus: '试运行',
          sourceUrl: 'javascript:alert(1)',
          description: 'XSS链接测试',
          ...capB,
        },
      });
      expect(xssSub.statusCode).toBe(400);

      const capC = await issueTestCaptcha('/api/submissions/captcha');
      const draftSub = await app.inject({
        method: 'POST',
        url: '/api/submissions',
        payload: {
          cityCode: 'tianjin',
          lineCode: 'line-sec-draft',
          targetType: 'station',
          targetId: 'station_1',
          targetLabel: '起点站',
          proposedStatus: '运营中',
          description: '尝试向未发布线路提交',
          ...capC,
        },
      });
      expect(draftSub.statusCode).toBe(404);

      // 4. Scoped admin with admins:manage & roles:manage cannot escalate to super_admin or grant missing permissions
      const secRoleRes = await app.inject({
        method: 'POST',
        url: '/api/admin/roles',
        headers: { cookie: adminCookie },
        payload: {
          code: 'scoped_mgr',
          name: '受限管理员',
          description: '仅可管理线路与下级账号',
          permissions: ['cities:read', 'lines:write', 'admins:manage', 'roles:manage'],
        },
      });
      expect(secRoleRes.statusCode).toBe(201);

      const mgrUserRes = await app.inject({
        method: 'POST',
        url: '/api/admin/users',
        headers: { cookie: adminCookie },
        payload: {
          username: 'scoped_mgr_user',
          password: 'MgrUser#2026',
          role: 'scoped_mgr',
          scopeType: 'lines',
          allowedLines: ['tianjin/lineZ4'],
          mustChangePassword: false,
        },
      });
      expect(mgrUserRes.statusCode).toBe(201);
      const mgrUserId = mgrUserRes.json().id;

      try {
        const mgrCap = await issueTestCaptcha();
        const mgrLogin = await app.inject({
          method: 'POST',
          url: '/api/admin/login',
          payload: { username: 'scoped_mgr_user', password: 'MgrUser#2026', ...mgrCap },
        });
        const mgrCookie = extractCookie(mgrLogin);

        // Cannot upgrade self or create super_admin
        const selfUpgrade = await app.inject({
          method: 'PUT',
          url: `/api/admin/users/${mgrUserId}`,
          headers: { cookie: mgrCookie },
          payload: { role: 'super_admin' },
        });
        expect(selfUpgrade.statusCode).toBe(403);

        // Cannot edit own role to add tracks:edit / cities:delete
        const roleSelfEsc = await app.inject({
          method: 'PUT',
          url: '/api/admin/roles/scoped_mgr',
          headers: { cookie: mgrCookie },
          payload: { permissions: ['cities:read', 'roles:manage', 'cities:delete'] },
        });
        expect(roleSelfEsc.statusCode).toBe(403);

        // Line-scoped user cannot create arbitrary new lines in that city
        const lineCreateDenied = await app.inject({
          method: 'POST',
          url: '/api/admin/lines',
          headers: { cookie: mgrCookie },
          payload: { cityCode: 'tianjin', code: 'line-unauthorized', name: '越权线路', lineColor: '#123456', topology: 'linear' },
        });
        expect(lineCreateDenied.statusCode).toBe(403);

        // Role without cities:read gets 403 on /api/admin/cities & /api/admin/lines
        const noReadRole = await app.inject({
          method: 'POST',
          url: '/api/admin/roles',
          headers: { cookie: adminCookie },
          payload: { code: 'sub_only_mgr', name: '无目录读取', permissions: ['submissions:read'] },
        });
        expect(noReadRole.statusCode).toBe(201);
        const noReadUser = await app.inject({
          method: 'POST',
          url: '/api/admin/users',
          headers: { cookie: adminCookie },
          payload: { username: 'no_read_u', password: 'NoRead#2026', role: 'sub_only_mgr', scopeType: 'all', mustChangePassword: false },
        });
        const noReadCap = await issueTestCaptcha();
        const noReadLogin = await app.inject({
          method: 'POST',
          url: '/api/admin/login',
          payload: { username: 'no_read_u', password: 'NoRead#2026', ...noReadCap },
        });
        const noReadCookie = extractCookie(noReadLogin);
        expect((await app.inject({ method: 'GET', url: '/api/admin/cities', headers: { cookie: noReadCookie } })).statusCode).toBe(403);
        expect((await app.inject({ method: 'GET', url: '/api/admin/lines', headers: { cookie: noReadCookie } })).statusCode).toBe(403);

        // 5. Expired lockout resets failedLoginCount so 1 wrong attempt doesn't immediately re-lock
        sqlite.prepare(
          "UPDATE admins SET failed_login_count = 5, locked_until = '2020-01-01T00:00:00.000Z' WHERE username = 'no_read_u'",
        ).run();
        const failOnceCap = await issueTestCaptcha();
        const failOnce = await app.inject({
          method: 'POST',
          url: '/api/admin/login',
          payload: { username: 'no_read_u', password: 'WrongPass#1', ...failOnceCap },
        });
        expect(failOnce.statusCode).toBe(401);
        const okAfterFailCap = await issueTestCaptcha();
        const okAfterFail = await app.inject({
          method: 'POST',
          url: '/api/admin/login',
          payload: { username: 'no_read_u', password: 'NoRead#2026', ...okAfterFailCap },
        });
        expect(okAfterFail.statusCode).toBe(200);

        await app.inject({ method: 'DELETE', url: `/api/admin/users/${noReadUser.json().id}`, headers: { cookie: adminCookie } });
        await app.inject({ method: 'DELETE', url: '/api/admin/roles/sub_only_mgr', headers: { cookie: adminCookie } });
      } finally {
        await app.inject({ method: 'DELETE', url: `/api/admin/users/${mgrUserId}`, headers: { cookie: adminCookie } });
        await app.inject({ method: 'DELETE', url: '/api/admin/roles/scoped_mgr', headers: { cookie: adminCookie } });
      }
    } finally {
      await app.inject({ method: 'DELETE', url: '/api/admin/lines/tianjin/line-sec-draft', headers: { cookie: adminCookie } });
    }
  });
});
