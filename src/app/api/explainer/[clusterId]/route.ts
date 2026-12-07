import { NextResponse } from "next/server";
import { getOrCreateExplanation } from "@/lib/ai/explainer";

export const maxDuration = 60;

export async function GET(_req: Request, { params }: { params: Promise<{ clusterId: string }> }) {
  const { clusterId } = await params;

  try {
    const explanation = await getOrCreateExplanation(clusterId);
    return NextResponse.json({ ok: true, explanation });
  } catch (err) {
    return NextResponse.json({ ok: false, error: (err as Error).message }, { status: 500 });
  }
}
