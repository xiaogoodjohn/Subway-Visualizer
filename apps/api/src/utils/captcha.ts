import crypto from 'node:crypto';

const CAPTCHA_CHARS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const CAPTCHA_LENGTH = 4;
const CAPTCHA_TTL_MS = 5 * 60 * 1000;
const MAX_ACTIVE_CAPTCHAS = 2000;

const CHAR_COLORS = ['#0e1726', '#005a9e', '#1e3a8a', '#0f766e', '#334155'];
const NOISE_COLORS = ['#64748b', '#0078d4', '#475569', '#0e7490'];

export type CaptchaPurpose = 'login' | 'submission';

interface CaptchaEntry {
  answer: string;
  purpose: CaptchaPurpose;
  expiresAt: number;
}

const captchaStore = new Map<string, CaptchaEntry>();

function pruneExpiredCaptchas(now: number): void {
  for (const [id, entry] of captchaStore) {
    if (entry.expiresAt <= now) {
      captchaStore.delete(id);
    }
  }
  while (captchaStore.size >= MAX_ACTIVE_CAPTCHAS) {
    const oldestKey = captchaStore.keys().next().value;
    if (!oldestKey) break;
    captchaStore.delete(oldestKey);
  }
}

export function generateCaptchaSvg(code: string): string {
  const width = 132;
  const height = 44;

  const lines: string[] = [];
  for (let i = 0; i < 4; i++) {
    const x1 = crypto.randomInt(2, 26);
    const y1 = crypto.randomInt(6, height - 6);
    const cx = crypto.randomInt(36, width - 36);
    const cy = crypto.randomInt(4, height - 4);
    const x2 = crypto.randomInt(width - 28, width - 2);
    const y2 = crypto.randomInt(6, height - 6);
    const color = NOISE_COLORS[crypto.randomInt(0, NOISE_COLORS.length)];
    const strokeWidth = (1 + crypto.randomInt(0, 2) * 0.4).toFixed(1);
    lines.push(
      `<path d="M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-opacity="0.32" stroke-linecap="round"/>`,
    );
  }

  const dots: string[] = [];
  for (let i = 0; i < 20; i++) {
    const cx = crypto.randomInt(4, width - 4);
    const cy = crypto.randomInt(4, height - 4);
    const r = (0.9 + crypto.randomInt(0, 3) * 0.35).toFixed(2);
    const color = NOISE_COLORS[crypto.randomInt(0, NOISE_COLORS.length)];
    dots.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}" opacity="0.26"/>`);
  }

  const chars: string[] = [];
  const step = 27;
  const startX = 24;
  for (let i = 0; i < code.length; i++) {
    const ch = code[i];
    const x = startX + i * step + crypto.randomInt(-2, 3);
    const y = 30 + crypto.randomInt(-3, 4);
    const rotate = crypto.randomInt(-18, 19);
    const fontSize = crypto.randomInt(24, 27);
    const color = CHAR_COLORS[crypto.randomInt(0, CHAR_COLORS.length)];
    chars.push(
      `<text x="${x}" y="${y}" font-family="'Segoe UI', 'Consolas', 'Courier New', monospace" font-size="${fontSize}" font-weight="700" fill="${color}" text-anchor="middle" transform="rotate(${rotate} ${x} ${y})">${ch}</text>`,
    );
  }

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="图形验证码">`,
    `<rect width="${width}" height="${height}" rx="8" fill="#f3f6fa"/>`,
    ...lines,
    ...dots,
    ...chars,
    `</svg>`,
  ].join('');
}

export function issueCaptcha(purpose: CaptchaPurpose = 'login'): {
  captchaId: string;
  imageDataUrl: string;
  expiresInSeconds: number;
} {
  const now = Date.now();
  pruneExpiredCaptchas(now);

  let code = '';
  for (let i = 0; i < CAPTCHA_LENGTH; i++) {
    code += CAPTCHA_CHARS[crypto.randomInt(0, CAPTCHA_CHARS.length)];
  }

  const captchaId = crypto.randomBytes(16).toString('hex');
  captchaStore.set(captchaId, {
    answer: code,
    purpose,
    expiresAt: now + CAPTCHA_TTL_MS,
  });

  const svg = generateCaptchaSvg(code);
  const imageDataUrl = `data:image/svg+xml;base64,${Buffer.from(svg, 'utf8').toString('base64')}`;

  return {
    captchaId,
    imageDataUrl,
    expiresInSeconds: Math.floor(CAPTCHA_TTL_MS / 1000),
  };
}

export function verifyCaptcha(
  captchaId: string,
  userInput: string,
  expectedPurpose: CaptchaPurpose = 'login',
): { ok: true } | { ok: false; reason: 'expired' | 'invalid' } {
  const now = Date.now();
  const entry = captchaStore.get(captchaId);
  captchaStore.delete(captchaId);

  if (!entry || entry.expiresAt <= now) {
    return { ok: false, reason: 'expired' };
  }

  if (entry.purpose !== expectedPurpose) {
    return { ok: false, reason: 'invalid' };
  }

  const normalized = userInput.trim().toUpperCase();
  const expectedBuf = Buffer.from(entry.answer, 'utf8');
  const actualBuf = Buffer.from(normalized, 'utf8');
  if (expectedBuf.length !== actualBuf.length) {
    return { ok: false, reason: 'invalid' };
  }

  if (!crypto.timingSafeEqual(expectedBuf, actualBuf)) {
    return { ok: false, reason: 'invalid' };
  }

  return { ok: true };
}

export function issueLoginCaptcha() {
  return issueCaptcha('login');
}

export function verifyLoginCaptcha(captchaId: string, userInput: string) {
  return verifyCaptcha(captchaId, userInput, 'login');
}

export function getCaptchaAnswerForTest(captchaId: string): string | null {
  const entry = captchaStore.get(captchaId);
  if (!entry || entry.expiresAt <= Date.now()) return null;
  return entry.answer;
}
