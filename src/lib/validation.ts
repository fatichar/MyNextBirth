import { z } from "zod";

export const earthTypeSchema = z.enum(["EXISTING", "VEGAN"]);

export const startJourneySchema = z.object({
  referrer: z.string().max(2000).optional().nullable(),
  utmSource: z.string().max(200).optional().nullable(),
  utmMedium: z.string().max(200).optional().nullable(),
  utmCampaign: z.string().max(200).optional().nullable(),
  utmContent: z.string().max(200).optional().nullable(),
  utmTerm: z.string().max(200).optional().nullable(),
  dnt: z.boolean().optional(),
  deviceClass: z.enum(["mobile", "tablet", "desktop"]).optional().nullable(),
});

export const earthChoiceSchema = z.object({
  journeyPublicId: z.string().uuid(),
  earth: earthTypeSchema,
  timeToChooseMs: z.number().int().min(0).max(3_600_000).optional(),
  clientEventId: z.string().max(100).optional(),
});

const multiWithNone = (values: [string, ...string[]], max: number) =>
  z.array(z.enum(values as [string, ...string[]])).min(1).max(max);

export const lifestyleAnswersSchema = z.object({
  diet: multiWithNone(
    ["dairy", "eggs", "chicken", "beef", "pork", "lamb", "fish", "none"],
    8
  ),
  materials: multiWithNone(["leather", "wool", "silk", "fur", "none"], 5),
  entertainment: multiWithNone(
    ["zoo", "aquarium", "racing", "carriage", "none"],
    5
  ),
  animalTesting: multiWithNone(
    ["cosmetics", "cleaners", "medicines", "none"],
    4
  ),
  companionAnimals: multiWithNone(
    ["aquarium", "dog", "cat", "other_pet", "none"],
    5
  ),
});

export const assignLifeSchema = z.object({
  journeyPublicId: z.string().uuid(),
  lifestyle: lifestyleAnswersSchema.optional(),
  clientEventId: z.string().max(100).optional(),
});

export const stageOpenSchema = z.object({
  journeyPublicId: z.string().uuid(),
  lifeStageId: z.string().min(1).max(100),
  clientEventId: z.string().max(100).optional(),
});

export const watchSummarySchema = z.object({
  journeyPublicId: z.string().uuid(),
  lifeStageId: z.string().min(1).max(100),
  mediaAssetId: z.string().max(100).optional().nullable(),
  deltaWatchedSeconds: z.number().min(0).max(86_400).optional(),
  maxPercent: z.number().min(0).max(100).optional(),
  event: z
    .enum(["started", "paused", "completed", "skipped", "replayed", "text_only"])
    .optional(),
  clientEventId: z.string().max(100).optional(),
});

export const finalChoiceSchema = z.object({
  journeyPublicId: z.string().uuid(),
  earth: earthTypeSchema,
  timeToChooseMs: z.number().int().min(0).max(3_600_000).optional(),
  clientEventId: z.string().max(100).optional(),
  totalDurationMs: z.number().int().min(0).max(86_400_000).optional(),
});

export const pageVisitSchema = z.object({
  path: z.string().max(500),
  clientEventId: z.string().max(100).optional(),
});
