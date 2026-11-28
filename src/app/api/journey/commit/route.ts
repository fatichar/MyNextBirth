import type { NextRequest } from "next/server";
import { handleJson } from "@/lib/api-route";
import { commitSchema } from "@/lib/validation";
import { submitCommitment } from "@/lib/impact-service";

export async function POST(req: NextRequest) {
  return handleJson(req, "commit", commitSchema, async (d) => {
    const { commitment, impact } = await submitCommitment({
      publicId: d.journeyPublicId,
      consumption: d.consumption,
      tryFor30Days: d.tryFor30Days,
      clientEventId: d.clientEventId,
    });
    return {
      shareToken: commitment.shareToken,
      checkinToken: commitment.checkinToken,
      tryFor30Days: commitment.tryFor30Days,
      years: impact.years,
      totalBefore: impact.totalBefore,
      totalAfter: impact.totalAfter,
      released: impact.released,
    };
  });
}
