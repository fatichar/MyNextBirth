import type { ContentStage } from "@/lib/content-types";

export const farmedFishInteractions: Record<string, Pick<ContentStage, "escape" | "encounter">> = {
  "grow-out": {
    escape: {
      prompt:
        "You are one of tens of thousands of fish in a single net pen. A wild salmon would cross an ocean. Your world is a circle.",
      actions: [
        {
          label: "Swim down",
          outcome: "The net is below you too. Down is just another wall.",
        },
        {
          label: "Swim away from the others",
          outcome: "There is no away. Wherever you turn, there are fish, and then the net.",
        },
        {
          label: "Rub off the lice",
          outcome:
            "Sea lice feed on your skin. You rub against the net to get rid of them, until scales come away instead.",
        },
      ],
      aftermath: "You swim the same circle, with the same shoal, for two years.",
    },
  },
};
