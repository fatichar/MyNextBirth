import type {
  EarthType,
  Journey,
  LifeProfile,
  LifeStage,
  MediaAsset,
  Prisma,
  SourceRef,
  Species,
} from "@prisma/client";
import { prisma } from "./db";
import { assignLifeProfile, getAssignmentRng } from "./assignment";
import { recordEvent, touchJourney } from "./analytics";
import { getServerEnv } from "./env";
import { logger } from "./logger";
import {
  deriveRelevanceTags,
  dietFromConsumption,
  type LifestyleAnswers,
} from "./lifestyle";
import {
  consumptionWeights,
  hydrateLifeProfileFromSource,
  isProfileActive,
} from "./content-registry";
import { pickVariant } from "@/content/experiments";
import { PRODUCT_IDS, type ProductId } from "@/content/products";
import type { Encounter, EscapeMoment } from "./content-types";
import { normaliseConsumption } from "./impact";

export type LifeProfileFull = LifeProfile & {
  species: Species;
  stages: (LifeStage & {
    media: MediaAsset[];
    sources: SourceRef[];
    escape?: EscapeMoment | null;
    encounter?: Encounter | null;
  })[];
  /** Products whose consumption creates this life (causal link), from source content. */
  products?: ProductId[];
  contentVersion?: number;
};

type RawJourney = NonNullable<Awaited<ReturnType<typeof getJourneyByPublicIdRaw>>>;

function withSourceNarrative(
  journey: RawJourney
): Omit<RawJourney, "assignedLife"> & { assignedLife: LifeProfileFull | null } {
  if (!journey.assignedLife) return { ...journey, assignedLife: null };
  return {
    ...journey,
    assignedLife: hydrateLifeProfileFromSource(
      journey.assignedLife as LifeProfileFull
    ),
  };
}

async function getJourneyByPublicIdRaw(publicId: string) {
  return prisma.journey.findUnique({
    where: { publicId },
    include: {
      assignedLife: {
        include: {
          species: true,
          stages: {
            where: { enabled: true },
            orderBy: { sortOrder: "asc" as const },
            include: {
              media: { where: { enabled: true }, orderBy: { sortOrder: "asc" as const } },
              sources: { orderBy: { sortOrder: "asc" as const } },
            },
          },
        },
      },
      earthChoices: true,
      watchSummaries: true,
      commitment: { select: { id: true } },
    },
  });
}

export async function createJourney(input: {
  referrer?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  utmContent?: string | null;
  utmTerm?: string | null;
  dnt?: boolean;
  deviceClass?: string | null;
  requestKeyHash?: string | null;
  userAgentHash?: string | null;
  ref?: string | null;
}): Promise<Journey> {
  // Only keep referral tokens that belong to a real commitment.
  const referredByToken = input.ref
    ? (
        await prisma.commitment.findUnique({
          where: { shareToken: input.ref },
          select: { shareToken: true },
        })
      )?.shareToken ?? null
    : null;

  const journey = await prisma.journey.create({
    data: {
      referrer: input.referrer ?? null,
      utmSource: input.utmSource ?? null,
      utmMedium: input.utmMedium ?? null,
      utmCampaign: input.utmCampaign ?? null,
      utmContent: input.utmContent ?? null,
      utmTerm: input.utmTerm ?? null,
      dnt: input.dnt ?? false,
      deviceClass: input.deviceClass ?? null,
      requestKeyHash: input.requestKeyHash ?? null,
      userAgentHash: input.userAgentHash ?? null,
      contentVariant: pickVariant().id,
      referredByToken,
      status: "STARTED",
    },
  });

  await recordEvent({
    journeyId: journey.id,
    type: "JOURNEY_STARTED",
    payload: referredByToken ? { referred: true } : undefined,
  });

  return journey;
}

export async function getJourneyByPublicId(publicId: string) {
  const journey = await getJourneyByPublicIdRaw(publicId);
  if (!journey) return null;
  return withSourceNarrative(journey);
}

/**
 * Record the Earth choice only. Species assignment happens later, after the
 * lifestyle questions (asked on both Earths, so impact can be measured):
 * - EXISTING Earth → assignment filtered by the answers
 * - VEGAN Earth → answers stored, assignment not filtered
 */
export async function chooseEarth(input: {
  publicId: string;
  earth: EarthType;
  timeToChooseMs?: number;
  clientEventId?: string;
}): Promise<{
  journey: NonNullable<Awaited<ReturnType<typeof getJourneyByPublicId>>>;
  alreadyChosen: boolean;
  needsLifestyle: boolean;
}> {
  const journey = await prisma.journey.findUnique({
    where: { publicId: input.publicId },
  });

  if (!journey) {
    throw new JourneyError("JOURNEY_NOT_FOUND", "Journey not found");
  }

  // Already past assignment
  if (journey.assignedLifeId && journey.initialEarth) {
    const full = await getJourneyByPublicId(input.publicId);
    if (!full) throw new JourneyError("JOURNEY_NOT_FOUND", "Journey not found");
    return {
      journey: full,
      alreadyChosen: true,
      needsLifestyle: false,
    };
  }

  // Earth already chosen, not yet assigned
  if (journey.initialEarth) {
    const full = await getJourneyByPublicId(input.publicId);
    if (!full) throw new JourneyError("JOURNEY_NOT_FOUND", "Journey not found");
    return {
      journey: full,
      alreadyChosen: true,
      needsLifestyle: !full.lifestyleAnswers,
    };
  }

  await prisma.$transaction(async (tx) => {
    await tx.earthChoice.upsert({
      where: {
        journeyId_phase: { journeyId: journey.id, phase: "initial" },
      },
      create: {
        journeyId: journey.id,
        phase: "initial",
        earth: input.earth,
        timeToChooseMs: input.timeToChooseMs,
      },
      update: {},
    });

    await tx.journey.update({
      where: { id: journey.id },
      data: {
        initialEarth: input.earth,
        timeToEarthMs: input.timeToChooseMs,
        status: "EARTH_CHOSEN",
        lastActiveAt: new Date(),
      },
    });
  });

  await recordEvent({
    journeyId: journey.id,
    type: "EARTH_CHOSEN",
    clientEventId: input.clientEventId,
    payload: { earth: input.earth, timeToChooseMs: input.timeToChooseMs },
  });

  const full = await getJourneyByPublicId(input.publicId);
  if (!full) throw new JourneyError("JOURNEY_NOT_FOUND", "Journey not found");

  logger.info("earth_chosen", {
    publicId: full.publicId,
    earth: input.earth,
  });

  return {
    journey: full,
    alreadyChosen: false,
    needsLifestyle: true,
  };
}

/**
 * Secure server-side species / life-profile assignment.
 * For Existing Earth, filters candidates by lifestyle relevance tags.
 */
export async function assignLife(input: {
  publicId: string;
  lifestyle?: LifestyleAnswers | null;
  clientEventId?: string;
}): Promise<{
  journey: NonNullable<Awaited<ReturnType<typeof getJourneyByPublicId>>>;
  assigned: LifeProfileFull;
  alreadyAssigned: boolean;
}> {
  const journey = await prisma.journey.findUnique({
    where: { publicId: input.publicId },
  });

  if (!journey) {
    throw new JourneyError("JOURNEY_NOT_FOUND", "Journey not found");
  }

  if (!journey.initialEarth) {
    throw new JourneyError("EARTH_NOT_CHOSEN", "Choose an Earth before assignment");
  }

  // Idempotent: refresh-safe
  if (journey.assignedLifeId) {
    const full = await getJourneyByPublicId(input.publicId);
    if (!full?.assignedLife) {
      throw new JourneyError("ASSIGNMENT_MISSING", "Assignment missing");
    }
    return {
      journey: full,
      assigned: full.assignedLife as LifeProfileFull,
      alreadyAssigned: true,
    };
  }

  const earth = journey.initialEarth;
  const existingAnswers = journey.lifestyleAnswers as LifestyleAnswers | null;
  const rawLifestyle: LifestyleAnswers | null = input.lifestyle ?? existingAnswers;
  const lifestylePayload: LifestyleAnswers | null = rawLifestyle?.consumption
    ? { ...rawLifestyle, diet: dietFromConsumption(rawLifestyle.consumption) }
    : rawLifestyle;
  if (!lifestylePayload) {
    throw new JourneyError(
      "LIFESTYLE_REQUIRED",
      "Lifestyle answers are required before assignment"
    );
  }
  const activeTags: Set<string> | null =
    earth === "EXISTING" ? deriveRelevanceTags(lifestylePayload) : null;

  const profiles = await prisma.lifeProfile.findMany({
    where: { enabled: true, earthType: earth },
    select: {
      id: true,
      slug: true,
      weight: true,
      enabled: true,
      earthType: true,
      relevanceTags: true,
      isFallback: true,
    },
  });

  const env = getServerEnv();
  const rng = getAssignmentRng(env.ASSIGNMENT_SEED);
  const active = profiles.filter((p) => isProfileActive(p.slug));
  const pool = active.length > 0 ? active : profiles;
  // Existing Earth: weight by the viewer's own servings of each life's products.
  const weights =
    earth === "EXISTING"
      ? consumptionWeights(
          pool.map((p) => p.slug),
          lifestylePayload.consumption
        )
      : null;
  const selected = weights
    ? assignLifeProfile(
        pool
          .filter((p) => weights.has(p.slug))
          .map((p) => ({ ...p, weight: weights.get(p.slug)!, isFallback: false })),
        earth,
        rng,
        null
      )
    : assignLifeProfile(pool, earth, rng, activeTags);

  await prisma.$transaction(async (tx) => {
    await tx.journey.update({
      where: { id: journey.id },
      data: {
        assignedLifeId: selected.id,
        lifestyleAnswers: lifestylePayload
          ? (lifestylePayload as unknown as Prisma.InputJsonValue)
          : undefined,
        status: "SPECIES_ASSIGNED",
        lastActiveAt: new Date(),
      },
    });

    if (lifestylePayload.consumption) {
      const servings = normaliseConsumption(lifestylePayload.consumption);
      for (const product of PRODUCT_IDS) {
        await tx.consumptionSnapshot.upsert({
          where: {
            journeyId_phase_product: { journeyId: journey.id, phase: "INITIAL", product },
          },
          create: {
            journeyId: journey.id,
            phase: "INITIAL",
            product,
            servingsPerWeek: servings[product],
          },
          update: { servingsPerWeek: servings[product] },
        });
      }
    }
  });

  {
    await recordEvent({
      journeyId: journey.id,
      type: "LIFESTYLE_SUBMITTED",
      clientEventId: input.clientEventId
        ? `${input.clientEventId}-lifestyle`
        : undefined,
      payload: {
        diet: lifestylePayload.diet,
        materials: lifestylePayload.materials,
        entertainment: lifestylePayload.entertainment,
        animalTesting: lifestylePayload.animalTesting,
        companionAnimals: lifestylePayload.companionAnimals,
        consumption: lifestylePayload.consumption ?? null,
        ageBracket: lifestylePayload.ageBracket ?? null,
        activeTags: activeTags ? Array.from(activeTags) : [],
      },
    });
  }

  await recordEvent({
    journeyId: journey.id,
    type: "SPECIES_ASSIGNED",
    clientEventId: input.clientEventId,
    payload: {
      lifeProfileId: selected.id,
      slug: selected.slug,
      earth,
      filteredByLifestyle: earth === "EXISTING",
    },
  });

  const full = await getJourneyByPublicId(journey.publicId);
  if (!full?.assignedLife) {
    throw new JourneyError("ASSIGNMENT_FAILED", "Failed to load assignment");
  }

  logger.info("species_assigned", {
    publicId: full.publicId,
    earth,
    profile: selected.slug,
    lifestyleFiltered: earth === "EXISTING",
  });

  return {
    journey: full,
    assigned: full.assignedLife as LifeProfileFull,
    alreadyAssigned: false,
  };
}

export async function submitFinalChoice(input: {
  publicId: string;
  earth: EarthType;
  timeToChooseMs?: number;
  clientEventId?: string;
  totalDurationMs?: number;
}): Promise<{
  journey: NonNullable<Awaited<ReturnType<typeof getJourneyByPublicId>>>;
  alreadyCompleted: boolean;
}> {
  const journey = await prisma.journey.findUnique({
    where: { publicId: input.publicId },
  });

  if (!journey) {
    throw new JourneyError("JOURNEY_NOT_FOUND", "Journey not found");
  }

  if (journey.status === "COMPLETED" && journey.finalEarth) {
    const full = await getJourneyByPublicId(input.publicId);
    if (!full) throw new JourneyError("JOURNEY_NOT_FOUND", "Journey not found");
    return { journey: full, alreadyCompleted: true };
  }

  if (!journey.initialEarth || !journey.assignedLifeId) {
    throw new JourneyError(
      "JOURNEY_INCOMPLETE",
      "Cannot finalise before assignment"
    );
  }

  const choiceChanged = journey.initialEarth !== input.earth;

  await prisma.$transaction(async (tx) => {
    await tx.earthChoice.upsert({
      where: {
        journeyId_phase: { journeyId: journey.id, phase: "final" },
      },
      create: {
        journeyId: journey.id,
        phase: "final",
        earth: input.earth,
        timeToChooseMs: input.timeToChooseMs,
      },
      update: {
        earth: input.earth,
        timeToChooseMs: input.timeToChooseMs,
      },
    });

    await tx.journey.update({
      where: { id: journey.id },
      data: {
        finalEarth: input.earth,
        choiceChanged,
        status: "COMPLETED",
        completedAt: new Date(),
        lastActiveAt: new Date(),
        totalDurationMs: input.totalDurationMs,
        completionToken: journey.completionToken ?? crypto.randomUUID(),
      },
    });
  });

  await recordEvent({
    journeyId: journey.id,
    type: "FINAL_CHOICE_SUBMITTED",
    clientEventId: input.clientEventId,
    payload: {
      earth: input.earth,
      choiceChanged,
      original: journey.initialEarth,
    },
  });

  await recordEvent({
    journeyId: journey.id,
    type: "JOURNEY_COMPLETED",
  });

  const full = await getJourneyByPublicId(input.publicId);
  if (!full) throw new JourneyError("JOURNEY_NOT_FOUND", "Journey not found");
  return { journey: full, alreadyCompleted: false };
}

export async function upsertWatchSummary(input: {
  publicId: string;
  lifeStageId: string;
  mediaAssetId?: string | null;
  deltaWatchedSeconds?: number;
  maxPercent?: number;
  event?: "started" | "paused" | "completed" | "skipped" | "replayed" | "text_only";
  clientEventId?: string;
}) {
  const journey = await prisma.journey.findUnique({
    where: { publicId: input.publicId },
  });
  if (!journey) {
    throw new JourneyError("JOURNEY_NOT_FOUND", "Journey not found");
  }

  const eventTypeMap = {
    started: "VIDEO_STARTED",
    paused: "VIDEO_PAUSED",
    completed: "VIDEO_COMPLETED",
    skipped: "VIDEO_SKIPPED",
    replayed: "VIDEO_REPLAYED",
    text_only: "TEXT_ONLY_CHOSEN",
  } as const;

  if (input.event) {
    await recordEvent({
      journeyId: journey.id,
      type: eventTypeMap[input.event],
      clientEventId: input.clientEventId,
      lifeStageId: input.lifeStageId,
    });
  }

  const existing = await prisma.videoWatchSummary.findUnique({
    where: {
      journeyId_lifeStageId: {
        journeyId: journey.id,
        lifeStageId: input.lifeStageId,
      },
    },
  });

  const data = {
    mediaAssetId: input.mediaAssetId ?? existing?.mediaAssetId ?? null,
    watchedSeconds:
      (existing?.watchedSeconds ?? 0) + (input.deltaWatchedSeconds ?? 0),
    maxPercent: Math.max(existing?.maxPercent ?? 0, input.maxPercent ?? 0),
    startedCount:
      (existing?.startedCount ?? 0) + (input.event === "started" ? 1 : 0),
    completedCount:
      (existing?.completedCount ?? 0) + (input.event === "completed" ? 1 : 0),
    skipCount: (existing?.skipCount ?? 0) + (input.event === "skipped" ? 1 : 0),
    replayCount:
      (existing?.replayCount ?? 0) + (input.event === "replayed" ? 1 : 0),
    textOnlyUsed:
      existing?.textOnlyUsed || input.event === "text_only" ? true : false,
  };

  // Fix textOnlyUsed logic
  data.textOnlyUsed = Boolean(existing?.textOnlyUsed) || input.event === "text_only";

  await prisma.videoWatchSummary.upsert({
    where: {
      journeyId_lifeStageId: {
        journeyId: journey.id,
        lifeStageId: input.lifeStageId,
      },
    },
    create: {
      journeyId: journey.id,
      lifeStageId: input.lifeStageId,
      ...data,
    },
    update: data,
  });

  if (journey.status === "SPECIES_ASSIGNED") {
    await touchJourney(journey.id, "LIFE_VIEWING");
  }

  return { ok: true };
}

export async function openStage(input: {
  publicId: string;
  lifeStageId: string;
  clientEventId?: string;
}) {
  const journey = await prisma.journey.findUnique({
    where: { publicId: input.publicId },
  });
  if (!journey) {
    throw new JourneyError("JOURNEY_NOT_FOUND", "Journey not found");
  }

  await recordEvent({
    journeyId: journey.id,
    type: "STAGE_OPENED",
    clientEventId: input.clientEventId,
    lifeStageId: input.lifeStageId,
  });

  if (
    journey.status === "SPECIES_ASSIGNED" ||
    journey.status === "EARTH_CHOSEN"
  ) {
    await touchJourney(journey.id, "LIFE_VIEWING");
  }

  return { ok: true };
}

export class JourneyError extends Error {
  constructor(
    public code: string,
    message: string
  ) {
    super(message);
    this.name = "JourneyError";
  }
}
