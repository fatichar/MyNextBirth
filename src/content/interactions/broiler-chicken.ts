import type { ContentStage } from "@/lib/content-types";

export const broilerInteractions: Record<string, Pick<ContentStage, "escape" | "encounter">> = {
  growth: {
    escape: {
      prompt:
        "You are four weeks old, still a baby by any natural measure, and your body is already too heavy for your legs. The shed holds about twenty thousand birds. The door is at the far end.",
      actions: [
        {
          label: "Walk to the door",
          outcome:
            "You manage six steps before you have to sit. The door is a hundred metres away, through twenty thousand birds.",
        },
        {
          label: "Get up to the feeder",
          outcome:
            "The feeder is close. Getting up is what takes everything. You rest in the litter instead; it is wet, and the ammonia stings.",
        },
        {
          label: "Stretch your wings",
          outcome: "There isn't room. One wingbeat touches four other birds.",
        },
      ],
      aftermath:
        "You will reach slaughter weight at about six weeks old. You will never have seen the sky.",
    },
  },
  "end-of-life": {
    encounter: {
      setting:
        "Crates, stacked ten high on a truck, waiting at the plant gate at dawn. You are in one of them, with seven others. Through the plastic you can see a road.",
      activist: {
        arrival:
          "A woman walks the length of the truck slowly. She can't reach you: the crates are stacked too high and packed too tight.",
        act: "So she does the only thing she can. She holds up her phone and films your crate, carefully, for a long time, so that someone, somewhere, will see you.",
        line: "Someone will know you were here.",
      },
      consumer: {
        arrival: "A delivery driver on his break leans on his van nearby, eating {order}. He watches her for a while.",
        lines: [
          { justification: "normal", text: "It's just chicken, love. It's the most normal food there is." },
          { justification: "necessary", text: "It's the healthy option, isn't it? Lean protein." },
          { justification: "nice", text: "And it's cheap. Who can afford anything else right now?" },
        ],
        orders: {
          chicken: "a chicken wrap",
          eggs: "an egg muffin",
        },
        defaultOrder: "a chicken sandwich",
      },
      voice: {
        label: "Call out",
        outcome: "You peep. Thousands of birds are peeping. No one sound is yours.",
      },
      closing:
        "The truck moves through the gate. Your whole life has been forty-two days long. He screws up the wrapper from his {order} and gets back in his van.",
    },
  },
};
