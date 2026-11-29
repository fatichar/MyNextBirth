import type { EarthType, MediaProvider } from "@prisma/client";
import type { ProductId } from "@/content/products";

export type ContentSource = {
  title: string;
  publisher?: string;
  url?: string;
  publishedDate?: string;
  accessDate?: string;
  notes?: string;
};

export type ContentMedia = {
  provider: MediaProvider;
  url: string;
  embedUrl?: string;
  posterUrl?: string;
  durationSec?: number;
  altText?: string;
  caption?: string;
  attribution?: string;
};

/** One thing the viewer, as the animal, can try. It never works. */
export type EscapeAction = {
  label: string;
  /** What happens when you try. */
  outcome: string;
};

/** An interactive moment where the viewer tries to get away. */
export type EscapeMoment = {
  /** Sets up the moment, second person. */
  prompt: string;
  actions: EscapeAction[];
  /** Shown after the viewer stops trying or runs out of options. */
  aftermath: string;
};

/** The four common justifications (Piazza et al., 2015). */
export type Justification = "natural" | "normal" | "necessary" | "nice";

/**
 * A person who cares and a person who eats the product meet near the animal.
 * The consumer is ordinary and friendly, never a caricature: the gap speaks for itself.
 */
export type Encounter = {
  /** Where and when, from the animal's point of view. */
  setting: string;
  activist: {
    /** How they arrive and what they notice. */
    arrival: string;
    /** One small, concrete act of care. */
    act: string;
    /** Something quiet they say. Optional. */
    line?: string;
  };
  consumer: {
    arrival: string;
    /** Placeholders: {order} = what they are eating, from the viewer's own answers. */
    lines: { justification: Justification; text: string }[];
    /** What the consumer is eating, by product. First product the viewer eats wins. */
    orders: Partial<Record<ProductId, string>>;
    /** Fallback when the viewer eats none of the profile's products. */
    defaultOrder: string;
  };
  /** Viewer tries to respond, as the animal. */
  voice: { label: string; outcome: string };
  /** What the animal is left with. */
  closing: string;
};

export type ContentStage = {
  slug: string;
  title: string;
  sortOrder: number;
  description: string;
  textOnlyVersion?: string;
  transcript?: string;
  sensitivityNote?: string;
  isIntense?: boolean;
  media?: ContentMedia[];
  sources?: ContentSource[];
  escape?: EscapeMoment;
  encounter?: Encounter;
};

export type ContentLifeProfile = {
  slug: string;
  speciesSlug: string;
  earthType: EarthType;
  title: string;
  summary: string;
  sex?: string;
  industryOrUse?: string;
  geographicHint?: string;
  weight: number;
  sensitivityNote?: string;
  isDraftContent?: boolean;
  /** Tags matched against lifestyle MCQ answers (Existing Earth) */
  relevanceTags?: string[];
  /** Only used when no lifestyle-matched profile remains */
  isFallback?: boolean;
  /**
   * false = never assigned (content kept for later). Defaults to true.
   * Source of truth for which lives are live; no DB change needed.
   */
  active?: boolean;
  /** Products whose consumption creates this life (shown as the causal link). */
  products?: ProductId[];
  /** Bump when the narrative changes materially, so analytics can compare versions. */
  contentVersion?: number;
  stages: ContentStage[];
};

export type ContentSpecies = {
  slug: string;
  name: string;
  description: string;
  category: string;
};

export const EARTH_LABELS: Record<EarthType, string> = {
  EXISTING: "The world as it is",
  VEGAN: "A world where humans don’t use animals",
};

export const EARTH_DESCRIPTIONS: Record<EarthType, string> = {
  EXISTING:
    "Farms, fishing boats, supermarkets. Everything you know.",
  VEGAN:
    "No farms, no cages, no nets. Animals live their own lives.",
};

/** "Illustration cue:" paragraphs are art direction for illustrators, never shown to viewers. */
export function stripIllustrationCues(text: string): string {
  return text
    .split(/\n{2,}/)
    .filter((para) => !/^\s*Illustration cue:/i.test(para))
    .join("\n\n")
    .trim();
}
