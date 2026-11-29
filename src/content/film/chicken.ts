import type { Film } from "./types";

/** Matches docs/chicken-film/SHOT_LIST.md — keep the two in step. */
export const chickenFilm: Film = {
  slug: "existing-broiler-chicken",
  folder: "chicken",
  name: "Chicken",
  steps: [
    // Moment 1 — Day 1 · The hatchery
    {
      kind: "clip",
      id: "1A",
      chapter: "Day 1",
      stageSlug: "conception",
      caption: "An egg in a machine, one of a hundred thousand.",
      placeholder: { env: "womb", hero: "chick", heroScale: 0.5, heroLying: true },
    },
    {
      kind: "clip",
      id: "1B",
      stageSlug: "birth",
      caption: "No mother turns me. A machine does.",
      placeholder: { env: "hatchery", hero: "chick", heroScale: 0.6, crowd: "belts" },
    },
    {
      kind: "clip",
      id: "1C",
      stageSlug: "birth",
      caption: "I call for my mother. There is no mother here. There never was.",
      placeholder: { env: "hatchery", pov: true, crowd: "belts" },
    },
    {
      kind: "clip",
      id: "1D",
      stageSlug: "birth",
      caption: "A hand. A box. A truck.",
      placeholder: { env: "hatchery", hero: "chick", heroScale: 0.6, crowd: "belts" },
    },

    // Moment 2 — Day 3 to Week 4 · The shed
    {
      kind: "clip",
      id: "2A",
      chapter: "Day 3",
      stageSlug: "infancy",
      caption: "The shed is huge and warm. The lights almost never go off.",
      placeholder: { env: "shed", hero: "chick", heroScale: 0.55, crowd: "hall", crowdKind: "chick" },
    },
    {
      kind: "clip",
      id: "2B",
      stageSlug: "growth",
      caption: "I eat. I grow. I was bred to grow.",
      placeholder: { env: "shed", hero: "broiler", heroScale: 0.85, crowd: "hall", crowdKind: "broiler" },
    },
    {
      kind: "game",
      id: "g-crowd",
      game: "crowd",
      stageSlug: "growth",
      backdrop: { env: "shed", pov: true, crowd: "hall", crowdKind: "broiler" },
    },
    {
      kind: "clip",
      id: "2C",
      chapter: "Week 4",
      stageSlug: "growth",
      caption: "I'm four weeks old. Still a baby. The door is at the far end.",
      placeholder: { env: "shed", pov: true, crowd: "hall", crowdKind: "broiler" },
    },
    {
      kind: "game",
      id: "g-walk",
      game: "walk",
      stageSlug: "growth",
      backdrop: { env: "shed", pov: true, crowd: "hall", crowdKind: "broiler" },
    },
    {
      kind: "clip",
      id: "2D",
      stageSlug: "growth",
      caption: "I sink into the wet litter. The door is no closer.",
      placeholder: { env: "shed", pov: true, crowd: "hall", crowdKind: "broiler" },
    },

    // Moment 3 — Day 38 · The bird next to me
    {
      kind: "clip",
      id: "3A",
      chapter: "Day 38",
      stageSlug: "adulthood",
      caption: "My heart works too hard. The bird next to me stopped moving yesterday.",
      placeholder: { env: "shed", hero: "broiler", heroLying: true, neighbour: true, crowd: "hall", crowdKind: "broiler" },
    },
    {
      kind: "clip",
      id: "3B",
      stageSlug: "adulthood",
      caption: "I nudge her. She doesn't move. No one has come.",
      placeholder: { env: "shed", hero: "broiler", heroLying: true, neighbour: true, crowd: "hall", crowdKind: "broiler" },
    },

    // Moment 4 — Day 42 · Night
    {
      kind: "clip",
      id: "4A",
      chapter: "Day 42",
      stageSlug: "transport",
      caption: "At night, the doors open.",
      placeholder: { env: "shed", pov: true, crowd: "hall", crowdKind: "broiler", people: ["worker"], dark: true },
    },
    {
      kind: "clip",
      id: "4B",
      stageSlug: "transport",
      hard: true,
      caption: "I try to run. I was never built to run.",
      placeholder: { env: "shed", pov: true, crowd: "hall", crowdKind: "broiler", people: ["worker"], dark: true },
    },
    {
      kind: "clip",
      id: "4C",
      stageSlug: "transport",
      caption: "Crates stacked ten high. The truck starts.",
      placeholder: { env: "truck", crowd: "crates" },
    },

    // Moment 5 — Morning · The shop
    {
      kind: "clip",
      id: "5A",
      chapter: "Morning",
      stageSlug: "end-of-life",
      caption: "The truck stops at a chicken shop on a busy street.",
      placeholder: { env: "shop", crowd: "crates" },
    },
    {
      kind: "clip",
      id: "5B",
      stageSlug: "end-of-life",
      hard: true,
      caption: "A hand grabs my legs. Upside down. Into a cage by the road.",
      placeholder: { env: "shop", pov: true, upsideDown: true, crowd: "cage", people: ["butcher"] },
    },
    {
      kind: "game",
      id: "g-cage",
      game: "cage",
      stageSlug: "end-of-life",
      backdrop: { env: "shop", pov: true, people: ["butcher", "customer"] },
    },
    {
      kind: "clip",
      id: "5C",
      encounter: true,
      stageSlug: "end-of-life",
      caption: "A woman stops at the cage. She pushes water through the wire. “I'm so sorry.”",
      placeholder: { env: "shop", hero: "broiler", crowd: "cage", people: ["woman"] },
    },
    {
      kind: "clip",
      id: "5D",
      encounter: true,
      stageSlug: "end-of-life",
      caption: "A man at the counter orders a kilo. He points at our cage.",
      placeholder: { env: "shop", hero: "broiler", crowd: "cage", people: ["customer", "butcher"] },
    },
    {
      kind: "clip",
      id: "5E",
      stageSlug: "end-of-life",
      caption: "I push to the back. There is no back. The hand takes the bird beside me.",
      placeholder: { env: "shop", pov: true, crowd: "cage", people: ["butcher"] },
    },

    // Moment 6 — The counter
    {
      kind: "clip",
      id: "6A",
      stageSlug: "end-of-life",
      hard: true,
      caption: "Behind the counter, she fights. Then she stops. I watch it happen again, and again.",
      placeholder: { env: "shop", pov: true, crowd: "cage", people: ["butcher", "customer"], blade: true, feathers: true },
    },
    {
      kind: "clip",
      id: "6B",
      stageSlug: "end-of-life",
      hard: true,
      caption: "I call out. The man at the counter checks his phone.",
      placeholder: { env: "shop", pov: true, crowd: "cage", people: ["butcher", "customer"], feathers: true },
    },
    {
      kind: "clip",
      id: "6C",
      stageSlug: "end-of-life",
      hard: true,
      caption: "Then the hand comes for me.",
      placeholder: { env: "shop", pov: true, upsideDown: true, people: ["butcher"], blade: true },
    },
  ],
  ending: ["My whole life was forty-two days long.", "A chicken can live eight years."],
};
