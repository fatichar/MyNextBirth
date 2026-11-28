import type { EarthType, MediaProvider } from "@prisma/client";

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
  stages: ContentStage[];
};

export type ContentSpecies = {
  slug: string;
  name: string;
  description: string;
  category: string;
};

export const EARTH_LABELS: Record<EarthType, string> = {
  EXISTING: "Existing Earth",
  VEGAN: "Vegan Earth",
};

export const EARTH_DESCRIPTIONS: Record<EarthType, string> = {
  EXISTING:
    "The world as it currently exists — with its familiar societies, food systems, industries, and relationships with animals.",
  VEGAN:
    "A world where humans do not use animals for any purpose - food, clothing, entertainment, transport, or research.",
};
