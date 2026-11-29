import type { ContentLifeProfile } from "@/lib/content-types";
import { stagesForWorker } from "./_stages";

export const existingHumanDairyWorker: ContentLifeProfile = {
  slug: "existing-human-dairy-worker",
  speciesSlug: "human",
  earthType: "EXISTING",
  active: false,
  title: "Dairy farm worker",
  summary:
    "You milk cows, scrape alleys, and live by the parlour clock — often as underpaid essential labour.",
  sex: "not_applicable",
  industryOrUse: "dairy-labour",
  weight: 22,
  relevanceTags: ["labor.dairy", "diet.dairy"],
  stages: stagesForWorker("dairy farm worker", {
    entry: `Housing may be a trailer near the barn. Boots by the door. You were recruited for willingness to work nights and winters, sometimes far from home and papers that make complaint hard.

Illustration cue: bunkhouse light before sunrise; freestall barn silhouette.`,
    daily: `Cows do not pause holidays. You prep udders, attach units, treat mastitis, push up feed, scrape manure, calve-watch at 2 a.m. Knees and back wear out. The parlour’s rhythm becomes your heartbeat.

Illustration cue: parlour pit view; cows filing past; blue pre-dawn outside.`,
    social: `Remittances go home on a phone app. Sleep is short. English or the local language may be a barrier to healthcare and rights. The milk in city fridges does not show your face.

Illustration cue: phone call from a field edge at dusk.`,
    agency: `Quitting one farm often means the same job at the next. Industry consolidation sets wages. The herd still needs milking tomorrow.

Illustration cue: same barn lane in winter dark; headlamp beam.`,
  }),
};
