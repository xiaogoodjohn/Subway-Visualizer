import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Fastify, { type FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import fastifyStatic from '@fastify/static';
import { ensureSchema, db } from './db/index.js';
import { cities } from './db/schema.js';
import {
  insertMissingSeedLines,
  runSeed,
  updateLegacyBeijingLineColors,
  updateLegacyTianjinLineColors,
  updateSeedReferences,
} from './db/seed.js';
import { registerPublicRoutes } from './routes/public.js';
import { registerSubmissionRoutes } from './routes/submissions.js';
import { registerAdminRoutes } from './routes/admin.js';
import { getAllowedOrigins } from './utils/auth.js';

export interface BuildAppOptions {
  logger?: boolean;
  serveWeb?: boolean;
}

export async function buildApp(options: BuildAppOptions = {}): Promise<FastifyInstance> {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const uploadsDir = process.env.SUBWAY_UPLOADS_DIR
    ? path.resolve(process.env.SUBWAY_UPLOADS_DIR)
    : path.resolve(__dirname, '../uploads');
  const webDistDir = path.resolve(__dirname, '../../web/dist');

  fs.mkdirSync(uploadsDir, { recursive: true });
  ensureSchema();

  const existingCities = db.select().from(cities).all();
  if (existingCities.length === 0) {
    runSeed();
  } else {
    updateLegacyTianjinLineColors();
    updateLegacyBeijingLineColors();
    insertMissingSeedLines();
    updateSeedReferences();
  }

  if (process.env.NODE_ENV === 'production' && !process.env.SESSION_SECRET) {
    console.warn(
      '[security] WARNING: NODE_ENV=production without SESSION_SECRET set. Please configure a strong SESSION_SECRET.',
    );
  }

  const app = Fastify({
    logger: options.logger ?? false,
    bodyLimit: 8 * 1024 * 1024, // allow base64 image uploads up to ~5MB raw
  });

  const allowedOrigins = getAllowedOrigins();
  await app.register(cors, {
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.has(origin)) {
        cb(null, true);
        return;
      }
      cb(null, false);
    },
    credentials: true,
  });

  await app.register(fastifyStatic, {
    root: uploadsDir,
    prefix: '/uploads/',
    decorateReply: false,
  });

  await registerPublicRoutes(app);
  await registerSubmissionRoutes(app, uploadsDir);
  await registerAdminRoutes(app);

  const shouldServeWeb =
    options.serveWeb ??
    (!process.argv.includes('--dev-api') && fs.existsSync(path.join(webDistDir, 'index.html')));

  if (shouldServeWeb && fs.existsSync(path.join(webDistDir, 'index.html'))) {
    await app.register(fastifyStatic, {
      root: webDistDir,
      prefix: '/',
      decorateReply: true,
    });

    app.setNotFoundHandler(async (request, reply) => {
      if (request.url.startsWith('/api/') || request.url.startsWith('/uploads/')) {
        return reply.code(404).send({ error: 'Not Found' });
      }
      return reply.sendFile('index.html');
    });
  }

  return app;
}
