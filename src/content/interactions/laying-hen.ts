import type { ContentStage } from "@/lib/content-types";

export const layingHenInteractions: Record<string, Pick<ContentStage, "escape" | "encounter">> = {
  growth: {
    escape: {
      prompt:
        "Every instinct you have is clear: find a hidden, quiet place to lay. Bathe in dust. Stretch. In a cage, each hen has about the floor space of a sheet of paper.",
      actions: [
        {
          label: "Find somewhere to nest",
          outcome: "Wire floor. Wire walls. Four other hens. There is nowhere hidden, and nowhere quiet.",
        },
        {
          label: "Dust-bathe",
          outcome:
            "You go through the whole ritual — the scratching, the fluffing, the rolling — on bare wire. There is no dust. Your body does it anyway.",
        },
        {
          label: "Spread your wings",
          outcome: "Your wingtips hit the wire before your wings are halfway open.",
        },
      ],
      aftermath:
        "You lay an egg almost every day. It rolls down the sloped floor and away on a belt before you can turn round to look at it.",
    },
  },
  "end-of-life": {
    encounter: {
      setting:
        "You are eighteen months old, and your laying has slowed. Your feathers are thin and your bones break easily. The catching crew came last night. Now the truck is waiting at the plant gate.",
      activist: {
        arrival: "A man with a thermos and a torch walks along the crates, looking for any bird he can reach.",
        act: "He finds you at the edge of a crate, where a gap lets him in. He tips a capful of water and holds it to your beak until you drink.",
        line: "There you go. There you go.",
      },
      consumer: {
        arrival: "A woman from the office across the road comes out to see what's going on, still holding {order}.",
        lines: [
          { justification: "nice", text: "But eggs don't kill anyone, do they? She was laying them anyway." },
          { justification: "natural", text: "Hens just lay eggs. That's what they do." },
          { justification: "normal", text: "I buy free-range, though. They're properly looked after." },
        ],
        orders: {
          eggs: "an egg sandwich",
          dairy: "a slice of cake",
          chicken: "a chicken salad",
        },
        defaultOrder: "a slice of cake",
      },
      voice: {
        label: "Cluck",
        outcome: "You make a small sound. Only he hears it.",
      },
      closing:
        "The truck moves on. A hen can live for eight years; you lived for one and a half. She finishes her {order} at her desk.",
    },
  },
};
