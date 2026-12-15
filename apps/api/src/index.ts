import { buildApp } from './app.js';
import { sqlite } from './db/index.js';

const app = await buildApp({ logger: true });

const port = Number(process.env.PORT || 3001);
const host = process.env.HOST || '0.0.0.0';

await app.listen({ port, host });
console.log(`@subway/api listening on http://localhost:${port}`);

let shuttingDown = false;
async function shutdown(signal: string) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`[api] Received ${signal}, closing HTTP server & SQLite...`);
  try {
    await app.close();
  } finally {
    try {
      sqlite.close();
    } catch {
      // ignore close errors during shutdown
    }
    process.exit(0);
  }
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
