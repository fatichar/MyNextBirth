import { NextRequest, NextResponse } from "next/server";
import { assignLife, JourneyError } from "@/lib/journey-service";
import { assignLifeSchema } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";
import { getServerEnv } from "@/lib/env";
import { getClientIp } from "@/lib/request-meta";
import { logger } from "@/lib/logger";
import type { Encounter, EscapeMoment } from "@/lib/content-types";

function serializeAssigned(assigned: {
  id: string;
  slug: string;
  title: string;
  summary: string;
  sex: string | null;
  industryOrUse: string | null;
  geographicHint: string | null;
  sensitivityNote: string | null;
  isDraftContent: boolean;
  earthType: string;
  species: { slug: string; name: string; category: string };
  products?: string[];
  stages: Array<{
    escape?: EscapeMoment | null;
    encounter?: Encounter | null;
    id: string;
    slug: string;
    title: string;
    sortOrder: number;
    description: string;
    textOnlyVersion: string | null;
    transcript: string | null;
    sensitivityNote: string | null;
    isIntense: boolean;
    media: Array<{
      id: string;
      provider: string;
      url: string;
      embedUrl: string | null;
      posterUrl: string | null;
      durationSec: number | null;
      altText: string | null;
      caption: string | null;
      attribution: string | null;
    }>;
    sources: Array<{
      id: string;
      title: string;
      publisher: string | null;
      url: string | null;
      publishedDate: string | null;
      accessDate: string | null;
      notes: string | null;
    }>;
  }>;
}) {
  return {
    id: assigned.id,
    slug: assigned.slug,
    title: assigned.title,
    summary: assigned.summary,
    sex: assigned.sex,
    industryOrUse: assigned.industryOrUse,
    geographicHint: assigned.geographicHint,
    sensitivityNote: assigned.sensitivityNote,
    isDraftContent: assigned.isDraftContent,
    earthType: assigned.earthType,
    species: {
      slug: assigned.species.slug,
      name: assigned.species.name,
      category: assigned.species.category,
    },
    products: assigned.products ?? [],
    stages: assigned.stages.map((s) => ({
      escape: s.escape ?? null,
      encounter: s.encounter ?? null,
      id: s.id,
      slug: s.slug,
      title: s.title,
      sortOrder: s.sortOrder,
      description: s.description,
      textOnlyVersion: s.textOnlyVersion,
      transcript: s.transcript,
      sensitivityNote: s.sensitivityNote,
      isIntense: s.isIntense,
      media: s.media.map((m) => ({
        id: m.id,
        provider: m.provider,
        url: m.url,
        embedUrl: m.embedUrl,
        posterUrl: m.posterUrl,
        durationSec: m.durationSec,
        altText: m.altText,
        caption: m.caption,
        attribution: m.attribution,
      })),
      sources: s.sources.map((src) => ({
        id: src.id,
        title: src.title,
        publisher: src.publisher,
        url: src.url,
        publishedDate: src.publishedDate,
        accessDate: src.accessDate,
        notes: src.notes,
      })),
    })),
  };
}

export async function POST(req: NextRequest) {
  const env = getServerEnv();
  const ip = getClientIp(req.headers);
  const rl = rateLimit(`assign:${ip ?? "anon"}`, {
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    max: env.RATE_LIMIT_MAX_REQUESTS,
  });
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = assignLifeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const { journey, assigned, alreadyAssigned } = await assignLife({
      publicId: parsed.data.journeyPublicId,
      lifestyle: parsed.data.lifestyle ?? null,
      clientEventId: parsed.data.clientEventId,
    });

    return NextResponse.json({
      alreadyAssigned,
      publicId: journey.publicId,
      initialEarth: journey.initialEarth,
      assigned: serializeAssigned(assigned),
    });
  } catch (e) {
    if (e instanceof JourneyError) {
      const status = e.code === "JOURNEY_NOT_FOUND" ? 404 : 400;
      return NextResponse.json({ error: e.message, code: e.code }, { status });
    }
    logger.error("assign_life_failed", {
      error: e instanceof Error ? e.message : "unknown",
    });
    return NextResponse.json({ error: "Failed to assign life" }, { status: 500 });
  }
}
