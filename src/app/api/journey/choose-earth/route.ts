import { NextRequest, NextResponse } from "next/server";
import { chooseEarth, JourneyError } from "@/lib/journey-service";
import { earthChoiceSchema } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";
import { getServerEnv } from "@/lib/env";
import { getClientIp } from "@/lib/request-meta";
import { logger } from "@/lib/logger";

export async function POST(req: NextRequest) {
  const env = getServerEnv();
  const ip = getClientIp(req.headers);
  const rl = rateLimit(`choose:${ip ?? "anon"}`, {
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

  const parsed = earthChoiceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const { journey, alreadyChosen, needsLifestyle } = await chooseEarth({
      publicId: parsed.data.journeyPublicId,
      earth: parsed.data.earth,
      timeToChooseMs: parsed.data.timeToChooseMs,
      clientEventId: parsed.data.clientEventId,
    });

    return NextResponse.json({
      alreadyChosen,
      needsLifestyle,
      publicId: journey.publicId,
      initialEarth: journey.initialEarth,
      assigned: journey.assignedLife
        ? {
            id: journey.assignedLife.id,
            slug: journey.assignedLife.slug,
            title: journey.assignedLife.title,
          }
        : null,
    });
  } catch (e) {
    if (e instanceof JourneyError) {
      const status = e.code === "JOURNEY_NOT_FOUND" ? 404 : 400;
      return NextResponse.json({ error: e.message, code: e.code }, { status });
    }
    logger.error("choose_earth_failed", {
      error: e instanceof Error ? e.message : "unknown",
    });
    return NextResponse.json({ error: "Failed to record choice" }, { status: 500 });
  }
}
