import type { ContentLifeProfile } from "@/lib/content-types";
import { scene } from "./_stages";

export const existingLabAnimal: ContentLifeProfile = {
  slug: "existing-lab-animal",
  speciesSlug: "lab-animal",
  earthType: "EXISTING",
  active: false,
  title: "Animal used for testing or research",
  summary:
    "You are bred or purchased for laboratories — numbered, caged, and entered into protocols.",
  sex: "mixed",
  industryOrUse: "laboratory",
  weight: 20,
  relevanceTags: ["use.animal_testing"],
  stages: [
    {
      slug: "housing",
      title: "Laboratory housing",
      sortOrder: 0,
      description: `You arrive from a breeding facility in filtered crates. Your home becomes a cage on a rack among dozens of identical cages. Food pellets, a water bottle, bedding, maybe a cardboard tube. Light cycles are controlled. Staff in scrubs and masks appear on a schedule. Your name is a code on a card.

Illustration cue: white room, rack of cages, small animal as one unit in a grid.`,
      textOnlyVersion: `Housing is controlled and restricted for protocols, not for freedom.`,
      media: scene("Laboratory cage rack room"),
      sources: [],
    },
    {
      slug: "procedures",
      title: "Procedures",
      sortOrder: 1,
      description: `Depending on the study, you may be injected, dosed, surgically altered, behaviour-tested, or observed until an endpoint. Anaesthesia and analgesia rules exist in regulated labs; they do not mean you experience no harm. You cannot refuse. Between procedures you return to the same cage.

Illustration cue: clinical bench, gloved hands, restrained silhouette — no gore, high tension.`,
      textOnlyVersion: `Procedures range from observation to invasive interventions under research rules.`,
      isIntense: true,
      media: scene("Research procedure bench"),
      sources: [],
    },
    {
      slug: "endpoint",
      title: "Study endpoint",
      sortOrder: 2,
      description: `When the protocol ends, most laboratory animals are killed — for tissue collection or because keeping them has no budget. A few are rehomed where programs exist. Your cage card is closed out. The rack fills with the next cohort.

Illustration cue: empty cage with pressed nesting shape; clipboard checked.`,
      textOnlyVersion: `Many laboratory animals are killed when the study ends.`,
      isIntense: true,
      media: scene("Empty laboratory cage at study end"),
      sources: [],
    },
  ],
};
