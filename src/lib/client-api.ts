export type AssignedLife = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  sex: string | null;
  industryOrUse: string | null;
  geographicHint: string | null;
  sensitivityNote: string | null;
  isDraftContent: boolean;
  earthType: "EXISTING" | "VEGAN";
  species: { slug: string; name: string; category: string };
  stages: LifeStageDto[];
};

export type LifeStageDto = {
  id: string;
  slug: string;
  title: string;
  sortOrder: number;
  description: string;
  textOnlyVersion: string | null;
  transcript: string | null;
  sensitivityNote: string | null;
  isIntense: boolean;
  media: MediaDto[];
  sources: SourceDto[];
};

export type MediaDto = {
  id: string;
  provider: string;
  url: string;
  embedUrl: string | null;
  posterUrl: string | null;
  durationSec: number | null;
  altText: string | null;
  caption: string | null;
  attribution: string | null;
};

export type SourceDto = {
  id: string;
  title: string;
  publisher: string | null;
  url: string | null;
  publishedDate: string | null;
  accessDate: string | null;
  notes: string | null;
};

function newClientEventId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      typeof data.error === "string" ? data.error : `Request failed (${res.status})`
    );
  }
  return data as T;
}

export async function apiStartJourney(params: {
  referrer?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  utmContent?: string | null;
  utmTerm?: string | null;
  dnt?: boolean;
  deviceClass?: "mobile" | "tablet" | "desktop" | null;
}) {
  return postJson<{ publicId: string; status: string; startedAt: string }>(
    "/api/journey/start",
    params
  );
}

export async function apiChooseEarth(params: {
  journeyPublicId: string;
  earth: "EXISTING" | "VEGAN";
  timeToChooseMs?: number;
}) {
  return postJson<{
    alreadyChosen: boolean;
    needsLifestyle: boolean;
    publicId: string;
    initialEarth: string;
    assigned: { id: string; slug: string; title: string } | null;
  }>("/api/journey/choose-earth", {
    ...params,
    clientEventId: newClientEventId(),
  });
}

export type LifestyleAnswersDto = {
  diet: string[];
  materials: string[];
  entertainment: string[];
  animalTesting: string[];
  companionAnimals: string[];
};

export async function apiAssignLife(params: {
  journeyPublicId: string;
  lifestyle?: LifestyleAnswersDto;
}) {
  return postJson<{
    alreadyAssigned: boolean;
    publicId: string;
    initialEarth: string;
    assigned: AssignedLife;
  }>("/api/journey/assign", {
    ...params,
    clientEventId: newClientEventId(),
  });
}

export async function apiFinalChoice(params: {
  journeyPublicId: string;
  earth: "EXISTING" | "VEGAN";
  timeToChooseMs?: number;
  totalDurationMs?: number;
}) {
  return postJson<{
    alreadyCompleted: boolean;
    result: {
      publicId: string;
      initialEarth: string;
      finalEarth: string;
      choiceChanged: boolean;
      assigned: {
        title: string;
        summary: string;
        speciesName: string;
        industryOrUse: string | null;
        earthType: string;
      } | null;
    };
    aggregates: {
      initialChoice: { existing: number; vegan: number; existingPct: number; veganPct: number };
      finalChoice: { existing: number; vegan: number; existingPct: number; veganPct: number };
      movement: {
        retained: number;
        retainedPct: number;
        existingToVegan: number;
        existingToVeganPct: number;
        veganToExisting: number;
        veganToExistingPct: number;
      };
      totals: {
        journeysStarted: number;
        journeysCompleted: number;
        completionRate: number;
      };
      disclaimer: string;
    };
  }>("/api/journey/final-choice", {
    ...params,
    clientEventId: newClientEventId(),
  });
}

export async function apiOpenStage(journeyPublicId: string, lifeStageId: string) {
  return postJson<{ ok: boolean }>("/api/journey/stage", {
    journeyPublicId,
    lifeStageId,
    clientEventId: newClientEventId(),
  });
}

export async function apiWatchSummary(params: {
  journeyPublicId: string;
  lifeStageId: string;
  mediaAssetId?: string | null;
  deltaWatchedSeconds?: number;
  maxPercent?: number;
  event?: "started" | "paused" | "completed" | "skipped" | "replayed" | "text_only";
}) {
  return postJson<{ ok: boolean }>("/api/journey/watch", {
    ...params,
    clientEventId: newClientEventId(),
  });
}

export function parseUtmFromSearch(search: string) {
  const params = new URLSearchParams(search);
  return {
    utmSource: params.get("utm_source"),
    utmMedium: params.get("utm_medium"),
    utmCampaign: params.get("utm_campaign"),
    utmContent: params.get("utm_content"),
    utmTerm: params.get("utm_term"),
  };
}

const STORAGE_KEY = "mnb_journey_public_id";

export function persistJourneyId(publicId: string) {
  try {
    localStorage.setItem(STORAGE_KEY, publicId);
  } catch {
    /* ignore */
  }
}

export function loadJourneyId(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function clearJourneyId() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}
