import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAIProvider } from "@/lib/ai";
import type { ExplainerSections, QAHistoryTurn } from "@/lib/ai/types";

// Flattens a cached explainer's sections into plain text so the Q&A can draw on the
// full background briefing, not just the one-line story summary.
function flattenExplainerDetails(sections: ExplainerSections): string {
  const figures = sections.keyFigures
    ?.map((f) => `${f.name} (${f.currentPosition}): ${f.importance} ${f.significance} ${f.historicalContext}`)
    .join(" | ");
  return [
    sections.summary,
    sections.understandingSubject,
    sections.historicalBackground,
    sections.countriesInvolved,
    figures ? `Key figures: ${figures}` : "",
    sections.previousDevelopments,
    sections.comprehensiveNotes,
  ]
    .filter(Boolean)
    .join("\n");
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const clusterId = body?.clusterId as string | undefined;
  const question = (body?.question as string | undefined)?.trim();
  const history = Array.isArray(body?.history) ? (body.history as QAHistoryTurn[]).slice(-4) : undefined;

  if (!clusterId || !question) {
    return NextResponse.json({ error: "clusterId and question are required" }, { status: 400 });
  }

  const cluster = await db.newsCluster.findUnique({
    where: { id: clusterId },
    select: { title: true, summary: true },
  });
  if (!cluster) return NextResponse.json({ error: "Story not found" }, { status: 404 });

  // Opportunistically use an already-cached explainer as richer grounding — never
  // generate one just for this, since that would cost an extra AI call per question.
  const explanation = await db.newsExplanation.findFirst({
    where: { clusterId, readingLevel: "standard" },
  });
  const details = explanation ? flattenExplainerDetails(explanation.sections as unknown as ExplainerSections) : undefined;

  try {
    const provider = getAIProvider();
    const answer = await provider.answerQuestion(question, { ...cluster, details }, history);
    return NextResponse.json({ answer });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 502 });
  }
}
