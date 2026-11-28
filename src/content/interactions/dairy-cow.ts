import type { ContentStage } from "@/lib/content-types";

export const dairyCowInteractions: Record<string, Pick<ContentStage, "escape" | "encounter">> = {
  infancy: {
    escape: {
      prompt:
        "You are three days old. Your mother's call carries across the yard, and you know it is hers. Between you: a plastic hutch, a wire pen, and most of a barn.",
      actions: [
        {
          label: "Call back to her",
          outcome:
            "You bawl until your voice cracks. She answers, again and again, from the other side of the barn. Nobody opens a gate.",
        },
        {
          label: "Push against the pen",
          outcome:
            "The wire flexes and springs back. The pen was built for calves stronger than you, and for calves stronger than them.",
        },
        {
          label: "Look for her milk",
          outcome:
            "You suck at the edge of the bucket, at a worker's fingers, at the ear of the calf next door. Milk comes on a schedule, through a rubber teat on a bucket.",
        },
      ],
      aftermath:
        "After a few days the calling from across the barn stops. Hers first. Then yours.",
    },
  },
  "end-of-life": {
    encounter: {
      setting:
        "You are five years old — a quarter of a cow's natural life — and your milk has slowed. The truck stops in a queue at the slaughterhouse gate. Through the slats you can see a road, a burger place, and a few people with signs.",
      activist: {
        arrival:
          "A woman in a raincoat walks along the side of the truck, looking at each face through the gaps. She comes here every week.",
        act: "When she reaches you, she holds a bottle of water up to the slats. The water is cold. It is the first thing anyone has given you since dawn.",
        line: "I'm sorry. I'm so sorry.",
      },
      consumer: {
        arrival:
          "A man crosses from the burger place with {order}, curious about the signs. He's friendly. He nods to the woman.",
        lines: [
          { justification: "nice", text: "Honestly? I could never give up cheese. Life's too short." },
          { justification: "normal", text: "Everyone eats this. My whole family, everyone at work. It's just normal." },
          { justification: "necessary", text: "And you need the calcium. That's what they always told us." },
        ],
        orders: {
          dairy: "a milkshake and a cheese toastie",
          beef: "a cheeseburger",
        },
        defaultOrder: "a milky coffee",
      },
      voice: {
        label: "Make a sound",
        outcome:
          "You low, softly. The woman answers you. The man smiles — “She's saying thanks for the water” — and takes a photo.",
      },
      closing:
        "The gate opens and the truck moves forward. She stays at the fence until she can't see you. He finishes his {order} on the walk back.",
    },
  },
};
