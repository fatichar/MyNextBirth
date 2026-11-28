import type { EarthType, EventType, JourneyStatus, Prisma } from "@prisma/client";
import { prisma } from "./db";
import { logger } from "./logger";

export async function recordEvent(input: {
  journeyId: string;
  type: EventType;
  clientEventId?: string | null;
  lifeStageId?: string | null;
  payload?: Prisma.InputJsonValue | null;
}): Promise<{ created: boolean }> {
  if (input.clientEventId) {
    try {
      await prisma.interactionEvent.create({
        data: {
          journeyId: input.journeyId,
          type: input.type,
          clientEventId: input.clientEventId,
          lifeStageId: input.lifeStageId ?? null,
          payload: input.payload ?? undefined,
        },
      });
      return { created: true };
    } catch (err: unknown) {
      // Unique constraint on (journeyId, clientEventId) → duplicate
      if (
        typeof err === "object" &&
        err !== null &&
        "code" in err &&
        (err as { code: string }).code === "P2002"
      ) {
        return { created: false };
      }
      throw err;
    }
  }

  await prisma.interactionEvent.create({
    data: {
      journeyId: input.journeyId,
      type: input.type,
      lifeStageId: input.lifeStageId ?? null,
      payload: input.payload ?? undefined,
    },
  });
  return { created: true };
}

export async function touchJourney(
  journeyId: string,
  status?: JourneyStatus
): Promise<void> {
  await prisma.journey.update({
    where: { id: journeyId },
    data: {
      lastActiveAt: new Date(),
      ...(status ? { status } : {}),
    },
  });
}

export type AggregateFilters = {
  from?: Date;
  to?: Date;
};

function journeyDateFilter(filters: AggregateFilters) {
  const startedAt: { gte?: Date; lte?: Date } = {};
  if (filters.from) startedAt.gte = filters.from;
  if (filters.to) startedAt.lte = filters.to;
  return Object.keys(startedAt).length ? { startedAt } : {};
}

/**
 * Anonymised aggregate statistics for results page and admin dashboard.
 * Never exposes small segments that could identify individuals.
 */
export async function getAggregateStats(filters: AggregateFilters = {}) {
  const dateWhere = journeyDateFilter(filters);

  const [
    totalStarted,
    totalCompleted,
    initialChoices,
    finalChoices,
    completedJourneys,
    stageOpens,
    avgWatch,
  ] = await Promise.all([
    prisma.journey.count({ where: { ...dateWhere } }),
    prisma.journey.count({
      where: { ...dateWhere, status: "COMPLETED" },
    }),
    prisma.earthChoice.groupBy({
      by: ["earth"],
      where: {
        phase: "initial",
        journey: dateWhere,
      },
      _count: true,
    }),
    prisma.earthChoice.groupBy({
      by: ["earth"],
      where: {
        phase: "final",
        journey: dateWhere,
      },
      _count: true,
    }),
    prisma.journey.findMany({
      where: { ...dateWhere, status: "COMPLETED" },
      select: {
        initialEarth: true,
        finalEarth: true,
        choiceChanged: true,
        assignedLifeId: true,
        assignedLife: {
          select: {
            slug: true,
            title: true,
            species: { select: { name: true, category: true } },
            industryOrUse: true,
            earthType: true,
          },
        },
      },
    }),
    prisma.interactionEvent.groupBy({
      by: ["lifeStageId"],
      where: {
        type: "STAGE_OPENED",
        lifeStageId: { not: null },
        journey: dateWhere,
      },
      _count: true,
    }),
    prisma.videoWatchSummary.aggregate({
      where: { journey: dateWhere },
      _avg: { watchedSeconds: true, maxPercent: true },
      _sum: { watchedSeconds: true },
    }),
  ]);

  const initialMap = Object.fromEntries(
    initialChoices.map((c) => [c.earth, c._count])
  ) as Record<EarthType, number>;
  const finalMap = Object.fromEntries(
    finalChoices.map((c) => [c.earth, c._count])
  ) as Record<EarthType, number>;

  const initialExisting = initialMap.EXISTING ?? 0;
  const initialVegan = initialMap.VEGAN ?? 0;
  const initialTotal = initialExisting + initialVegan || 1;

  const finalExisting = finalMap.EXISTING ?? 0;
  const finalVegan = finalMap.VEGAN ?? 0;
  const finalTotal = finalExisting + finalVegan || 1;

  let retained = 0;
  let existingToVegan = 0;
  let veganToExisting = 0;
  const byLifeCategory: Record<
    string,
    { changed: number; total: number; label: string }
  > = {};

  for (const j of completedJourneys) {
    if (j.choiceChanged === false) retained++;
    if (j.initialEarth === "EXISTING" && j.finalEarth === "VEGAN") {
      existingToVegan++;
    }
    if (j.initialEarth === "VEGAN" && j.finalEarth === "EXISTING") {
      veganToExisting++;
    }

    const cat =
      j.assignedLife?.species.category ??
      j.assignedLife?.industryOrUse ??
      "unknown";
    const label = j.assignedLife?.title ?? cat;
    if (!byLifeCategory[cat]) {
      byLifeCategory[cat] = { changed: 0, total: 0, label };
    }
    byLifeCategory[cat]!.total++;
    if (j.choiceChanged) byLifeCategory[cat]!.changed++;
  }

  // Suppress categories with very few samples for privacy (n < 5)
  const changeByCategory = Object.entries(byLifeCategory)
    .filter(([, v]) => v.total >= 5)
    .map(([key, v]) => ({
      category: key,
      label: v.label,
      total: v.total,
      changed: v.changed,
      changeRate: v.total ? v.changed / v.total : 0,
    }));

  const completed = totalCompleted || 1;

  return {
    totals: {
      journeysStarted: totalStarted,
      journeysCompleted: totalCompleted,
      completionRate: totalStarted ? totalCompleted / totalStarted : 0,
    },
    initialChoice: {
      existing: initialExisting,
      vegan: initialVegan,
      existingPct: initialExisting / initialTotal,
      veganPct: initialVegan / initialTotal,
    },
    finalChoice: {
      existing: finalExisting,
      vegan: finalVegan,
      existingPct: finalExisting / finalTotal,
      veganPct: finalVegan / finalTotal,
    },
    movement: {
      retained,
      retainedPct: totalCompleted ? retained / completed : 0,
      existingToVegan,
      existingToVeganPct: totalCompleted ? existingToVegan / completed : 0,
      veganToExisting,
      veganToExistingPct: totalCompleted ? veganToExisting / completed : 0,
    },
    changeByCategory,
    viewing: {
      avgWatchedSeconds: avgWatch._avg.watchedSeconds ?? 0,
      avgMaxPercent: avgWatch._avg.maxPercent ?? 0,
      totalWatchedSeconds: avgWatch._sum.watchedSeconds ?? 0,
      stageOpenCounts: stageOpens.length,
    },
    disclaimer:
      "This is an educational interactive experience, not a scientific opinion poll. Results may be affected by self-selection, abandonment, and the framing of the experience.",
  };
}

export async function exportEventsCsv(filters: AggregateFilters = {}): Promise<string> {
  const dateWhere = journeyDateFilter(filters);
  const events = await prisma.interactionEvent.findMany({
    where: { journey: dateWhere },
    orderBy: { createdAt: "asc" },
    take: 50_000,
    select: {
      type: true,
      createdAt: true,
      journey: {
        select: {
          publicId: true,
          initialEarth: true,
          finalEarth: true,
          status: true,
        },
      },
      lifeStage: { select: { slug: true } },
    },
  });

  const header = [
    "event_type",
    "created_at",
    "journey_public_id",
    "journey_status",
    "initial_earth",
    "final_earth",
    "stage_slug",
  ].join(",");

  const rows = events.map((e) =>
    [
      e.type,
      e.createdAt.toISOString(),
      e.journey.publicId,
      e.journey.status,
      e.journey.initialEarth ?? "",
      e.journey.finalEarth ?? "",
      e.lifeStage?.slug ?? "",
    ]
      .map(csvEscape)
      .join(",")
  );

  logger.info("csv_export", { rows: rows.length });
  return [header, ...rows].join("\n");
}

function csvEscape(value: string): string {
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}
