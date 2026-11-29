import type { ContentLifeProfile } from "@/lib/content-types";
import { scene } from "./_stages";

export const existingSilkworm: ContentLifeProfile = {
  slug: "existing-silkworm",
  speciesSlug: "silkworm",
  earthType: "EXISTING",
  active: false,
  title: "Silkworm used for silk",
  summary:
    "You eat mulberry, spin a cocoon, and in conventional silk you die inside it so the thread stays whole.",
  sex: "mixed",
  industryOrUse: "silk",
  geographicHint: "commercial sericulture",
  weight: 20,
  relevanceTags: ["material.silk"],
  stages: [
    {
      slug: "rearing",
      title: "Rearing on mulberry",
      sortOrder: 0,
      description: `Eggs are incubated in warm rooms. You hatch as a tiny caterpillar and are fed chopped mulberry leaves on stacked trays. Density is high; labour is constant cleaning and feeding. You grow through moults, pale and soft, entirely dependent on the sericulture schedule.

Illustration cue: stacked trays dense with silkworms on green leaves.`,
      textOnlyVersion: `Commercial silkworms are reared in dense indoor batches on mulberry.`,
      media: scene("Silkworm rearing trays"),
      sources: [],
    },
    {
      slug: "cocoon",
      title: "Cocoon stage",
      sortOrder: 1,
      description: `You spin a continuous silk filament into a cocoon over days. In conventional reeling, cocoons are heated or steamed to kill the pupa before it can break the shell and cut the thread. Only then can a single long filament be unwound. “Peace silk” methods exist that allow the moth to emerge; they are not the default industrial path.

Illustration cue: golden cocoons on frames in a dim reeling room; fine threads catching light.`,
      textOnlyVersion: `Conventional silk usually requires killing the pupa so the cocoon can be reeled unbroken.`,
      isIntense: true,
      media: scene("Silk cocoons ready for reeling"),
      sources: [],
    },
  ],
};
