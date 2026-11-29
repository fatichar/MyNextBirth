import type { ContentLifeProfile } from "@/lib/content-types";
import { stagesForFarmed } from "./_stages";

export const existingLeatherCattle: ContentLifeProfile = {
  slug: "existing-leather-cattle",
  speciesSlug: "cattle",
  earthType: "EXISTING",
  active: false,
  title: "Animal whose skin is used for leather",
  summary:
    "You live a meat or dairy production life; your skin becomes leather in the same chain.",
  sex: "mixed",
  industryOrUse: "leather",
  geographicHint: "linked to meat/dairy and hide markets",
  weight: 45,
  relevanceTags: ["material.leather", "diet.meat", "diet.dairy"],
  stages: stagesForFarmed("cattle", "hide and leather", {
    end: `After slaughter, your hide is salted or chilled and sent to tanneries. Flesh and hair are removed with chemicals and machines; the remaining collagen is tanned into leather for shoes, sofas, car seats. Your life may have been a beef or dairy path; the skin is another line on the carcass invoice.

Illustration cue: tannery drying racks of hides; distant cattle silhouette; industrial, not graphic.`,
  }),
};
