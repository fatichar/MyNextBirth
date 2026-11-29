import type { ContentLifeProfile } from "@/lib/content-types";
import { scene, withInteractions } from "./_stages";
import { farmedFishInteractions } from "../interactions/farmed-fish";

export const existingFarmedFish: ContentLifeProfile = {
  slug: "existing-farmed-fish",
  speciesSlug: "fish-farmed",
  earthType: "EXISTING",
  active: false,
  title: "Farmed fish",
  summary:
    "You are raised in aquaculture — tanks, ponds, or sea cages — until harvest removes you from the water.",
  sex: "mixed",
  industryOrUse: "aquaculture",
  geographicHint: "common aquaculture systems",
  weight: 150,
  relevanceTags: ["diet.fish"],
  products: ["fish", "shrimp"],
  contentVersion: 2,
  stages: withInteractions([
    {
      slug: "hatching",
      title: "Hatching or stocking",
      sortOrder: 0,
      description: `Broodstock are stripped of eggs and milt, or spawn in tanks. Eggs incubate in trays with flowing water. You hatch as a fry barely visible, then grow into fingerlings in hatchery troughs. Counts, grades, and vaccines (for some species) happen en masse before transport to grow-out sites.

Illustration cue: circular hatchery tanks, aerators, clouds of fry under cool light.`,
      textOnlyVersion: `Life starts in hatcheries under human control before grow-out.`,
      media: scene("Fish hatchery with fry"),
      sources: [],
    },
    {
      slug: "grow-out",
      title: "Grow-out conditions",
      sortOrder: 1,
      description: `You live at high density in sea cages, raceways, or ponds. Pellets rain from automatic feeders; the surface boils with mouths. Water quality, oxygen, parasites, and disease are constant management problems. There is no migration, no true territory — only the net or wall and the feeding clock.

Underwater, bodies flash in tight circles. Injuries from crowding and handling are common in some systems. You grow until the harvest weight spreadsheet says stop.

Illustration cue: underwater crowded cage; pellets raining from above.`,
      textOnlyVersion: `Grow-out is dense; water quality and parasites require constant management.`,
      media: scene("Crowded aquaculture cage underwater"),
      sources: [],
    },
    {
      slug: "slaughter",
      title: "Harvest and slaughter",
      sortOrder: 2,
      description: `Nets crowd you into a smaller volume. Crowding stress rises; oxygen falls. You may be pumped or brailed into ice slurry, electrical stunners, or other kill methods depending on species and region. Standards vary widely. Air is not your element; the harvest is chaos then stillness.

Illustration cue: harvest nets and ice bins on a grey morning deck; non-graphic.`,
      textOnlyVersion: `Harvest ends life; stunning and killing methods vary by place.`,
      isIntense: true,
      media: scene("Aquaculture harvest on a boat deck"),
      sources: [],
    },
  ], farmedFishInteractions),
};
