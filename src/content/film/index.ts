import type { Film, FilmClip, FilmStep } from "./types";
import { chickenFilm } from "./chicken";

const FILMS = new Map<string, Film>([[chickenFilm.slug, chickenFilm]]);

/** The interactive film for a life, if one exists. */
export function filmForLife(slug: string): Film | null {
  return FILMS.get(slug) ?? null;
}

/** Steps for this viewer: encounter clips only in the encounter variant. */
export function stepsFor(film: Film, showEncounter: boolean): FilmStep[] {
  return film.steps.filter((s) => s.kind !== "clip" || !s.encounter || showEncounter);
}

export function clipUrl(film: Film, clip: FilmClip): string {
  return `/film/${film.folder}/${clip.id}.mp4`;
}

export { chickenFilm };
export type { Film, FilmClip, FilmStep };
