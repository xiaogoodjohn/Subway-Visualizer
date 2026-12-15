import crypto from 'node:crypto';

const CAPTCHA_CHARS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const CAPTCHA_LENGTH = 4;
const CAPTCHA_TTL_MS = 5 * 60 * 1000;
const MAX_ACTIVE_CAPTCHAS_PER_PURPOSE = 1000;

const CHAR_COLORS = ['#0e1726', '#005a9e', '#1e3a8a', '#0f766e', '#334155'];
const NOISE_COLORS = ['#64748b', '#0078d4', '#475569', '#0e7490'];

export type CaptchaPurpose = 'login' | 'submission';

interface CaptchaEntry {
  answer: string;
  purpose: CaptchaPurpose;
  expiresAt: number;
}

const captchaStores: Record<CaptchaPurpose, Map<string, CaptchaEntry>> = {
  login: new Map<string, CaptchaEntry>(),
  submission: new Map<string, CaptchaEntry>(),
};

// Vector strokes on a normalized [0, 14] x [0, 22] cell (no plaintext <text> tags)
const GLYPH_STROKES: Record<string, Array<Array<[number, number]>>> = {
  '2': [[[1, 4], [4, 1], [10, 1], [13, 4], [13, 8], [1, 21], [13, 21]]],
  '3': [[[1, 3], [4, 1], [10, 1], [13, 4], [12, 9], [6, 11]], [[6, 11], [12, 13], [13, 18], [10, 21], [4, 21], [1, 18]]],
  '4': [[[10, 21], [10, 1], [1, 15], [14, 15]]],
  '5': [[[13, 1], [2, 1], [2, 10], [10, 10], [13, 13], [13, 18], [10, 21], [3, 21], [1, 18]]],
  '6': [[[12, 3], [9, 1], [4, 1], [1, 5], [1, 18], [4, 21], [10, 21], [13, 18], [13, 13], [10, 11], [1, 11]]],
  '7': [[[1, 1], [13, 1], [5, 21]]],
  '8': [[[7, 11], [2, 9], [2, 3], [7, 1], [12, 3], [12, 9], [7, 11], [1, 14], [1, 19], [7, 21], [13, 19], [13, 14], [7, 11]]],
  '9': [[[13, 11], [4, 11], [1, 8], [1, 4], [4, 1], [10, 1], [13, 4], [13, 18], [10, 21], [3, 21]]],
  A: [[[1, 21], [7, 1], [13, 21]], [[3, 14], [11, 14]]],
  B: [[[2, 21], [2, 1], [10, 1], [12, 4], [12, 8], [9, 11], [2, 11]], [[9, 11], [13, 13], [13, 18], [10, 21], [2, 21]]],
  C: [[[13, 4], [10, 1], [4, 1], [1, 5], [1, 17], [4, 21], [10, 21], [13, 18]]],
  D: [[[2, 1], [2, 21], [9, 21], [13, 16], [13, 6], [9, 1], [2, 1]]],
  E: [[[13, 1], [2, 1], [2, 21], [13, 21]], [[2, 11], [10, 11]]],
  F: [[[13, 1], [2, 1], [2, 21]], [[2, 11], [10, 11]]],
  G: [[[13, 4], [10, 1], [4, 1], [1, 5], [1, 17], [4, 21], [11, 21], [13, 17], [13, 12], [8, 12]]],
  H: [[[2, 1], [2, 21]], [[12, 1], [12, 21]], [[2, 11], [12, 11]]],
  J: [[[12, 1], [12, 17], [9, 21], [4, 21], [1, 18]]],
  K: [[[2, 1], [2, 21]], [[13, 1], [2, 12], [13, 21]]],
  M: [[[1, 21], [1, 1], [7, 12], [13, 1], [13, 21]]],
  N: [[[2, 21], [2, 1], [12, 21], [12, 1]]],
  P: [[[2, 21], [2, 1], [10, 1], [13, 4], [13, 9], [10, 12], [2, 12]]],
  Q: [[[7, 1], [2, 5], [2, 17], [7, 21], [12, 17], [12, 5], [7, 1]], [[8, 15], [14, 22]]],
  R: [[[2, 21], [2, 1], [10, 1], [13, 4], [13, 9], [10, 11], [2, 11]], [[8, 11], [13, 21]]],
  S: [[[12, 3], [9, 1], [4, 1], [1, 4], [2, 9], [12, 13], [13, 18], [10, 21], [4, 21], [1, 18]]],
  T: [[[1, 1], [13, 1]], [[7, 1], [7, 21]]],
  U: [[[2, 1], [2, 17], [5, 21], [9, 21], [12, 17], [12, 1]]],
  V: [[[1, 1], [7, 21], [13, 1]]],
  W: [[[1, 1], [4, 21], [7, 10], [10, 21], [13, 1]]],
  X: [[[1, 1], [13, 21]], [[13, 1], [1, 21]]],
  Y: [[[1, 1], [7, 11], [13, 1]], [[7, 11], [7, 21]]],
  Z: [[[1, 1], [13, 1], [1, 21], [13, 21]]],
};

function pruneExpiredCaptchas(store: Map<string, CaptchaEntry>, now: number): void {
  for (const [id, entry] of store) {
    if (entry.expiresAt <= now) {
      store.delete(id);
    }
  }
  while (store.size >= MAX_ACTIVE_CAPTCHAS_PER_PURPOSE) {
    const oldestKey = store.keys().next().value;
    if (!oldestKey) break;
    store.delete(oldestKey);
  }
}

function renderGlyphPath(ch: string, originX: number, originY: number, color: string): string {
  const strokes = GLYPH_STROKES[ch] ?? GLYPH_STROKES.X;
  const angleRad = (crypto.randomInt(-16, 17) * Math.PI) / 180;
  const cos = Math.cos(angleRad);
  const sin = Math.sin(angleRad);
  const scale = 0.92 + crypto.randomInt(0, 18) / 100;
  const skew = crypto.randomInt(-12, 13) / 100;
  const cx = 7;
  const cy = 11;

  const dParts: string[] = [];
  for (const stroke of strokes) {
    stroke.forEach(([px, py], idx) => {
      const jx = px + crypto.randomInt(-6, 7) / 10;
      const jy = py + crypto.randomInt(-6, 7) / 10;
      const lx = (jx - cx + (jy - cy) * skew) * scale;
      const ly = (jy - cy) * scale;
      const rx = originX + lx * cos - ly * sin;
      const ry = originY + lx * sin + ly * cos;
      dParts.push(`${idx === 0 ? 'M' : 'L'} ${rx.toFixed(1)} ${ry.toFixed(1)}`);
    });
  }

  return `<path d="${dParts.join(' ')}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
}

export function generateCaptchaSvg(code: string): string {
  const width = 132;
  const height = 44;

  const lines: string[] = [];
  for (let i = 0; i < 5; i++) {
    const x1 = crypto.randomInt(2, 26);
    const y1 = crypto.randomInt(4, height - 4);
    const cx = crypto.randomInt(36, width - 36);
    const cy = crypto.randomInt(4, height - 4);
    const x2 = crypto.randomInt(width - 28, width - 2);
    const y2 = crypto.randomInt(4, height - 4);
    const color = NOISE_COLORS[crypto.randomInt(0, NOISE_COLORS.length)];
    const strokeWidth = (1 + crypto.randomInt(0, 3) * 0.35).toFixed(1);
    lines.push(
      `<path d="M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-opacity="0.34" stroke-linecap="round"/>`,
    );
  }

  const dots: string[] = [];
  for (let i = 0; i < 24; i++) {
    const cx = crypto.randomInt(4, width - 4);
    const cy = crypto.randomInt(4, height - 4);
    const r = (0.9 + crypto.randomInt(0, 3) * 0.35).toFixed(2);
    const color = NOISE_COLORS[crypto.randomInt(0, NOISE_COLORS.length)];
    dots.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}" opacity="0.28"/>`);
  }

  const chars: string[] = [];
  const step = 27;
  const startX = 24;
  for (let i = 0; i < code.length; i++) {
    const ch = code[i];
    const x = startX + i * step + crypto.randomInt(-2, 3);
    const y = 22 + crypto.randomInt(-2, 3);
    const color = CHAR_COLORS[crypto.randomInt(0, CHAR_COLORS.length)];
    chars.push(renderGlyphPath(ch, x, y, color));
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
  const store = captchaStores[purpose];
  pruneExpiredCaptchas(store, now);

  let code = '';
  for (let i = 0; i < CAPTCHA_LENGTH; i++) {
    code += CAPTCHA_CHARS[crypto.randomInt(0, CAPTCHA_CHARS.length)];
  }

  const captchaId = crypto.randomBytes(16).toString('hex');
  store.set(captchaId, {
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
  const store = captchaStores[expectedPurpose];
  const entry = store.get(captchaId);
  if (entry) {
    store.delete(captchaId);
  } else {
    const otherPurpose: CaptchaPurpose = expectedPurpose === 'login' ? 'submission' : 'login';
    const otherEntry = captchaStores[otherPurpose].get(captchaId);
    if (otherEntry) {
      captchaStores[otherPurpose].delete(captchaId);
      return { ok: false, reason: 'invalid' };
    }
    return { ok: false, reason: 'expired' };
  }

  if (entry.expiresAt <= now) {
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
  const now = Date.now();
  for (const store of Object.values(captchaStores)) {
    const entry = store.get(captchaId);
    if (entry && entry.expiresAt > now) {
      return entry.answer;
    }
  }
  return null;
}
