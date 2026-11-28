import { NextRequest, NextResponse } from "next/server";
import { getJourneyByPublicId } from "@/lib/journey-service";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ publicId: string }> }
) {
  const { publicId } = await context.params;
  const journey = await getJourneyByPublicId(publicId);
  if (!journey) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({
    publicId: journey.publicId,
    status: journey.status,
    initialEarth: journey.initialEarth,
    finalEarth: journey.finalEarth,
    choiceChanged: journey.choiceChanged,
    lifestyleAnswers: journey.lifestyleAnswers ?? null,
    contentVariant: journey.contentVariant,
    hasCommitment: Boolean(journey.commitment),
    startedAt: journey.startedAt.toISOString(),
    completedAt: journey.completedAt?.toISOString() ?? null,
    assigned: journey.assignedLife
      ? {
          id: journey.assignedLife.id,
          slug: journey.assignedLife.slug,
          title: journey.assignedLife.title,
          summary: journey.assignedLife.summary,
          sex: journey.assignedLife.sex,
          industryOrUse: journey.assignedLife.industryOrUse,
          geographicHint: journey.assignedLife.geographicHint,
          sensitivityNote: journey.assignedLife.sensitivityNote,
          isDraftContent: journey.assignedLife.isDraftContent,
          earthType: journey.assignedLife.earthType,
          species: {
            slug: journey.assignedLife.species.slug,
            name: journey.assignedLife.species.name,
            category: journey.assignedLife.species.category,
          },
          stages: journey.assignedLife.stages.map((s) => ({
            id: s.id,
            slug: s.slug,
            title: s.title,
            sortOrder: s.sortOrder,
            description: s.description,
            textOnlyVersion: s.textOnlyVersion,
            transcript: s.transcript,
            sensitivityNote: s.sensitivityNote,
            isIntense: s.isIntense,
            media: s.media,
            sources: s.sources,
            escape: s.escape ?? null,
            encounter: s.encounter ?? null,
          })),
          products: journey.assignedLife.products,
        }
      : null,
    watchSummaries: journey.watchSummaries,
  });
}
