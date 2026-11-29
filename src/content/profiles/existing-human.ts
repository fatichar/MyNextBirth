import type { ContentLifeProfile } from "@/lib/content-types";
import { scene } from "./_stages";

export const existingHuman: ContentLifeProfile = {
  slug: "existing-human",
  speciesSlug: "human",
  earthType: "EXISTING",
  active: false,
  title: "Human on existing Earth",
  summary:
    "You are born human into ordinary modern life — where animal use is often packaged, distant, and normalised.",
  sex: "not_applicable",
  industryOrUse: "none",
  weight: 40,
  relevanceTags: ["fallback.unlinked"],
  isFallback: true,
  stages: [
    {
      slug: "birth",
      title: "Birth into a human family",
      sortOrder: 0,
      description: `You arrive in a hospital or home with people who already inhabit language, law, and markets. Your species is treated as the default protagonist of most stories. Nobody assigns you a slaughter date. That difference is enormous — and easy to stop noticing.

Illustration cue: ordinary birth room; window of everyday sky.`,
      textOnlyVersion: `You are born human, with opportunities shaped by place and family.`,
      media: scene("Human birth ordinary room"),
      sources: [],
    },
    {
      slug: "everyday-choices",
      title: "Everyday systems",
      sortOrder: 1,
      description: `School lunches, adverts, leather shoes, milk in coffee, zoos on weekends, medicine cabinets — the culture hands you a map of normal. Animals appear as products, mascots, or pests more often than as individuals with lives as full as yours. Distance is designed in.

Illustration cue: supermarket aisle; soft modern colours; human shopper mid-choice.`,
      textOnlyVersion: `Daily infrastructure often hides animal use behind packaging and distance.`,
      media: scene("Supermarket and everyday animal products"),
      sources: [],
    },
    {
      slug: "agency",
      title: "Agency and change",
      sortOrder: 2,
      description: `Unlike most beings in this experience, you can learn what systems you fund and change course — not perfectly, not overnight, but for real. Sitting at a kitchen table at night with a glowing screen, you can decide what tomorrow’s purchases and votes look like. That capacity is the other side of the thought experiment.

Illustration cue: person at a kitchen table at night; quiet resolve.`,
      textOnlyVersion: `Humans can reflect on and revise how they relate to other animals.`,
      media: scene("Human reflecting at night kitchen"),
      sources: [],
    },
  ],
};
