import type { NextRequest } from "next/server";
import { handleJson } from "@/lib/api-route";
import { experienceEventSchema } from "@/lib/validation";
import { recordExperienceEvent } from "@/lib/impact-service";

export async function POST(req: NextRequest) {
  return handleJson(
    req,
    "event",
    experienceEventSchema,
    async (d) => {
      await recordExperienceEvent({
        publicId: d.journeyPublicId,
        type: d.type,
        lifeStageId: d.lifeStageId,
        payload: d.payload,
        clientEventId: d.clientEventId,
      });
      return { ok: true };
    },
    3
  );
}
