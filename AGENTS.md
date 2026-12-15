# Workspace instructions

## Start here

- Read [ARCHITECTURE.md](ARCHITECTURE.md) for the data model, layout compiler, and database update rules. Read [TIANJIN-TRACK-AUDIT.md](TIANJIN-TRACK-AUDIT.md) before changing Tianjin track layouts; it lists verified topology and what is still unresolved.
- The shared layout compiler lives in `packages/shared/src/layout-engine/`. Tianjin lines 2-11 and Jin-Jing are in `apps/api/src/db/lines/tianjin/`; Tianjin Line 1 and Z4 are in `apps/api/src/db/seed-data.ts`.

## Track and progress data

- Verify track changes against both PDFs in `.cankao/`. Separate operating direction, drawing position, and geographic orientation. `directions.up` and `.down` are destination station IDs; `.upRail` is the drawing slot. Facility `west`/`east` and `ySide` are drawing coordinates, not compass directions or service directions.
- Preserve Xinhualu (新华路) as a visible historical station on Tianjin Line 1. Distinguish physical turnouts, non-connecting crossings, and passenger transfers. Flag unresolved topology in the audit rather than guessing.
- Keep built-in progress records concise: one dated event per entry, with its specific Baidu Baike or Wikipedia article in `sourceUrl`. Do not turn forecast dates or weighted status estimates into verified progress records.

## Verification

- Build `@subway/shared` before testing changes to its schema or compiler: `npm run build -w @subway/shared`, then `npm test`. Use `npm run build` for full type and production build checks.
- Use Chrome DevTools for browser debugging and visual verification. Prefer the Chrome DevTools MCP when available or the local `chrome-devtools` CLI. The development UI is at `http://localhost:3000`, with API on port `3001`.
- Do not run `npm run seed` against a database with edits you need to preserve: explicit seeding overwrites matching line diagrams. Startup sync performs 3-way merge via `seed_baselines` (preserving webpage edits), and `npm run db:diff` inspects local DB manual edits read-only before or after code changes. See [ARCHITECTURE.md](ARCHITECTURE.md#3-内置数据同步与数据库安全).
