import { NextResponse } from "next/server";
import { getOrCreateExplanation } from "@/lib/ai/explainer";
import type { ReadingLevel } from "@/lib/ai/types";

export const maxDuration = 60;

const VALID_LEVELS: ReadingLevel[] = ["simple", "standard", "deep"];

export async function GET(req: Request, { params }: { params: Promise<{ clusterId: string }> }) {
  const { clusterId } = await params;
  const levelParam = new URL(req.url).searchParams.get("level");
  const readingLevel: ReadingLevel = VALID_LEVELS.includes(levelParam as ReadingLevel)
    ? (levelParam as ReadingLevel)
    : "standard";

  try {
    const explanation = await getOrCreateExplanation(clusterId, readingLevel);
    return NextResponse.json({ ok: true, explanation });
  } catch (err) {
    return NextResponse.json({ ok: false, error: (err as Error).message }, { status: 500 });
  }
}
