/**
 * Narrative content is authored in src/content/life-profiles.ts (source of truth).
 * Database rows hold stable IDs, weights, enabled flags, and analytics FKs.
 * When serving journeys, we overlay source text onto DB profiles by slug.
 */
import {
  lifeProfiles,
  species as contentSpecies,
} from "@/content/life-profiles";
import {
  stripIllustrationCues,
  type ContentLifeProfile,
  type ContentStage,
} from "@/lib/content-types";
import type { ProductId } from "@/content/products";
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

const MEAT_BY_SPECIES: Record<string, ProductId[]> = {
  chicken: ["chicken"],
  pig: ["pork"],
  sheep: ["lamb"],
  goat: ["lamb"],
  cattle: ["beef"],
};

/**
 * Products whose consumption creates this life — explicit in content, or
 * derived from relevance tags. Used to show the viewer the causal link.
 */
export function productsForProfile(p: ContentLifeProfile): ProductId[] {
  if (p.products) return p.products;
  const tags = new Set(p.relevanceTags ?? []);
  const out = new Set<ProductId>();
  if (tags.has("diet.dairy") || tags.has("labor.dairy")) out.add("dairy");
  if (tags.has("diet.eggs")) out.add("eggs");
  if (tags.has("diet.fish") || tags.has("labor.fishing")) {
    out.add("fish");
    out.add("shrimp");
  }
  if (tags.has("labor.poultry")) {
    out.add("chicken");
    out.add("eggs");
  }
  if (tags.has("diet.meat") || tags.has("labor.slaughter") || tags.has("labor.butcher")) {
    for (const m of MEAT_BY_SPECIES[p.speciesSlug] ?? ["chicken", "pork", "beef", "lamb"]) {
      out.add(m);
    }
  }
  return Array.from(out);
}

export function getContentProfile(slug: string): ContentLifeProfile | undefined {
  return profileBySlug.get(slug);
}

/** Lives marked `active: false` in content are never assigned. Unknown slugs stay active. */
export function isProfileActive(slug: string): boolean {
  return profileBySlug.get(slug)?.active !== false;
}

/**
 * Existing Earth: the chance of each life is proportional to the viewer's weekly
 * servings of the products that create it, so 11 dairy + 2 chicken mostly gives
 * the dairy cow. Returns null when nothing they eat maps to an active life.
 */
export function consumptionWeights(
  slugs: string[],
  consumption: Partial<Record<ProductId, number>> | null | undefined
): Map<string, number> | null {
  if (!consumption) return null;
  const weights = new Map<string, number>();
  for (const slug of slugs) {
    const content = profileBySlug.get(slug);
    if (!content) continue;
    const w = productsForProfile(content).reduce(
      (sum, id) => sum + Math.max(0, Number(consumption[id] ?? 0) || 0),
      0
    );
    if (w > 0) weights.set(slug, w);
  }
  return weights.size > 0 ? weights : null;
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
      description: stripIllustrationCues(cs.description),
      textOnlyVersion: cs.textOnlyVersion ?? null,
      escape: cs.escape ?? null,
      encounter: cs.encounter ?? null,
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
    products: productsForProfile(content),
    contentVersion: content.contentVersion ?? 1,
    stages: stages.sort((a, b) => a.sortOrder - b.sortOrder),
  };
}
