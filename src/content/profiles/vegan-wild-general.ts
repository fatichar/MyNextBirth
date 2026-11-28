import type { ContentLifeProfile } from "@/lib/content-types";
import { wildStages } from "./_stages";

export const veganWildGeneral: ContentLifeProfile = {
  slug: "vegan-wild-general",
  speciesSlug: "wild-terrestrial",
  earthType: "VEGAN",
  title: "Wild terrestrial animal",
  summary:
    "You are a free-living land animal — not property, not livestock.",
  sex: "mixed",
  industryOrUse: "wild",
  weight: 70,
  stages: wildStages("wild land animal", {
    birth: `Birth in cover under an open sky without slaughter-herd fences. Your first map is scent and warmth.

Illustration cue: newborn in tall grass; wide sky.`,
    foraging: `You move through habitat that humans may share but do not own as stock. Food is searched for; safety is never guaranteed.

Illustration cue: animal moving through connected wild habitat.`,
    threats: `Storm, scarcity, disease, edge effects from human land use. Told honestly — not as cartoon wilderness.

Illustration cue: storm light over wild ground.`,
    death: `An ecological ending outside the commodity system.

Illustration cue: quiet natural ground; respectful distance.`,
  }),
};
