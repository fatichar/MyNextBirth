import type { ContentLifeProfile } from "@/lib/content-types";
import { stagesForFarmed } from "./_stages";

export const existingWoolSheep: ContentLifeProfile = {
  slug: "existing-wool-sheep",
  speciesSlug: "sheep",
  earthType: "EXISTING",
  active: false,
  title: "Sheep kept for wool",
  summary:
    "You grow a fleece for human clothing; shearing is annual labour, and meat remains the usual end.",
  sex: "mixed",
  industryOrUse: "wool",
  geographicHint: "commercial wool regions",
  weight: 40,
  relevanceTags: ["material.wool", "diet.meat"],
  stages: stagesForFarmed("wool sheep", "wool", {
    growth: `You graze through seasons while wool grows heavy. In some regions mulesing or other procedures address flystrike risk — painful interventions debated worldwide. Mustering for crutching and shearing breaks the quiet of the paddock.

Illustration cue: full-fleeced sheep on dry ground under hard light.`,
    reproductionTitle: "Breeding and shearing cycles",
    reproduction: `Once a year (or more in some systems) you are drafted into the woolshed. On the board, a shearer pins you and runs clippers over every part of your body in minutes. Wool falls in warm piles; you stand up lighter, sometimes cut, then return to the paddock. The fleece becomes tops, yarn, garments far away.

Illustration cue: shearing board mid-blow; wool heap; bright doorway to the paddock.`,
    end: `When teeth wear out or wool quality falls, you join the meat supply chain. Wool was a product of your life; slaughter is still the common exit.

Illustration cue: older sheep in a saleyard pen after years of fleeces.`,
  }),
};
