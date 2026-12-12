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

let app: FastifyInstance;
let adminCookie = '';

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
    expect(overview.json().lineCount).toBe(5);

    const citiesRes = await app.inject({ method: 'GET', url: '/api/cities' });
    expect(citiesRes.statusCode).toBe(200);
    expect(citiesRes.json()).toHaveLength(3);

    const tj1 = await app.inject({ method: 'GET', url: '/api/lines/tianjin/line1' });
    expect(tj1.statusCode).toBe(200);
    expect(tj1.json().data.stations.length).toBe(33);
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

    const setCookie = loginRes.headers['set-cookie'];
    const rawCookie = Array.isArray(setCookie) ? setCookie[0] : setCookie;
    expect(rawCookie).toBeTruthy();
    adminCookie = rawCookie!.split(';')[0];

    const meRes = await app.inject({
      method: 'GET',
      url: '/api/admin/me',
      headers: { cookie: adminCookie },
    });
    expect(meRes.statusCode).toBe(200);
    expect(meRes.json().authenticated).toBe(true);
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
    expect(subRes.json().beforeStatus).toBe('装修');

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
});
