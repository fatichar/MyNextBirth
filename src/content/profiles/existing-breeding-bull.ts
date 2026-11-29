import type { ContentLifeProfile } from "@/lib/content-types";
import { scene } from "./_stages";

export const existingBreedingBull: ContentLifeProfile = {
  slug: "existing-breeding-bull",
  speciesSlug: "cattle",
  earthType: "EXISTING",
  active: false,
  title: "Breeding bull used for semen collection",
  summary:
    "You are a bull kept so humans can collect and sell your semen — genetics without a herd life.",
  sex: "male",
  industryOrUse: "breeding-ai",
  geographicHint: "commercial breeding centres",
  weight: 35,
  relevanceTags: ["diet.dairy", "diet.meat"],
  stages: [
    {
      slug: "rearing",
      title: "Selected and reared",
      sortOrder: 0,
      description: `You are chosen as a calf for pedigree, milk-proof daughters, or meat traits in your bloodline. Instead of a life among cows on pasture, you grow in a breeding centre pen: high fences, concrete, measured feed, little social complexity.

Staff handle you carefully because you will be large and valuable — and dangerous. Your future is not fatherhood as animals know it; it is inventory of straws in liquid nitrogen tanks.

Illustration cue: young bull in a clean barren pen, ear tags, breeding centre architecture.`,
      textOnlyVersion: `You are reared for genetic value in a specialised facility, not for natural herd life.`,
      media: scene("Young breeding bull in commercial pen"),
      sources: [],
    },
    {
      slug: "collection",
      title: "Semen collection",
      sortOrder: 1,
      description: `On collection days you are led to a barn with a phantom mount or restrained teaser animal. Handlers guide you; semen is collected with an artificial vagina or electroejaculation depending on protocol. The sample is checked under microscopes, diluted, frozen in labelled straws.

You may do this many times a week in peak years. There is no courtship, no herd, no seasons — only the schedule. Your body is a factory for genetics that will impregnate cows on farms you will never see.

Illustration cue: clinical collection barn, restrained composition, liquid nitrogen tanks in background.`,
      textOnlyVersion: `Semen is collected repeatedly under human control for artificial insemination programs.`,
      isIntense: true,
      media: scene("Breeding bull semen collection barn"),
      sources: [],
    },
    {
      slug: "later-life",
      title: "Later life",
      sortOrder: 2,
      description: `When fertility declines or newer genetics outcompete yours, your commercial value collapses. Some bulls are kept as backups; many are slaughtered. The straws already frozen may outlive you in tanks labelled with your code.

Illustration cue: aging bull alone in a pen; empty collection hall beyond.`,
      textOnlyVersion: `Breeding bulls are often culled when no longer profitable.`,
      isIntense: true,
      media: scene("Aging breeding bull alone at dusk"),
      sources: [],
    },
  ],
};
