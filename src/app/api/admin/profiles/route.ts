import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { prisma } from "@/lib/db";

const patchSchema = z.object({
  id: z.string().min(1),
  enabled: z.boolean().optional(),
  weight: z.number().int().min(0).max(1_000_000).optional(),
});

export async function PATCH(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const data: { enabled?: boolean; weight?: number } = {};
  if (parsed.data.enabled !== undefined) data.enabled = parsed.data.enabled;
  if (parsed.data.weight !== undefined) data.weight = parsed.data.weight;

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
  }

  const updated = await prisma.lifeProfile.update({
    where: { id: parsed.data.id },
    data,
  });

  return NextResponse.json({
    id: updated.id,
    enabled: updated.enabled,
    weight: updated.weight,
  });
}
