import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { FastifyInstance } from 'fastify';
import { and, desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { LineDataSchema, SubmissionCreateSchema, type LineData } from '@subway/shared';
import { db } from '../db/index.js';
import { cities, lines, progressSubmissions } from '../db/schema.js';
import { issueCaptcha, verifyCaptcha } from '../utils/captcha.js';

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

const ipRateBucket = new Map<string, { count: number; resetAt: number }>();
const uploadRateBucket = new Map<string, { count: number; resetAt: number }>();
const captchaRateBucket = new Map<string, { count: number; resetAt: number }>();

function checkBucketRateLimit(
  bucket: Map<string, { count: number; resetAt: number }>,
  ip: string,
  limit: number,
): boolean {
  const now = Date.now();
  const entry = bucket.get(ip);
  if (!entry || now > entry.resetAt) {
    bucket.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= limit) return false;
  entry.count++;
  return true;
}

function checkSubmissionRateLimit(ip: string): boolean {
  return checkBucketRateLimit(ipRateBucket, ip, 20);
}

function checkUploadRateLimit(ip: string): boolean {
  return checkBucketRateLimit(uploadRateBucket, ip, 30);
}

function checkCaptchaRateLimit(ip: string): boolean {
  return checkBucketRateLimit(captchaRateBucket, ip, 60);
}

function findCurrentTargetStatus(
  data: LineData,
  targetType: 'station' | 'segment' | 'facility' | 'depot',
  targetId: string,
): string {
  if (targetType === 'station') {
    return data.stations.find((s) => s.id === targetId)?.status ?? '未知';
  }
  if (targetType === 'segment') {
    return data.segments.find((s) => s.id === targetId)?.status ?? '未知';
  }
  if (targetType === 'facility') {
    const fac = data.facilities.find((f) => f.id === targetId);
    if (!fac) return '未知';
    if (fac.status) return fac.status;
    return data.stations.find((s) => s.id === fac.stationId)?.status ?? '未知';
  }
  return data.depots.find((d) => d.id === targetId)?.status ?? '未知';
}

export async function registerSubmissionRoutes(
  app: FastifyInstance,
  uploadsDir: string,
) {
  app.post('/api/uploads/image', async (request, reply) => {
    if (!checkUploadRateLimit(request.ip || 'unknown')) {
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
    if (buffer.byteLength > 5 * 1024 * 1024) {
      return reply.code(400).send({ error: '图片大小不能超过 5MB' });
    }

    const ext = MIME_TO_EXT[mime] ?? 'png';
    const fileName = `${crypto.randomUUID()}.${ext}`;
    fs.mkdirSync(uploadsDir, { recursive: true });
    fs.writeFileSync(path.join(uploadsDir, fileName), buffer);

    return reply.code(201).send({ url: `/uploads/${fileName}` });
  });

  app.get('/api/submissions/captcha', async (request, reply) => {
    if (!checkCaptchaRateLimit(request.ip || 'unknown')) {
      return reply.code(429).send({ error: '获取验证码过于频繁，请稍后再试' });
    }
    reply.header('Cache-Control', 'no-store');
    return issueCaptcha('submission');
  });

  app.post('/api/submissions', async (request, reply) => {
    if (!checkSubmissionRateLimit(request.ip || 'unknown')) {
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
      .where(and(eq(lines.cityCode, payload.cityCode), eq(lines.code, payload.lineCode)))
      .get();

    if (!lineRow) {
      return reply.code(404).send({ error: '未找到对应城市或线路' });
    }

    const lineData = LineDataSchema.parse(JSON.parse(lineRow.currentDataJson));
    const beforeStatus = findCurrentTargetStatus(lineData, payload.targetType, payload.targetId);
    const now = new Date().toISOString();

    const inserted = db
      .insert(progressSubmissions)
      .values({
        lineId: lineRow.id,
        targetType: payload.targetType,
        targetId: payload.targetId,
        targetLabel: payload.targetLabel,
        beforeStatus,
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
      .orderBy(desc(progressSubmissions.id))
      .limit(30)
      .all();

    return rows;
  });
}
