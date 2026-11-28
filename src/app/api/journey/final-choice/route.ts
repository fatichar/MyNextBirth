import { NextRequest, NextResponse } from "next/server";
import { submitFinalChoice, JourneyError } from "@/lib/journey-service";
import { finalChoiceSchema } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";
import { getServerEnv } from "@/lib/env";
import { getClientIp } from "@/lib/request-meta";
import { getAggregateStats } from "@/lib/analytics";
import { logger } from "@/lib/logger";
import { getPublicImpactTotals } from "@/lib/impact-service";

export async function POST(req: NextRequest) {
  const env = getServerEnv();
  const ip = getClientIp(req.headers);
  const rl = rateLimit(`final:${ip ?? "anon"}`, {
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    max: env.RATE_LIMIT_MAX_REQUESTS,
  });
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = finalChoiceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const { journey, alreadyCompleted } = await submitFinalChoice({
      publicId: parsed.data.journeyPublicId,
      earth: parsed.data.earth,
      timeToChooseMs: parsed.data.timeToChooseMs,
      clientEventId: parsed.data.clientEventId,
      totalDurationMs: parsed.data.totalDurationMs,
    });

    const [aggregates, impactTotals] = await Promise.all([
      getAggregateStats(),
      getPublicImpactTotals(),
    ]);

    return NextResponse.json({
      alreadyCompleted,
      result: {
        publicId: journey.publicId,
        initialEarth: journey.initialEarth,
        finalEarth: journey.finalEarth,
        choiceChanged: journey.choiceChanged,
        assigned: journey.assignedLife
          ? {
              title: journey.assignedLife.title,
              summary: journey.assignedLife.summary,
              speciesName: journey.assignedLife.species.name,
              industryOrUse: journey.assignedLife.industryOrUse,
              earthType: journey.assignedLife.earthType,
            }
          : null,
      },
      aggregates: {
        initialChoice: aggregates.initialChoice,
        finalChoice: aggregates.finalChoice,
        movement: aggregates.movement,
        totals: aggregates.totals,
        disclaimer: aggregates.disclaimer,
      },
      impactTotals,
    });
  } catch (e) {
    if (e instanceof JourneyError) {
      const status = e.code === "JOURNEY_NOT_FOUND" ? 404 : 400;
      return NextResponse.json({ error: e.message, code: e.code }, { status });
    }
    logger.error("final_choice_failed", {
      error: e instanceof Error ? e.message : "unknown",
    });
    return NextResponse.json({ error: "Failed to submit final choice" }, { status: 500 });
  }
}
