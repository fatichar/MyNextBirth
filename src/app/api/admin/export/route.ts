import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { exportEventsCsv } from "@/lib/analytics";
import { exportImpactCsv } from "@/lib/impact-analytics";

export async function GET(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  const kind = searchParams.get("kind") === "impact" ? "impact" : "events";
  const range = {
    from: from ? new Date(from) : undefined,
    to: to ? new Date(to) : undefined,
  };
  const csv = kind === "impact" ? await exportImpactCsv(range) : await exportEventsCsv(range);

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="mynextbirth-${kind}-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
