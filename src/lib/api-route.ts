import { NextRequest, NextResponse } from "next/server";
import type { z } from "zod";
import { rateLimit } from "./rate-limit";
import { getServerEnv } from "./env";
import { getClientIp } from "./request-meta";
import { JourneyError } from "./journey-service";
import { logger } from "./logger";

/** Rate-limit, parse JSON, validate, run, map errors. */
export async function handleJson<S extends z.ZodTypeAny>(
  req: NextRequest,
  key: string,
  schema: S,
  run: (data: z.infer<S>) => Promise<unknown>,
  rateMultiplier = 1
): Promise<NextResponse> {
  const env = getServerEnv();
  const ip = getClientIp(req.headers);
  const rl = rateLimit(`${key}:${ip ?? "anon"}`, {
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    max: env.RATE_LIMIT_MAX_REQUESTS * rateMultiplier,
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

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const result = await run(parsed.data);
    return NextResponse.json(result ?? { ok: true });
  } catch (e) {
    if (e instanceof JourneyError) {
      const status = e.code === "JOURNEY_NOT_FOUND" || e.code === "NOT_FOUND" ? 404 : 400;
      return NextResponse.json({ error: e.message, code: e.code }, { status });
    }
    logger.error(`${key}_failed`, { error: e instanceof Error ? e.message : "unknown" });
    return NextResponse.json({ error: "Request failed" }, { status: 500 });
  }
}
