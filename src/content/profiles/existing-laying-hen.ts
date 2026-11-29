import type { ContentLifeProfile } from "@/lib/content-types";
import { stagesForFarmed, withInteractions } from "./_stages";
import { layingHenInteractions } from "../interactions/laying-hen";

export const existingLayingHen: ContentLifeProfile = {
  slug: "existing-laying-hen",
  speciesSlug: "chicken",
  earthType: "EXISTING",
  active: false,
  title: "Egg-laying hen",
  summary:
    "You are a hen bred to lay far more eggs than a wild bird — in cages, barns, or aviaries built around the egg belt.",
  sex: "female",
  industryOrUse: "eggs",
  geographicHint: "commercial egg production",
  weight: 120,
  relevanceTags: ["diet.eggs"],
  products: ["eggs"],
  contentVersion: 2,
  stages: withInteractions(stagesForFarmed("laying hen", "egg", {
    birth: `You hatch in the same industrial hatchery world as broilers. Then sexing happens: trained workers or machines separate females from males. Male chicks of laying breeds grow too slowly for meat lines; in many countries they are killed on day one. As a female you continue.

Illustration cue: hatchery sexing table; soft focus on the sorting decision.`,
    infancy: `Pullets are reared in cages or floor systems until point-of-lay. Beak treatment may be applied to reduce pecking in crowded flocks. You learn wire floors or perches. Feed is rationed for skeleton and future lay, not for pleasure.

Illustration cue: young pullets in multi-tier rearing housing.`,
    growth: `At about sixteen to twenty weeks you move into the layer house. Battery cages, enriched cages, barn, or free-range systems differ — but all exist to capture eggs efficiently. Fans roar; manure belts run; light is timed to stimulate laying.

Illustration cue: long perspective of layer cages or aviary tiers with white hens.`,
    reproductionTitle: "Egg laying",
    reproduction: `You may lay nearly an egg a day at peak. Calcium is pulled from your bones for shells. Eggs roll onto conveyor belts moments after they leave your body. You never sit a clutch; broodiness has been bred down. After a year or so, yield falls and the flock is often “depopulated” — sent to slaughter as spent hens.

Illustration cue: hen in profile; egg on a belt receding into machinery.`,
    end: `Spent hens are thin, feathers worn, bones fragile. They are caught, crated, and trucked to processing for low-value meat. Empty cages wait for the next flock already growing in a rearing house somewhere else.

Illustration cue: empty layer cages in evening light after depopulation.`,
  }), layingHenInteractions),
};
