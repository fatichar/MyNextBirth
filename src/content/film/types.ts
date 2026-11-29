import type { SceneEnv } from "@/content/game/types";
import type { SpriteKind } from "@/components/game/sprites";

/**
 * An interactive film: video clips played back to back, broken by a few short
 * first-person games where the viewer controls the animal. Clip files live at /film/<slug>/<id>.mp4; a missing file plays a
 * placeholder scene instead, so the film works before every clip is generated.
 */
export type FilmClip = {
  kind: "clip";
  /** Shot-list ID, also the file name: "2C" → /film/chicken/2C.mp4 */
  id: string;
  caption: string;
  /** Life stage this clip belongs to (stage-open analytics). */
  stageSlug: string;
  /** Shown big over the start of the clip when a new moment begins. */
  chapter?: string;
  /** Only in the A/B "encounter" variant. */
  encounter?: boolean;
  /** Distressing moment: marked in the HUD. */
  hard?: boolean;
  /** Placeholder art until the video (or a still image) exists. Drawn to match the caption. */
  placeholder: {
    env: SceneEnv;
    hero?: SpriteKind;
    heroScale?: number;
    /** First person: the hero isn't drawn; its beak shows at the bottom. */
    pov?: boolean;
    heroLying?: boolean;
    /** hall: a floor packed to the far wall · belts: hatchery conveyors · crates: stacked transport crates · cage: a shop's wire cage */
    crowd?: "hall" | "belts" | "crates" | "cage";
    crowdKind?: SpriteKind;
    /** A bird lying still next to the hero. */
    neighbour?: boolean;
    people?: ("worker" | "woman" | "customer" | "butcher")[];
    /** Held upside down by the legs: the whole picture is inverted. */
    upsideDown?: boolean;
    /** Feathers drifting down. */
    feathers?: boolean;
    /** The butcher's blade, raised. */
    blade?: boolean;
    /** Night: lights down, blue. */
    dark?: boolean;
  };
};

/**
 * A short first-person game played over the paused film (the previous clip's last
 * frame). The viewer controls the bird; the game ends by its own logic, and if the viewer
 * does nothing the bird's body decides for them.
 *
 * - crowd: birds press in from both sides; peck left or right to make room. They keep coming.
 * - walk: each tap is a step toward the door. Legs tire and give way.
 * - cage: push against the cage door. The wire flexes; each push is weaker.
 */
export type FilmGame = {
  kind: "game";
  id: string;
  game: "crowd" | "walk" | "cage";
  /** Life stage it belongs to (analytics). */
  stageSlug: string;
  /**
   * First-person backdrop while the previous clip has no video or still yet. Once it
   * does, the game plays over that clip's last frame.
   */
  backdrop?: FilmClip["placeholder"];
};

export type FilmStep = FilmClip | FilmGame;

export type Film = {
  slug: string;
  /** Folder under /public/film */
  folder: string;
  name: string;
  steps: FilmStep[];
  /** Typed on black after the last clip. */
  ending: string[];
};
