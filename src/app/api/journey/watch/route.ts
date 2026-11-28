import { NextRequest, NextResponse } from "next/server";
import { upsertWatchSummary, JourneyError } from "@/lib/journey-service";
import { watchSummarySchema } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";
import { getServerEnv } from "@/lib/env";
import { getClientIp } from "@/lib/request-meta";

export async function POST(req: NextRequest) {
  const env = getServerEnv();
  const ip = getClientIp(req.headers);
  const rl = rateLimit(`watch:${ip ?? "anon"}`, {
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    max: env.RATE_LIMIT_MAX_REQUESTS * 3,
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

  const parsed = watchSummarySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  try {
    await upsertWatchSummary({
      publicId: parsed.data.journeyPublicId,
      lifeStageId: parsed.data.lifeStageId,
      mediaAssetId: parsed.data.mediaAssetId,
      deltaWatchedSeconds: parsed.data.deltaWatchedSeconds,
      maxPercent: parsed.data.maxPercent,
      event: parsed.data.event,
      clientEventId: parsed.data.clientEventId,
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof JourneyError) {
      return NextResponse.json({ error: e.message }, { status: 404 });
    }
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
