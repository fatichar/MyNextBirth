import type { GameLife } from "./types";

export const farmedFishGame: GameLife = {
  slug: "existing-farmed-fish",
  name: "Salmon",
  scenes: [
    {
      id: "hatch",
      stageSlug: "hatching",
      env: "tank",
      time: "Day 1",
      hero: "fish",
      heroScale: 0.45,
      crowd: { kind: "fish", count: 18 },
      lines: ["I hatch in a tank under bright lights. Thousands of us.", "My parents were squeezed for eggs and milt by hand."],
    },
    {
      id: "circle",
      stageSlug: "grow-out",
      env: "netpen",
      time: "Year 1",
      hero: "fish",
      heroScale: 0.8,
      crowd: { kind: "fish", count: 16 },
      lines: ["A wild salmon would cross an ocean.", "My world is a circle of net."],
      actions: [
        { label: "Swim down", move: "dive", outcome: "The net is below me too. Down is just another wall." },
        { label: "Swim away", move: "run", outcome: "There is no away. Fish, then net, then fish." },
        {
          label: "Rub off the lice",
          move: "push",
          outcome: "Sea lice eat my skin. I rub against the net until scales come off instead.",
        },
      ],
      aftermath: "The same circle, the same shoal, for two years.",
    },
    {
      id: "hungry",
      stageSlug: "grow-out",
      env: "netpen",
      time: "Year 2",
      hero: "fish",
      heroScale: 0.9,
      crowd: { kind: "fish", count: 20 },
      lines: ["They stop feeding us. For days. To empty our guts.", "Everyone is so hungry."],
    },
    {
      id: "lift",
      stageSlug: "slaughter",
      env: "netpen",
      time: "Year 2",
      hero: "fish",
      heroScale: 0.9,
      crowd: { kind: "fish", count: 28 },
      hard: true,
      lines: ["The net lifts. The circle gets smaller and smaller.", "Then air. I can't breathe air."],
      actions: [
        { label: "Fight", move: "jump", outcome: "I thrash against a thousand bodies. A pump pulls us up a pipe." },
        { label: "Dive", move: "dive", outcome: "There is no deep left. Only fish." },
      ],
    },
  ],
  ending: ["Fish feel pain. No one hears it.", "I was two years old."],
};
