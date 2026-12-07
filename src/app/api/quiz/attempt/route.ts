import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { recordActivity } from "@/lib/activity";
import type { QuizQuestion } from "@/lib/ai/types";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ ok: false, error: "Sign in to save your quiz result." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const quizId = body?.quizId as string | undefined;
  const answers = body?.answers as number[] | undefined;
  if (!quizId || !Array.isArray(answers)) {
    return NextResponse.json({ error: "quizId and answers[] required" }, { status: 400 });
  }

  const quiz = await db.dailyQuiz.findUnique({ where: { id: quizId } });
  if (!quiz) return NextResponse.json({ error: "Quiz not found" }, { status: 404 });

  const questions = quiz.questions as unknown as QuizQuestion[];
  const total = questions.length;
  let score = 0;
  const results = questions.map((q, i) => {
    const isCorrect = answers[i] === q.correctIndex;
    if (isCorrect) score++;
    return { correctIndex: q.correctIndex, explanation: q.explanation, isCorrect };
  });

  await db.quizAttempt.upsert({
    where: { userId_quizId: { userId: session.user.id, quizId } },
    create: { userId: session.user.id, quizId, score, total },
    update: { score, total, completedAt: new Date() },
  });

  const { stats, newBadges } = await recordActivity(session.user.id, "quiz");

  return NextResponse.json({ ok: true, score, total, results, streak: stats.currentStreak, newBadges });
}
