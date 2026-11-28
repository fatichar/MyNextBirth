import type { NextRequest } from "next/server";
import { handleJson } from "@/lib/api-route";
import { shareVisitSchema } from "@/lib/validation";
import { recordShareVisit } from "@/lib/impact-service";

/** Client beacon from the share landing page (link-preview crawlers don't run JS). */
export async function POST(req: NextRequest) {
  return handleJson(req, "share_visit", shareVisitSchema, async (d) => {
    await recordShareVisit(d.token);
    return { ok: true };
  });
}
