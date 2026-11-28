import type { ContentLifeProfile } from "@/lib/content-types";
import { scene } from "./_stages";

export const veganHuman: ContentLifeProfile = {
  slug: "vegan-human",
  speciesSlug: "human",
  earthType: "VEGAN",
  title: "Human on a vegan Earth",
  summary:
    "You are human in a world that meets needs without breeding animals for food, clothing, or entertainment.",
  sex: "not_applicable",
  industryOrUse: "none",
  weight: 40,
  stages: [
    {
      slug: "birth",
      title: "Birth",
      sortOrder: 0,
      description: `You are born into hospitals and homes much like today’s — but the farms beyond the city grow plants, not herds destined for slaughter. Culture still has conflict, art, and inequality; it simply does not rest on animal industries as a default.

Illustration cue: birth room; green peri-urban fields through the window.`,
      textOnlyVersion: `Human birth in a society without animal exploitation industries.`,
      media: scene("Birth on a vegan Earth"),
      sources: [],
    },
    {
      slug: "culture",
      title: "Culture and daily life",
      sortOrder: 1,
      description: `Markets sell grains, legumes, fruits, plant oils, and materials that are not skin or silk from killed insects as the default. Children do not learn that milk “belongs” to humans first. Entertainment does not require cages for spectacle. Research prefers non-animal methods where it can.

Illustration cue: lively plant-based market street; animals only as free urban wildlife at the edges.`,
      textOnlyVersion: `Daily life does not rely on confining or killing animals for products.`,
      media: scene("Vegan Earth market street"),
      sources: [],
    },
    {
      slug: "shared-world",
      title: "Sharing the planet",
      sortOrder: 2,
      description: `Wild animals still hunger and die. Climate and habitat still need defence. A vegan food system is not automatic paradise — it is a different moral baseline: humans do not intentionally breed others into use. You walk a rewilded corridor at dusk and know the deer are not stock.

Illustration cue: human on a path; distant free deer; soft dusk.`,
      textOnlyVersion: `Ecological duties remain; intentional exploitation for commodities does not.`,
      media: scene("Shared landscape on vegan Earth"),
      sources: [],
    },
  ],
};
