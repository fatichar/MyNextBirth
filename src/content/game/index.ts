import type { AssignedLife } from "@/lib/client-api";
import { spriteForSpecies } from "@/components/game/sprites";
import type { GameLife, GameScene } from "./types";
import { dairyCowGame } from "./dairy-cow";
import { broilerGame } from "./broiler-chicken";
import { lambGame } from "./lamb";
import { farmedFishGame } from "./farmed-fish";

export const GAME_LIVES: GameLife[] = [dairyCowGame, broilerGame, lambGame, farmedFishGame];

const BY_SLUG = new Map(GAME_LIVES.map((g) => [g.slug, g]));

/** First one or two sentences: the game shows lines, not paragraphs. */
function shortLines(text: string): string[] {
  const sentences = text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return sentences.slice(0, 2);
}

/**
 * The scripted game for this life, or a gentle generic one built from its
 * stages (lives without a script, e.g. on the world without animal use).
 */
export function gameForLife(assigned: AssignedLife): GameLife {
  const scripted = BY_SLUG.get(assigned.slug);
  if (scripted) return scripted;

  const hero = spriteForSpecies(assigned.species.slug);
  const aquatic = hero === "fish";
  const free = assigned.earthType === "VEGAN";
  const stages = [...assigned.stages].sort((a, b) => a.sortOrder - b.sortOrder);
  const scenes: GameScene[] = stages.map((s, i) => ({
    id: s.slug,
    stageSlug: s.slug,
    env: aquatic ? "sea" : free ? "meadow" : "field",
    time: s.title,
    hero,
    heroScale: i < 2 ? 0.65 : 1,
    lines: shortLines(s.description),
    actions: free
      ? [
          { label: hero === "fish" ? "Swim" : hero === "bird" ? "Fly" : "Run", move: "run", outcome: "Nothing stops me." },
          { label: "Rest", move: "rest", outcome: "I rest where I like, as long as I like." },
        ]
      : undefined,
  }));
  return {
    slug: assigned.slug,
    name: assigned.species.name,
    scenes,
    ending: free ? ["My life was my own.", "That's all any of us want."] : ["That was my life."],
  };
}

/** What the consumer at the fence is eating: the product the viewer eats most. */
export function pickOrder(
  consumer: { orders: Partial<Record<string, string>>; defaultOrder: string },
  products: readonly string[],
  consumption: Partial<Record<string, number>> | null
): string {
  const orders = consumer.orders;
  const ranked = products
    .filter((p) => (consumption?.[p] ?? 0) > 0 && orders[p])
    .sort((a, b) => (consumption?.[b] ?? 0) - (consumption?.[a] ?? 0));
  const first = ranked[0];
  return first ? orders[first]! : consumer.defaultOrder;
}
