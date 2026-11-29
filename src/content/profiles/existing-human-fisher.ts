import type { ContentLifeProfile } from "@/lib/content-types";
import { stagesForWorker } from "./_stages";

export const existingHumanFisher: ContentLifeProfile = {
  slug: "existing-human-fisher",
  speciesSlug: "human",
  earthType: "EXISTING",
  active: false,
  title: "Fishing industry worker",
  summary:
    "You work decks or processing lines — weather, isolation, and dangerous machinery.",
  sex: "not_applicable",
  industryOrUse: "fishing-labour",
  weight: 25,
  relevanceTags: ["labor.fishing", "diet.fish"],
  stages: stagesForWorker("fishing industry worker", {
    entry: `Harbour lights on black water. You sign articles or take a processor job because the coast economy runs on fish. Some recruitment is fair; some is debt and coercion in distant fleets.

Illustration cue: vessel at night dock; nets; lit bridge.`,
    daily: `At sea: heaving gear, freezing spray, sleep in fragments, fish dying on deck under your boots. Onshore: cold cut-lines and the same repetition as other plants. Storms do not care about your contract.

Illustration cue: grey waves, deck work, silver catch; or factory fillet line.`,
    social: `Months away from family. Injuries. Stories that do not fit polite dinner tables. A bunk with a taped photo.

Illustration cue: small crew bunk; porthole light.`,
    agency: `Contracts, debt bondage in worst cases, or simple lack of other jobs keep people at sea. The harbour shrinks behind the wake.

Illustration cue: wake and distant port; person at the rail.`,
  }),
};
