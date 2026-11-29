import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { NextResponse } from "next/server";

/**
 * What exists for a film in public/film/<folder>:
 * - clips: IDs with a video ("2C" for 2C.mp4)
 * - stills: ID → file name of a still image ("2C" → "2C.jpg"), used until the video exists
 */
export async function GET(_req: Request, context: { params: Promise<{ folder: string }> }) {
  const { folder } = await context.params;
  if (!/^[a-z0-9-]{1,40}$/.test(folder)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  try {
    const files = await readdir(join(process.cwd(), "public", "film", folder));
    const clips: string[] = [];
    const stills: Record<string, string> = {};
    for (const f of files) {
      const m = /^([A-Za-z0-9]{1,8})\.(mp4|jpe?g|png|webp)$/i.exec(f);
      if (!m) continue;
      if (m[2]!.toLowerCase() === "mp4") clips.push(m[1]!);
      else stills[m[1]!] = f;
    }
    return NextResponse.json({ clips, stills }, { headers: { "Cache-Control": "public, max-age=60" } });
  } catch {
    return NextResponse.json({ clips: [], stills: {} });
  }
}
