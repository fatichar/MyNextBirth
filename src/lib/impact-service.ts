import { randomBytes } from "node:crypto";
import type { Prisma, SnapshotPhase } from "@prisma/client";
import { prisma } from "./db";
import { recordEvent } from "./analytics";
import { logger } from "./logger";
import { JourneyError } from "./journey-service";
import {
  normaliseConsumption,
  summariseImpact,
  type Consumption,
} from "./impact";
import { PRODUCT_IDS, type AgeBracket } from "@/content/products";
import type { LifestyleAnswers } from "./lifestyle";

export function newToken(): string {
  return randomBytes(12).toString("base64url");
}

async function writeSnapshots(
  tx: Prisma.TransactionClient,
  journeyId: string,
  phase: SnapshotPhase,
  consumption: Consumption
) {
  const servings = normaliseConsumption(consumption);
  for (const product of PRODUCT_IDS) {
    await tx.consumptionSnapshot.upsert({
      where: { journeyId_phase_product: { journeyId, phase, product } },
      create: { journeyId, phase, product, servingsPerWeek: servings[product] },
      update: { servingsPerWeek: servings[product] },
    });
  }
}

/**
 * Save the adjusted servings from the impact screen. Impact is recomputed here
 * from the stored INITIAL answers; client-side numbers are display only.
 * Re-submitting (viewer adjusts again) updates the same commitment.
 */
export async function submitCommitment(input: {
  publicId: string;
  consumption: Consumption;
  tryFor30Days: boolean;
  clientEventId?: string;
  totalDurationMs?: number;
}) {
  const journey = await prisma.journey.findUnique({
    where: { publicId: input.publicId },
    include: { commitment: true },
  });
  if (!journey) throw new JourneyError("JOURNEY_NOT_FOUND", "Journey not found");
  if (!journey.assignedLifeId) {
    throw new JourneyError("JOURNEY_INCOMPLETE", "Experience a life before committing");
  }
  const lifestyle = journey.lifestyleAnswers as LifestyleAnswers | null;
  if (!lifestyle?.consumption) {
    throw new JourneyError("LIFESTYLE_REQUIRED", "No starting answers to compare against");
  }

  const impact = summariseImpact(lifestyle.consumption, input.consumption, lifestyle.ageBracket);

  const commitment = await prisma.$transaction(async (tx) => {
    await writeSnapshots(tx, journey.id, "COMMITTED", input.consumption);
    const data = {
      tryFor30Days: input.tryFor30Days,
      remainingYears: impact.years,
      animalsBefore: impact.totalBefore,
      animalsAfter: impact.totalAfter,
      animalsReleased: impact.released,
    };
    return tx.commitment.upsert({
      where: { journeyId: journey.id },
      create: {
        journeyId: journey.id,
        shareToken: newToken(),
        checkinToken: newToken(),
        ...data,
      },
      update: data,
    });
  });

  // The commitment is the last step: it completes the journey.
  if (journey.status !== "COMPLETED") {
    await prisma.journey.update({
      where: { id: journey.id },
      data: {
        status: "COMPLETED",
        completedAt: new Date(),
        lastActiveAt: new Date(),
        totalDurationMs: input.totalDurationMs,
        completionToken: journey.completionToken ?? crypto.randomUUID(),
      },
    });
    await recordEvent({ journeyId: journey.id, type: "JOURNEY_COMPLETED" });
  }

  await recordEvent({
    journeyId: journey.id,
    type: "COMMITMENT_SUBMITTED",
    clientEventId: input.clientEventId,
    payload: {
      released: impact.released,
      tryFor30Days: input.tryFor30Days,
      update: Boolean(journey.commitment),
    },
  });

  logger.info("commitment_submitted", {
    publicId: journey.publicId,
    released: Math.round(impact.released),
  });

  return { commitment, impact };
}

export async function getCommitmentByShareToken(token: string) {
  return prisma.commitment.findUnique({
    where: { shareToken: token },
    select: {
      id: true,
      shareToken: true,
      animalsReleased: true,
      animalsBefore: true,
      remainingYears: true,
      tryFor30Days: true,
      createdAt: true,
      journey: { select: { contentVariant: true } },
    },
  });
}

export async function recordShare(token: string, method: string) {
  const c = await prisma.commitment.findUnique({
    where: { shareToken: token },
    select: { id: true, journeyId: true },
  });
  if (!c) throw new JourneyError("NOT_FOUND", "Unknown share");
  await prisma.shareEvent.create({ data: { commitmentId: c.id, method } });
  await recordEvent({ journeyId: c.journeyId, type: "SHARE_CLICKED", payload: { method } });
}

export async function recordShareVisit(token: string) {
  const c = await prisma.commitment.update({
    where: { shareToken: token },
    data: { landingVisits: { increment: 1 } },
    select: { journeyId: true },
  }).catch(() => null);
  if (!c) throw new JourneyError("NOT_FOUND", "Unknown share");
  await recordEvent({ journeyId: c.journeyId, type: "SHARE_LANDING_VISITED" });
}

/** Check-in page data: committed servings only (no other journey details). */
export async function getCheckin(token: string) {
  const c = await prisma.commitment.findUnique({
    where: { checkinToken: token },
    select: {
      id: true,
      followupAt: true,
      followupOutcome: true,
      createdAt: true,
      journey: {
        select: {
          lifestyleAnswers: true,
          consumption: { select: { phase: true, product: true, servingsPerWeek: true } },
        },
      },
    },
  });
  if (!c) return null;
  const by = (phase: SnapshotPhase) =>
    Object.fromEntries(
      c.journey.consumption
        .filter((s) => s.phase === phase)
        .map((s) => [s.product, s.servingsPerWeek])
    ) as Consumption;
  return {
    createdAt: c.createdAt.toISOString(),
    followupAt: c.followupAt?.toISOString() ?? null,
    followupOutcome: c.followupOutcome,
    ageBracket: ((c.journey.lifestyleAnswers as LifestyleAnswers | null)?.ageBracket ??
      null) as AgeBracket | null,
    initial: by("INITIAL"),
    committed: by("COMMITTED"),
    followup: by("FOLLOWUP"),
  };
}

export async function submitCheckin(input: {
  token: string;
  consumption: Consumption;
  outcome: string;
}) {
  const c = await prisma.commitment.findUnique({
    where: { checkinToken: input.token },
    select: { id: true, journeyId: true },
  });
  if (!c) throw new JourneyError("NOT_FOUND", "Unknown check-in");
  await prisma.$transaction(async (tx) => {
    await writeSnapshots(tx, c.journeyId, "FOLLOWUP", input.consumption);
    await tx.commitment.update({
      where: { id: c.id },
      data: { followupAt: new Date(), followupOutcome: input.outcome },
    });
  });
  await recordEvent({
    journeyId: c.journeyId,
    type: "FOLLOWUP_SUBMITTED",
    payload: { outcome: input.outcome },
  });
}

/** Allowlisted client experience events (escape attempts, encounter, ally answer). */
export async function recordExperienceEvent(input: {
  publicId: string;
  type: "ESCAPE_ATTEMPTED" | "ENCOUNTER_VIEWED" | "ALLY_ANSWERED" | "IMPACT_VIEWED";
  lifeStageId?: string;
  payload?: { action?: number; via?: string; answer?: string };
  clientEventId?: string;
}) {
  const journey = await prisma.journey.findUnique({
    where: { publicId: input.publicId },
    select: { id: true },
  });
  if (!journey) throw new JourneyError("JOURNEY_NOT_FOUND", "Journey not found");

  const stage = input.lifeStageId
    ? await prisma.lifeStage.findUnique({ where: { id: input.lifeStageId }, select: { id: true } })
    : null;

  await recordEvent({
    journeyId: journey.id,
    type: input.type,
    clientEventId: input.clientEventId,
    lifeStageId: stage?.id ?? null,
    payload: input.payload ?? undefined,
  });

  if (input.type === "ALLY_ANSWERED" && input.payload?.answer) {
    await prisma.journey.update({
      where: { id: journey.id },
      data: { allyAnswer: input.payload.answer },
    });
  }
}

/** Public totals for the results page. */
export async function getPublicImpactTotals() {
  const agg = await prisma.commitment.aggregate({
    where: { animalsReleased: { gt: 0 } },
    _sum: { animalsReleased: true },
    _count: true,
  });
  return {
    commitmentsWithReduction: agg._count,
    animalsReleased: agg._sum.animalsReleased ?? 0,
  };
}
