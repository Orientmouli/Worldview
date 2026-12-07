import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Sign in required" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const clusterId = body?.clusterId as string | undefined;
  const topicId = body?.topicId as string | undefined;
  const userId = session.user.id;

  if (clusterId) {
    const existing = await db.savedArticle.findUnique({ where: { userId_clusterId: { userId, clusterId } } });
    if (existing) {
      await db.savedArticle.delete({ where: { id: existing.id } });
      return NextResponse.json({ saved: false });
    }
    await db.savedArticle.create({ data: { userId, clusterId } });
    return NextResponse.json({ saved: true });
  }

  if (topicId) {
    const existing = await db.savedTopic.findUnique({ where: { userId_topicId: { userId, topicId } } });
    if (existing) {
      await db.savedTopic.delete({ where: { id: existing.id } });
      return NextResponse.json({ saved: false });
    }
    await db.savedTopic.create({ data: { userId, topicId } });
    return NextResponse.json({ saved: true });
  }

  return NextResponse.json({ error: "clusterId or topicId required" }, { status: 400 });
}
