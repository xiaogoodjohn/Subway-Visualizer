import { buildApp } from './app.js';

const app = await buildApp({ logger: true });

const port = Number(process.env.PORT || 3001);
const host = process.env.HOST || '0.0.0.0';

await app.listen({ port, host });
console.log(`@subway/api listening on http://localhost:${port}`);
