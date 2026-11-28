import type { NextRequest } from "next/server";
import { handleJson } from "@/lib/api-route";
import { checkinSchema } from "@/lib/validation";
import { submitCheckin } from "@/lib/impact-service";

export async function POST(req: NextRequest) {
  return handleJson(req, "checkin", checkinSchema, async (d) => {
    await submitCheckin(d);
    return { ok: true };
  });
}
