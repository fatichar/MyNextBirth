import type { ContentLifeProfile } from "@/lib/content-types";
import { scene } from "./_stages";

export const veganAquaticWild: ContentLifeProfile = {
  slug: "vegan-aquatic-wild",
  speciesSlug: "wild-aquatic",
  earthType: "VEGAN",
  title: "Wild aquatic animal",
  summary:
    "You live in open water — currents and food webs, not cages or trawl paths as the default human plan.",
  sex: "mixed",
  industryOrUse: "wild",
  weight: 85,
  stages: [
    {
      slug: "early-life",
      title: "Early life in open water",
      sortOrder: 0,
      description: `You begin as egg or live young in a volume of water no tank can mimic. Most siblings become food for someone else. Sun shafts move; plankton sparkle; you grow if you are lucky. There is no hatchery count of your value.

Illustration cue: tiny fish in vast sunlit blue-green water.`,
      textOnlyVersion: `Early wild survival is unmanaged and uncertain.`,
      media: scene("Wild fish early life open water"),
      sources: [],
    },
    {
      slug: "ecosystem",
      title: "Life in an ecosystem",
      sortOrder: 1,
      description: `You school or hide, hunt or graze, follow temperature and current. Pollution and warming can still reach you on a vegan Earth if humans fail other duties — but you are not stocked for filleted weight. The reef, kelp, or river is a community, not a farm.

Illustration cue: rich underwater ecosystem; wild fish mid-frame.`,
      textOnlyVersion: `Ecological threats can persist without fishing for food.`,
      media: scene("Wild aquatic ecosystem"),
      sources: [],
    },
    {
      slug: "death",
      title: "Death without harvest",
      sortOrder: 2,
      description: `A predator’s strike, disease, stranding, age. No ice slurry hold as the planned end. The sea’s rules are older than markets.

Illustration cue: deep blue fade; soft silhouette; non-graphic.`,
      textOnlyVersion: `Natural death differs from industrial harvest.`,
      media: scene("Wild aquatic natural death atmosphere"),
      sources: [],
    },
  ],
};
