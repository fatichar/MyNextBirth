import type { ProductId } from "@/content/products";
import type { SpriteKind } from "@/components/game/sprites";

/**
 * A life told as a short game: one scene per moment, first person, few words.
 * Scenes link to DB life stages by `stageSlug` so stage-open analytics keep working.
 */

/** The world a scene is drawn in. Each has its own art, light and barrier. */
export type SceneEnv =
  | "womb"
  | "barn"
  | "hutch"
  | "parlour"
  | "hatchery"
  | "shed"
  | "field"
  | "truck"
  | "gate"
  | "tank"
  | "netpen"
  | "meadow"
  | "sea"
  | "shop";

/** How the hero animates when the player tries an action. */
export type Move =
  | "run" // toward the barrier, bump, recoil
  | "push" // shove the barrier a few times
  | "call" // sound rings; the one beyond the barrier answers
  | "jump" // leap up, come down
  | "dive" // down, hit the net
  | "rest" // lie down
  | "turn"; // the other way, into the crowd

export type GameAction = { label: string; move: Move; outcome: string };

export type GameEncounter = {
  /** prop: what the act looks like in the scene. */
  activist: { arrive: string; act: string; says: string; prop: "water" | "phone" };
  consumer: {
    arrive: string;
    /** Spoken lines. {order} is replaced with what they are eating. */
    says: string[];
    orders: Partial<Record<ProductId, string>>;
    defaultOrder: string;
  };
  voice: { label: string; outcome: string };
  closing: string;
};

export type GameScene = {
  id: string;
  stageSlug: string;
  env: SceneEnv;
  /** HUD clock: "Day 3", "Year 5". */
  time: string;
  hero: SpriteKind;
  /** 1 = adult size. Babies are smaller. */
  heroScale?: number;
  crowd?: { kind: SpriteKind; count: number };
  /** Someone the hero loves, on the far side of the barrier. */
  beyond?: { kind: SpriteKind; scale?: number };
  /** First person, present tense. Two lines, rarely three. */
  lines: string[];
  actions?: GameAction[];
  /** Shown once the player has tried something. */
  aftermath?: string;
  /** Activist / consumer at the fence (A/B: only for the encounter variant). */
  encounter?: GameEncounter;
  /** Distressing moment. Nothing is drawn graphically; this only marks the HUD. */
  hard?: boolean;
};

export type GameLife = {
  slug: string;
  /** Short name for the HUD: "Calf", "Chicken". */
  name: string;
  scenes: GameScene[];
  /** Typed on black after the last scene. */
  ending: string[];
};
