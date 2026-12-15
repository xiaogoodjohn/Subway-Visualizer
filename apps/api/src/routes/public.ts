import type { FastifyInstance } from 'fastify';
import { and, asc, desc, eq } from 'drizzle-orm';
import { LineDataSchema, StatusSummarySchema } from '@subway/shared';
import { db } from '../db/index.js';
import { cities, lines, milestones, progressSubmissions } from '../db/schema.js';
import { compareLinesByDisplayOrder } from '../utils/line-order.js';

export async function registerPublicRoutes(app: FastifyInstance) {
  app.get('/api/health', async () => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  });

  app.get('/api/overview', async () => {
    const allCities = db.select().from(cities).orderBy(asc(cities.sortOrder)).all();
    const allLines = db
      .select()
      .from(lines)
      .where(eq(lines.published, true))
      .orderBy(desc(lines.updatedAt))
      .all();

    const cityMap = new Map(allCities.map((c) => [c.code, c]));

    const parsedSummaries = new Map(
      allLines.map((l) => [l.id, StatusSummarySchema.parse(JSON.parse(l.statusSummaryJson))]),
    );

    const totalStations = allLines.reduce(
      (sum, l) => sum + (parsedSummaries.get(l.id)?.totalStations ?? 0),
      0,
    );

    const milestoneCount = db.select().from(milestones).all().length;
    const approvedSubmissionCount = db
      .select()
      .from(progressSubmissions)
      .where(eq(progressSubmissions.reviewStatus, 'approved'))
      .all().length;

    const recentLines = allLines.slice(0, 6).map((l) => ({
      id: l.id,
      cityCode: l.cityCode,
      cityName: cityMap.get(l.cityCode)?.name ?? l.cityCode,
      code: l.code,
      name: l.name,
      lineColor: l.lineColor,
      topology: l.topology,
      updatedAt: l.updatedAt,
      statusSummary: parsedSummaries.get(l.id)!,
    }));

    const cityMatrix = allCities.map((c) => ({
      code: c.code,
      name: c.name,
      logoUrl: c.logoUrl,
      sortOrder: c.sortOrder,
      lines: allLines
        .filter((l) => l.cityCode === c.code)
        .sort(compareLinesByDisplayOrder)
        .map((l) => ({
          id: l.id,
          cityCode: l.cityCode,
          code: l.code,
          name: l.name,
          lineColor: l.lineColor,
          topology: l.topology,
          updatedAt: l.updatedAt,
          statusSummary: parsedSummaries.get(l.id)!,
        })),
    }));

    const allMilestones = db
      .select({
        id: milestones.id,
        lineId: milestones.lineId,
        eventDate: milestones.eventDate,
        title: milestones.title,
        targetType: milestones.targetType,
        targetId: milestones.targetId,
        sourceUrl: milestones.sourceUrl,
        lineCode: lines.code,
        lineName: lines.name,
        cityCode: lines.cityCode,
      })
      .from(milestones)
      .innerJoin(lines, eq(milestones.lineId, lines.id))
      .where(eq(lines.published, true))
      .orderBy(desc(milestones.eventDate), desc(milestones.id))
      .all()
      .map((m) => ({
        ...m,
        cityName: cityMap.get(m.cityCode)?.name ?? m.cityCode,
      }));

    const recentMilestones = allMilestones.slice(0, 6);

    const milestonesByCity: Record<string, typeof recentMilestones> = {};
    const milestoneCountByCity: Record<string, number> = {};
    for (const c of allCities) {
      milestonesByCity[c.code] = [];
      milestoneCountByCity[c.code] = 0;
    }
    for (const m of allMilestones) {
      milestoneCountByCity[m.cityCode] = (milestoneCountByCity[m.cityCode] ?? 0) + 1;
      const bucket = (milestonesByCity[m.cityCode] ??= []);
      if (bucket.length < 6) {
        bucket.push(m);
      }
    }

    return {
      cityCount: allCities.length,
      lineCount: allLines.length,
      totalStations,
      milestoneCount,
      approvedSubmissionCount,
      cities: cityMatrix,
      recentLines,
      recentMilestones,
      milestonesByCity,
      milestoneCountByCity,
    };
  });

  app.get('/api/cities', async () => {
    const allCities = db.select().from(cities).orderBy(asc(cities.sortOrder)).all();
    const allLines = db
      .select()
      .from(lines)
      .where(eq(lines.published, true))
      .orderBy(asc(lines.id))
      .all();

    return allCities.map((c) => ({
      code: c.code,
      name: c.name,
      logoUrl: c.logoUrl,
      sortOrder: c.sortOrder,
      lines: allLines
        .filter((l) => l.cityCode === c.code)
        .sort(compareLinesByDisplayOrder)
        .map((l) => ({
          id: l.id,
          cityCode: l.cityCode,
          code: l.code,
          name: l.name,
          lineColor: l.lineColor,
          topology: l.topology,
          backgroundUrl: l.backgroundUrl,
          published: Boolean(l.published),
          updatedAt: l.updatedAt,
          statusSummary: StatusSummarySchema.parse(JSON.parse(l.statusSummaryJson)),
        })),
    }));
  });

  app.get<{ Params: { city: string; line: string } }>(
    '/api/lines/:city/:line',
    async (request, reply) => {
      const { city: cityCode, line: lineCode } = request.params;
      const city = db.select().from(cities).where(eq(cities.code, cityCode)).get();
      if (!city) {
        return reply.code(404).send({ error: `City not found: ${cityCode}` });
      }

      const lineRow = db
        .select()
        .from(lines)
        .where(
          and(
            eq(lines.cityCode, cityCode),
            eq(lines.code, lineCode),
            eq(lines.published, true),
          ),
        )
        .get();
      if (!lineRow) {
        return reply.code(404).send({ error: `Line not found: ${cityCode}/${lineCode}` });
      }

      const lineMilestones = db
        .select()
        .from(milestones)
        .where(eq(milestones.lineId, lineRow.id))
        .orderBy(desc(milestones.eventDate), desc(milestones.id))
        .all();

      return {
        city: {
          code: city.code,
          name: city.name,
          logoUrl: city.logoUrl,
        },
        line: {
          id: lineRow.id,
          cityCode: lineRow.cityCode,
          code: lineRow.code,
          name: lineRow.name,
          lineColor: lineRow.lineColor,
          topology: lineRow.topology,
          backgroundUrl: lineRow.backgroundUrl,
          published: Boolean(lineRow.published),
          updatedAt: lineRow.updatedAt,
          statusSummary: StatusSummarySchema.parse(JSON.parse(lineRow.statusSummaryJson)),
        },
        data: LineDataSchema.parse(JSON.parse(lineRow.currentDataJson)),
        milestones: lineMilestones,
      };
    },
  );
}
