import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAIProvider } from "@/lib/ai";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const clusterId = body?.clusterId as string | undefined;
  const question = (body?.question as string | undefined)?.trim();

  if (!clusterId || !question) {
    return NextResponse.json({ error: "clusterId and question are required" }, { status: 400 });
  }

  const cluster = await db.newsCluster.findUnique({
    where: { id: clusterId },
    select: { title: true, summary: true },
  });
  if (!cluster) return NextResponse.json({ error: "Story not found" }, { status: 404 });

  try {
    const provider = getAIProvider();
    const answer = await provider.answerQuestion(question, cluster);
    return NextResponse.json({ answer });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 502 });
  }
}
