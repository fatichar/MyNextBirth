import { NextRequest, NextResponse } from "next/server";
import { openStage, JourneyError } from "@/lib/journey-service";
import { stageOpenSchema } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";
import { getServerEnv } from "@/lib/env";
import { getClientIp } from "@/lib/request-meta";

export async function POST(req: NextRequest) {
  const env = getServerEnv();
  const ip = getClientIp(req.headers);
  const rl = rateLimit(`stage:${ip ?? "anon"}`, {
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    max: env.RATE_LIMIT_MAX_REQUESTS * 2,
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

  const parsed = stageOpenSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  try {
    await openStage({
      publicId: parsed.data.journeyPublicId,
      lifeStageId: parsed.data.lifeStageId,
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
