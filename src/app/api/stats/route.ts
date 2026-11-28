import { NextRequest, NextResponse } from "next/server";
import { getAggregateStats } from "@/lib/analytics";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  const stats = await getAggregateStats({
    from: from ? new Date(from) : undefined,
    to: to ? new Date(to) : undefined,
  });

  // Public endpoint: only anonymised aggregates
  return NextResponse.json({
    initialChoice: stats.initialChoice,
    finalChoice: stats.finalChoice,
    movement: stats.movement,
    totals: {
      journeysCompleted: stats.totals.journeysCompleted,
      // Hide raw started counts if very small? Keep completion rate only when n>=10
      completionRate:
        stats.totals.journeysStarted >= 10
          ? stats.totals.completionRate
          : null,
      sampleSizeNote:
        stats.totals.journeysCompleted < 20
          ? "Sample size is still small; percentages may shift substantially."
          : null,
    },
    disclaimer: stats.disclaimer,
  });
}
