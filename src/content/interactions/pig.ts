import type { ContentStage } from "@/lib/content-types";

export const pigInteractions: Record<string, Pick<ContentStage, "escape" | "encounter">> = {
  growth: {
    escape: {
      prompt:
        "You are as curious as a three-year-old child, and you want to do what pigs do: root, explore, find somewhere clean to lie. The pen is concrete slats, shared with eleven others.",
      actions: [
        {
          label: "Dig with your snout",
          outcome:
            "Your snout scrapes slatted concrete. Under the slats there is nothing to find — only the slurry pit, and the smell rising from it.",
        },
        {
          label: "Find your own space",
          outcome:
            "Every direction ends in another pig or a wall within two body-lengths. Someone bites your tail. You bite someone's back.",
        },
        {
          label: "Chew the chain",
          outcome:
            "A chain hangs from the ceiling, the pen's one toy. You chew it. It tastes of every pig that came before you.",
        },
      ],
      aftermath:
        "In a week you have learned every inch of the pen, the way you would have learned a forest. There are five more months to go.",
    },
  },
  "end-of-life": {
    encounter: {
      setting:
        "You are six months old. It is a hot morning, and the truck has been parked outside the plant for an hour. Through the slats you can see a strip of pavement and a few people who are not workers.",
      activist: {
        arrival:
          "A young man with a water bottle in each hand moves along the truck. He has to stand on tiptoe to see in.",
        act: "He pours water through the gap, carefully, so it runs where your mouth can reach it. You drink as fast as you can. So does the pig pressed against you.",
        line: "Hey. Hey, I see you.",
      },
      consumer: {
        arrival:
          "A woman waiting at the crossing is eating {order}. She looks at the truck, then at him, and laughs a little — not unkindly.",
        lines: [
          { justification: "nice", text: "I know, I know. But bacon, though. I'd miss it too much." },
          { justification: "natural", text: "Pigs have always been farmed, haven't they? That's what they're here for." },
          { justification: "necessary", text: "And you need your protein. I train five days a week." },
        ],
        orders: {
          pork: "a bacon roll",
          chicken: "a chicken wrap",
          beef: "a burger",
        },
        defaultOrder: "a sausage roll",
      },
      voice: {
        label: "Squeal",
        outcome:
          "You squeal. Sixty other pigs are squealing. Your voice is one of them, and then it isn't anyone's in particular.",
      },
      closing:
        "The truck pulls into the plant. He puts his hand flat against his chest and doesn't move. The lights change, and she crosses, finishing her {order}.",
    },
  },
};
