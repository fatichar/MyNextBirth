import type { NextRequest } from "next/server";
import { handleJson } from "@/lib/api-route";
import { shareEventSchema } from "@/lib/validation";
import { recordShare } from "@/lib/impact-service";

/** Records that a commitment was shared, and how. */
export async function POST(req: NextRequest) {
  return handleJson(req, "share", shareEventSchema, async (d) => {
    await recordShare(d.token, d.method);
    return { ok: true };
  });
}
