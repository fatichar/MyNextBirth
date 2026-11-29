import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { lifeProfiles } from "@/content/life-profiles";
import { chickenFilm, filmForLife, stepsFor } from "@/content/film";

const clips = chickenFilm.steps.filter((s) => s.kind === "clip");

describe("chicken film", () => {
  it("is the film for the broiler chicken life", () => {
    expect(filmForLife("existing-broiler-chicken")).toBe(chickenFilm);
    expect(filmForLife("existing-dairy-cow")).toBeNull();
  });

  it("clip IDs are unique and every one is in the shot list", () => {
    const ids = clips.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    const shotList = readFileSync(join(__dirname, "../../docs/chicken-film/SHOT_LIST.md"), "utf8");
    for (const id of ids) expect(shotList, id).toContain(`**${id}**`);
  });

  it("clips point at real stages", () => {
    const stages = new Set(lifeProfiles.find((p) => p.slug === chickenFilm.slug)!.stages.map((s) => s.slug));
    for (const c of clips) expect(stages.has(c.stageSlug), c.id).toBe(true);
  });

  it("every game is played over a clip's last frame, and the film goes on after it", () => {
    for (const variant of [true, false]) {
      const steps = stepsFor(chickenFilm, variant);
      steps.forEach((s, i) => {
        if (s.kind !== "game") return;
        expect(steps[i - 1]?.kind, s.id).toBe("clip");
        expect(steps[i + 1]?.kind, s.id).toBe("clip");
      });
    }
  });

  it("has the three playable moments: make room, walk to the door, push the cage door", () => {
    const games = chickenFilm.steps.filter((s) => s.kind === "game").map((s) => (s.kind === "game" ? s.game : null));
    expect(games).toEqual(["crowd", "walk", "cage"]);
  });

  it("drops the people at the fence outside the encounter variant", () => {
    expect(stepsFor(chickenFilm, true).length - stepsFor(chickenFilm, false).length).toBe(2);
  });

  it("follows the bird to the end: the shop and the counter", () => {
    const ids = clips.map((c) => c.id);
    expect(ids).toEqual(expect.arrayContaining(["5A", "5B", "6A", "6C"]));
    expect(clips.at(-1)!.hard).toBe(true);
  });

  it("has no tap-to-continue prompts left", () => {
    expect(chickenFilm.steps.every((s) => s.kind === "clip" || s.kind === "game")).toBe(true);
  });
});
