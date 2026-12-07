import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { recordActivity, type ActivityType } from "@/lib/activity";

const VALID_TYPES: ActivityType[] = ["listen_audio", "watch_video"];

// Generic activity ping for actions that aren't already tracked elsewhere
// (reading has its own /api/reading-history, quizzes their own /api/quiz/attempt).
// Used by the Audio and Video players to count a listen/watch toward streaks and badges.
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ ok: true, skipped: "not signed in" });

  const body = await req.json().catch(() => null);
  const type = body?.type as ActivityType | undefined;
  if (!type || !VALID_TYPES.includes(type)) {
    return NextResponse.json({ error: "type must be one of: " + VALID_TYPES.join(", ") }, { status: 400 });
  }

  const { stats, newBadges } = await recordActivity(session.user.id, type);
  return NextResponse.json({ ok: true, streak: stats.currentStreak, newBadges });
}
