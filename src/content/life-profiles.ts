/**
 * SOURCE OF TRUTH for life narratives.
 *
 * - Species: src/content/species.ts
 * - One file per life profile: src/content/profiles/<slug>.ts
 * - Shared stage builders: src/content/profiles/_stages.ts
 *
 * Edit there and refresh the app — the API overlays this onto DB rows by profile/stage slug.
 * Run `npm run db:seed` only when you add/remove profiles or change weights/tags structure.
 */
export { species } from "./species";
export { lifeProfiles } from "./profiles";
export const sampleJourneyLabels = [
  { label: "Existing Earth → dairy cow", profileSlug: "existing-dairy-cow" },
  { label: "Existing Earth → egg-laying hen", profileSlug: "existing-laying-hen" },
  { label: "Existing Earth → pig raised for meat", profileSlug: "existing-pig-meat" },
  { label: "Existing Earth → farmed fish", profileSlug: "existing-farmed-fish" },
  { label: "Existing Earth → human (fallback)", profileSlug: "existing-human" },
  { label: "Existing Earth → slaughterhouse worker", profileSlug: "existing-human-slaughterhouse" },
  { label: "Existing Earth → breeding bull", profileSlug: "existing-breeding-bull" },
  { label: "Vegan Earth → wild deer", profileSlug: "vegan-wild-deer" },
  { label: "Vegan Earth → wild bird", profileSlug: "vegan-wild-bird" },
  { label: "Vegan Earth → aquatic wild animal", profileSlug: "vegan-aquatic-wild" },
  { label: "Vegan Earth → human", profileSlug: "vegan-human" },
];
