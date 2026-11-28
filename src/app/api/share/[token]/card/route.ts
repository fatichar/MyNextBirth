import type { NextRequest } from "next/server";
import { getCommitmentByShareToken } from "@/lib/impact-service";
import { renderShareCard } from "@/lib/share-card";
import { shareTokenSchema } from "@/lib/validation";

export const runtime = "nodejs";

/** PNG card attached to the OS share sheet. Unknown tokens get the generic invite card. */
export async function GET(_req: NextRequest, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  const valid = shareTokenSchema.safeParse(token).success;
  const c = valid ? await getCommitmentByShareToken(token).catch(() => null) : null;
  const res = renderShareCard(c ? c.animalsReleased : null);
  res.headers.set("Cache-Control", "public, max-age=3600");
  return res;
}
