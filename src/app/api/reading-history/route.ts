import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { recordActivity } from "@/lib/activity";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ ok: true, skipped: "not signed in" });

  const body = await req.json().catch(() => null);
  const clusterId = body?.clusterId as string | undefined;
  const topicId = body?.topicId as string | undefined;
  if (!clusterId && !topicId) {
    return NextResponse.json({ error: "clusterId or topicId required" }, { status: 400 });
  }

  await db.readingHistory.create({
    data: {
      userId: session.user.id,
      contentType: clusterId ? "NEWS_CLUSTER" : "HISTORICAL_TOPIC",
      clusterId,
      topicId,
    },
  });

  const { stats, newBadges } = await recordActivity(session.user.id, "read");

  return NextResponse.json({
    ok: true,
    streak: stats.currentStreak,
    newBadges,
  });
}
