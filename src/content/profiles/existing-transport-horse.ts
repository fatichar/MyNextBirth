import type { ContentLifeProfile } from "@/lib/content-types";
import { stagesForFarmed } from "./_stages";

export const existingTransportHorse: ContentLifeProfile = {
  slug: "existing-transport-horse",
  speciesSlug: "horse",
  earthType: "EXISTING",
  active: false,
  title: "Horse used for transport or carriage work",
  summary:
    "You pull carriages or carts for tourism, ceremony, or rural haulage.",
  sex: "mixed",
  industryOrUse: "transport-labour",
  geographicHint: "urban carriage and rural draught use",
  weight: 15,
  relevanceTags: ["entertainment.zoo", "entertainment.racing"],
  stages: stagesForFarmed("working horse", "working horse", {
    growth: `Harness, blinders, bit, and shoes become your daily equipment. On city streets you stand in heat beside traffic, then pull loads of tourists who photograph you between rides. Water and shade depend on the driver’s care. In rural settings the loads are goods and the roads are rougher, but the logic is the same: your body is transport.

Illustration cue: carriage horse’s eye beside a wheel in a busy square.`,
    end: `When you go lame or slow, you may be sold on, sent to auction, or slaughtered. Carriage polish does not include a guaranteed retirement.

Illustration cue: unhitched horse in a sparse yard; harness on a nail.`,
  }),
};
