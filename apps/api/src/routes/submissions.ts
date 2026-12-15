import crypto from 'node:crypto';
import fsPromises from 'node:fs/promises';
import path from 'node:path';
import type { FastifyInstance } from 'fastify';
import { and, desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { LineDataSchema, SubmissionCreateSchema, type LineData } from '@subway/shared';
import { db } from '../db/index.js';
import { cities, lines, progressSubmissions } from '../db/schema.js';
import { issueCaptcha, verifyCaptcha } from '../utils/captcha.js';
import { BoundedRateLimiter } from '../utils/rate-limit.js';

const UploadImageSchema = z.object({
  filename: z.string().min(1).max(200),
  dataUrl: z.string().min(20),
});

const SubmissionRequestSchema = SubmissionCreateSchema.extend({
  captchaId: z.string().optional(),
  captchaCode: z.string().optional(),
});

const MIME_TO_EXT: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/webp': 'webp',
};

const submissionRateLimiter = new BoundedRateLimiter(20);
const uploadRateLimiter = new BoundedRateLimiter(30);
const captchaRateLimiter = new BoundedRateLimiter(60);

function matchesMagicBytes(mime: string, buf: Buffer): boolean {
  if (mime === 'image/png') {
    return (
      buf.byteLength >= 8 &&
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a
    );
  }
  if (mime === 'image/jpeg' || mime === 'image/jpg') {
    return buf.byteLength >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mime === 'image/webp') {
    return (
      buf.byteLength >= 12 &&
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

function findCurrentTargetStatus(
  data: LineData,
  targetType: 'station' | 'segment' | 'facility' | 'depot',
  targetId: string,
): { found: boolean; status: string } {
  if (targetType === 'station') {
    const st = data.stations.find((s) => s.id === targetId);
    return st ? { found: true, status: st.status } : { found: false, status: '未知' };
  }
  if (targetType === 'segment') {
    const seg = data.segments.find((s) => s.id === targetId);
    return seg ? { found: true, status: seg.status } : { found: false, status: '未知' };
  }
  if (targetType === 'facility') {
    const fac = data.facilities.find((f) => f.id === targetId);
    if (!fac) return { found: false, status: '未知' };
    if (fac.status) return { found: true, status: fac.status };
    const st = data.stations.find((s) => s.id === fac.stationId);
    return { found: true, status: st?.status ?? '未知' };
  }
  const dep = data.depots.find((d) => d.id === targetId);
  return dep ? { found: true, status: dep.status } : { found: false, status: '未知' };
}

export async function registerSubmissionRoutes(
  app: FastifyInstance,
  uploadsDir: string,
) {
  app.post('/api/uploads/image', async (request, reply) => {
    if (!uploadRateLimiter.check(request.ip || 'unknown')) {
      return reply.code(429).send({ error: '图片上传过于频繁，请稍后再试' });
    }
    const parsed = UploadImageSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: '无效的图片上传请求', details: parsed.error.flatten() });
    }

    const match = /^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(
      parsed.data.dataUrl.trim(),
    );
    if (!match) {
      return reply.code(400).send({ error: '仅支持 PNG / JPEG / WebP 格式图片' });
    }

    const mime = match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.byteLength === 0 || buffer.byteLength > 5 * 1024 * 1024) {
      return reply.code(400).send({ error: '图片大小须在 1B 到 5MB 之间' });
    }
    if (!matchesMagicBytes(mime, buffer)) {
      return reply.code(400).send({ error: '图片文件内容与声明格式不匹配' });
    }

    const ext = MIME_TO_EXT[mime] ?? 'png';
    const fileName = `${crypto.randomUUID()}.${ext}`;
    await fsPromises.mkdir(uploadsDir, { recursive: true });
    await fsPromises.writeFile(path.join(uploadsDir, fileName), buffer);

    return reply.code(201).send({ url: `/uploads/${fileName}` });
  });

  app.get('/api/submissions/captcha', async (request, reply) => {
    if (!captchaRateLimiter.check(request.ip || 'unknown')) {
      return reply.code(429).send({ error: '获取验证码过于频繁，请稍后再试' });
    }
    reply.header('Cache-Control', 'no-store');
    return issueCaptcha('submission');
  });

  app.post('/api/submissions', async (request, reply) => {
    if (!submissionRateLimiter.check(request.ip || 'unknown')) {
      return reply.code(429).send({ error: '提交过于频繁，请稍后再试' });
    }

    const parsed = SubmissionRequestSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: '提交内容格式有误', details: parsed.error.flatten() });
    }

    const captchaId = parsed.data.captchaId?.trim() ?? '';
    const captchaCode = parsed.data.captchaCode?.trim() ?? '';
    if (!captchaId || !captchaCode) {
      return reply.code(400).send({ error: '请输入验证码', code: 'CAPTCHA_REQUIRED' });
    }

    const captchaResult = verifyCaptcha(captchaId, captchaCode, 'submission');
    if (!captchaResult.ok) {
      if (captchaResult.reason === 'expired') {
        return reply.code(400).send({
          error: '验证码已过期，请刷新后重试',
          code: 'CAPTCHA_EXPIRED',
        });
      }
      return reply.code(400).send({
        error: '验证码错误，请重新输入',
        code: 'CAPTCHA_INVALID',
      });
    }

    const payload = parsed.data;
    const lineRow = db
      .select()
      .from(lines)
      .where(
        and(
          eq(lines.cityCode, payload.cityCode),
          eq(lines.code, payload.lineCode),
          eq(lines.published, true),
        ),
      )
      .get();

    if (!lineRow) {
      return reply.code(404).send({ error: '未找到对应城市或线路' });
    }

    const lineData = LineDataSchema.parse(JSON.parse(lineRow.currentDataJson));
    const targetInfo = findCurrentTargetStatus(lineData, payload.targetType, payload.targetId);
    if (!targetInfo.found) {
      return reply.code(400).send({ error: '所选车站、区间、配线或车辆段不存在于当前线路中' });
    }
    const now = new Date().toISOString();

    const inserted = db
      .insert(progressSubmissions)
      .values({
        lineId: lineRow.id,
        targetType: payload.targetType,
        targetId: payload.targetId,
        targetLabel: payload.targetLabel,
        beforeStatus: targetInfo.status,
        proposedStatus: payload.proposedStatus,
        proposedProgress: payload.proposedProgress ?? null,
        eventDate: payload.eventDate || now.slice(0, 10),
        description: payload.description,
        sourceUrl: payload.sourceUrl || null,
        evidenceImageUrl: payload.evidenceImageUrl || null,
        submitterNickname: payload.submitterNickname || '热心网友',
        contact: payload.contact || null,
        reviewStatus: 'pending',
        createdAt: now,
      })
      .returning()
      .get();

    return reply.code(201).send({
      id: inserted.id,
      reviewStatus: inserted.reviewStatus,
      beforeStatus: inserted.beforeStatus,
      createdAt: inserted.createdAt,
    });
  });

  app.get('/api/submissions/public', async () => {
    const rows = db
      .select({
        id: progressSubmissions.id,
        lineId: progressSubmissions.lineId,
        targetType: progressSubmissions.targetType,
        targetId: progressSubmissions.targetId,
        targetLabel: progressSubmissions.targetLabel,
        beforeStatus: progressSubmissions.beforeStatus,
        proposedStatus: progressSubmissions.proposedStatus,
        proposedProgress: progressSubmissions.proposedProgress,
        eventDate: progressSubmissions.eventDate,
        description: progressSubmissions.description,
        sourceUrl: progressSubmissions.sourceUrl,
        evidenceImageUrl: progressSubmissions.evidenceImageUrl,
        submitterNickname: progressSubmissions.submitterNickname,
        reviewStatus: progressSubmissions.reviewStatus,
        reviewNote: progressSubmissions.reviewNote,
        reviewedAt: progressSubmissions.reviewedAt,
        createdAt: progressSubmissions.createdAt,
        cityCode: lines.cityCode,
        lineCode: lines.code,
        lineName: lines.name,
        cityName: cities.name,
      })
      .from(progressSubmissions)
      .innerJoin(lines, eq(progressSubmissions.lineId, lines.id))
      .innerJoin(cities, eq(lines.cityCode, cities.code))
      .where(eq(lines.published, true))
      .orderBy(desc(progressSubmissions.id))
      .limit(30)
      .all();

    return rows;
  });
}
