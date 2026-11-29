import type { ContentLifeProfile } from "@/lib/content-types";
import { scene } from "./_stages";

export const existingRaceHorse: ContentLifeProfile = {
  slug: "existing-race-horse",
  speciesSlug: "horse",
  earthType: "EXISTING",
  active: false,
  title: "Racehorse",
  summary:
    "You are bred and trained for racing — early miles, gates, crowds, and uncertain retirement.",
  sex: "mixed",
  industryOrUse: "racing",
  geographicHint: "commercial horse racing industries",
  weight: 18,
  relevanceTags: ["entertainment.racing"],
  stages: [
    {
      slug: "breeding-training",
      title: "Breeding and training",
      sortOrder: 0,
      description: `You are bred for speed and pedigree. As a foal you may live on a stud farm with white fences and careful handling. Yearling sales can decide your future with a hammer price. Training starts young: lunging, tack, the first rider, longer gallops. Bones are still growing while money already rides on your body.

Illustration cue: young horse in a sand ring at dawn; breath in cold air.`,
      textOnlyVersion: `Racehorses are bred for speed and enter hard training young.`,
      media: scene("Racehorse training at dawn"),
      sources: [],
    },
    {
      slug: "racing-career",
      title: "Racing career",
      sortOrder: 1,
      description: `Race days mean transport, stalls, warm-up, starting gate. The gate slams; dirt or turf explodes under hooves; the rail is a blur; the crowd is noise without meaning. Injuries — especially to legs — end careers suddenly. Drugs, legal and illegal, appear in scandals across jurisdictions. Between races: training, ice boots, the same oval.

Illustration cue: horses breaking from the gate; motion, dust, colours of silks.`,
      textOnlyVersion: `Racing brings intense training, travel, and injury risk.`,
      isIntense: true,
      media: scene("Racehorses leaving the starting gate"),
      sources: [],
    },
    {
      slug: "aftercare",
      title: "After racing",
      sortOrder: 2,
      description: `Some horses retrain for sport or pleasure; some breed; some fall through sales into neglect or slaughter pipelines. Fame does not guarantee a soft ending. An empty stall and a wrapped leg can be the last “glamour” of the industry.

Illustration cue: quiet barn; one horse alone; trophies elsewhere.`,
      textOnlyVersion: `Aftercare is uneven across the industry.`,
      media: scene("Retired racehorse in a quiet stall"),
      sources: [],
    },
  ],
};
