import type { ContentLifeProfile } from "@/lib/content-types";
import { scene } from "./_stages";

export const veganWildBird: ContentLifeProfile = {
  slug: "vegan-wild-bird",
  speciesSlug: "wild-bird",
  earthType: "VEGAN",
  title: "Wild bird",
  summary:
    "You hatch, fly, migrate, and risk everything under open sky — never as a laying hen or broiler.",
  sex: "mixed",
  industryOrUse: "wild",
  weight: 90,
  stages: [
    {
      slug: "hatching",
      title: "Hatching",
      sortOrder: 0,
      description: `A clutch in a nest of twig and mud. You chip the shell; a parent silhouette blocks the sky. Siblings compete. Storms destroy nests. This fragility is not a “cull of day-old males”; it is ecology without a corporate hatchery.

Illustration cue: nest, cracking egg, parent outline against bright sky.`,
      textOnlyVersion: `Wild nests are uncertain; many chicks never fledge.`,
      media: scene("Wild bird hatching"),
      sources: [],
    },
    {
      slug: "seasons",
      title: "Seasons and survival",
      sortOrder: 1,
      description: `Flight is your technology. You learn wind, predators, and the map of migration if your species travels. Cities glitter below at night; glass and lights kill millions of birds yearly even without hunting. Food is found, not dispensed in a chain feeder.

Illustration cue: flock as a ribbon across a huge sky.`,
      textOnlyVersion: `Migration, foraging, and weather structure life.`,
      media: scene("Wild birds migrating"),
      sources: [],
    },
    {
      slug: "natural-end",
      title: "Natural end of life",
      sortOrder: 2,
      description: `A final roost, a predator, a window, old age. No processing plant. The sky does not owe you kindness — only the absence of intentional breeding for eggs and meat.

Illustration cue: single bird at dusk over quiet water.`,
      textOnlyVersion: `Wild death is not commodity slaughter.`,
      media: scene("Wild bird at dusk"),
      sources: [],
    },
  ],
};
