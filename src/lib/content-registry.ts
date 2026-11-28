/**
 * Narrative content is authored in src/content/life-profiles.ts (source of truth).
 * Database rows hold stable IDs, weights, enabled flags, and analytics FKs.
 * When serving journeys, we overlay source text onto DB profiles by slug.
 */
import {
  lifeProfiles,
  species as contentSpecies,
} from "@/content/life-profiles";
import type { ContentLifeProfile, ContentStage } from "@/lib/content-types";
import type { LifeProfileFull } from "@/lib/journey-service";

const profileBySlug = new Map<string, ContentLifeProfile>(
  lifeProfiles.map((p) => [p.slug, p])
);

const stageByProfileAndSlug = new Map<string, ContentStage>();
for (const p of lifeProfiles) {
  for (const s of p.stages) {
    stageByProfileAndSlug.set(`${p.slug}::${s.slug}`, s);
  }
}

export function getContentProfile(slug: string): ContentLifeProfile | undefined {
  return profileBySlug.get(slug);
}

export function listContentProfiles(): ContentLifeProfile[] {
  return lifeProfiles;
}

export function listContentSpecies() {
  return contentSpecies;
}

/**
 * Replace narrative fields from source files so stale DB seed text never ships.
 * Keeps DB ids (needed for analytics / stage open events).
 */
export function hydrateLifeProfileFromSource(
  profile: LifeProfileFull
): LifeProfileFull {
  const content = profileBySlug.get(profile.slug);
  if (!content) return profile;

  const stages = profile.stages.map((stage) => {
    const cs = stageByProfileAndSlug.get(`${profile.slug}::${stage.slug}`);
    if (!cs) return stage;

    const media = stage.media.map((m, i) => {
      const cm = cs.media?.[i];
      if (!cm) return m;
      return {
        ...m,
        altText: cm.altText ?? m.altText,
        caption: cm.caption ?? m.caption,
        attribution: cm.attribution ?? m.attribution,
        url: cm.url || m.url,
        embedUrl: cm.embedUrl ?? m.embedUrl,
        posterUrl: cm.posterUrl ?? m.posterUrl,
        provider: cm.provider ?? m.provider,
      };
    });

    const sources =
      cs.sources && cs.sources.length > 0
        ? cs.sources.map((src, i) => ({
            id: stage.sources[i]?.id ?? `src-${stage.id}-${i}`,
            lifeStageId: stage.id,
            title: src.title,
            publisher: src.publisher ?? null,
            url: src.url ?? null,
            publishedDate: src.publishedDate ?? null,
            accessDate: src.accessDate ?? null,
            notes: src.notes ?? null,
            sortOrder: i,
          }))
        : stage.sources;

    return {
      ...stage,
      title: cs.title,
      sortOrder: cs.sortOrder,
      description: cs.description,
      textOnlyVersion: cs.textOnlyVersion ?? null,
      transcript: cs.transcript ?? null,
      sensitivityNote: null,
      isIntense: cs.isIntense ?? stage.isIntense,
      media,
      sources,
    };
  });

  // Include any stages present in source but missing from DB (slug-only content edits)
  const existingSlugs = new Set(stages.map((s) => s.slug));
  for (const cs of content.stages) {
    if (existingSlugs.has(cs.slug)) continue;
    // Cannot invent DB ids for analytics — skip until re-seed
  }

  return {
    ...profile,
    title: content.title,
    summary: content.summary,
    sex: content.sex ?? profile.sex,
    industryOrUse: content.industryOrUse ?? profile.industryOrUse,
    geographicHint: content.geographicHint ?? profile.geographicHint,
    sensitivityNote: null,
    isDraftContent: false,
    stages: stages.sort((a, b) => a.sortOrder - b.sortOrder),
  };
}
