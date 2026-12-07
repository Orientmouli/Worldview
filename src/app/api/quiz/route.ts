import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { getOrCreateDailyQuiz } from "@/lib/quiz";
import type { QuizQuestion } from "@/lib/ai/types";

export const maxDuration = 60;

export async function GET() {
  try {
    const quiz = await getOrCreateDailyQuiz();
    const questions = quiz.questions as unknown as QuizQuestion[];

    const session = await auth();
    let priorAttempt: { score: number; total: number } | null = null;
    if (session?.user?.id) {
      const attempt = await db.quizAttempt.findUnique({
        where: { userId_quizId: { userId: session.user.id, quizId: quiz.id } },
      });
      if (attempt) priorAttempt = { score: attempt.score, total: attempt.total };
    }

    return NextResponse.json({
      ok: true,
      quizId: quiz.id,
      // Strip correct answers/explanations from the public GET — revealed only
      // after the user submits their answers, via /api/quiz/attempt.
      questions: questions.map((q) => ({ question: q.question, options: q.options })),
      priorAttempt,
    });
  } catch (err) {
    return NextResponse.json({ ok: false, error: (err as Error).message }, { status: 500 });
  }
}
