import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const started = Date.now();
  let db: "ok" | "error" = "ok";
  let dbError: string | undefined;

  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch (e) {
    db = "error";
    dbError = e instanceof Error ? e.message : "unknown";
  }

  const status = db === "ok" ? 200 : 503;
  return NextResponse.json(
    {
      status: db === "ok" ? "healthy" : "degraded",
      service: "mynextbirth",
      db,
      ...(dbError ? { dbError: "database unreachable" } : {}),
      uptimeMs: process.uptime() * 1000,
      responseMs: Date.now() - started,
      timestamp: new Date().toISOString(),
    },
    { status }
  );
}
