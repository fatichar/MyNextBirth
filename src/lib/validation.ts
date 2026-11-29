import { z } from "zod";
import { AGE_BRACKET_IDS, PRODUCTS } from "@/content/products";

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
  ref: z.string().regex(/^[A-Za-z0-9_-]{8,32}$/).optional().nullable(),
});

export const shareTokenSchema = z.string().regex(/^[A-Za-z0-9_-]{8,32}$/);

/** Weekly servings per product, bounded by each slider's max. */
export const consumptionSchema = z
  .object(
    Object.fromEntries(
      PRODUCTS.map((p) => [p.id, z.number().min(0).max(p.max).optional()])
    ) as Record<string, z.ZodOptional<z.ZodNumber>>
  )
  .strict();

export const earthChoiceSchema = z.object({
  journeyPublicId: z.string().uuid(),
  earth: earthTypeSchema,
  timeToChooseMs: z.number().int().min(0).max(3_600_000).optional(),
  clientEventId: z.string().max(100).optional(),
});

/** No longer asked; accepted (and defaulted to empty) for older clients. */
const multiWithNone = (values: [string, ...string[]], max: number) =>
  z.array(z.enum(values as [string, ...string[]])).max(max).default([]);

export const lifestyleAnswersSchema = z.object({
  diet: z
    .array(z.enum(["dairy", "eggs", "chicken", "beef", "pork", "lamb", "fish", "none"]))
    .max(8)
    .default([]),
  consumption: consumptionSchema.optional(),
  ageBracket: z.enum(AGE_BRACKET_IDS).optional(),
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

export const commitSchema = z.object({
  journeyPublicId: z.string().uuid(),
  consumption: consumptionSchema,
  tryFor30Days: z.boolean(),
  clientEventId: z.string().max(100).optional(),
  totalDurationMs: z.number().int().min(0).max(86_400_000).optional(),
});

export const shareEventSchema = z.object({
  token: shareTokenSchema,
  method: z.enum(["native", "native_file", "copy", "whatsapp"]),
});

export const shareVisitSchema = z.object({ token: shareTokenSchema });

export const checkinSchema = z.object({
  token: shareTokenSchema,
  consumption: consumptionSchema,
  outcome: z.enum(["kept", "mostly", "partly", "not_yet"]),
});

/** Client-reported experience events (allowlisted). */
export const experienceEventSchema = z.object({
  journeyPublicId: z.string().uuid(),
  type: z.enum(["ESCAPE_ATTEMPTED", "ENCOUNTER_VIEWED", "ALLY_ANSWERED", "IMPACT_VIEWED"]),
  lifeStageId: z.string().min(1).max(100).optional(),
  payload: z
    .object({
      action: z.number().int().min(0).max(20).optional(),
      /** Escape tried by moving into the barrier rather than with a button. */
      via: z.enum(["button", "tap"]).optional(),
      answer: z.enum(["animal", "unsure", "consumer"]).optional(),
    })
    .strict()
    .optional(),
  clientEventId: z.string().max(100).optional(),
});
