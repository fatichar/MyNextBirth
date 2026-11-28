import { NextRequest, NextResponse } from "next/server";
import { createJourney } from "@/lib/journey-service";
import { startJourneySchema } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";
import { getServerEnv } from "@/lib/env";
import { getClientIp, hashRequestKey } from "@/lib/request-meta";
import { logger } from "@/lib/logger";

export async function POST(req: NextRequest) {
  const env = getServerEnv();
  const ip = getClientIp(req.headers);
  const rl = rateLimit(`start:${ip ?? "anon"}`, {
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
    body = {};
  }

  const parsed = startJourneySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const dntHeader = req.headers.get("dnt") === "1";
  const respectDnt = env.RESPECT_DNT;
  const dnt = respectDnt && (parsed.data.dnt || dntHeader);

  const { requestKeyHash, userAgentHash } = hashRequestKey({
    ip,
    userAgent: req.headers.get("user-agent"),
  });

  try {
    const journey = await createJourney({
      ...parsed.data,
      dnt,
      requestKeyHash,
      userAgentHash,
    });

    return NextResponse.json({
      publicId: journey.publicId,
      status: journey.status,
      startedAt: journey.startedAt.toISOString(),
      contentVariant: journey.contentVariant,
    });
  } catch (e) {
    logger.error("journey_start_failed", {
      error: e instanceof Error ? e.message : "unknown",
    });
    return NextResponse.json({ error: "Failed to start journey" }, { status: 500 });
  }
}
