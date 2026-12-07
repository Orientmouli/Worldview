import { db } from "@/lib/db";
import { getAIProvider } from "@/lib/ai";
import { getDailyBriefing } from "@/lib/dashboard";

// One quiz is generated and cached per UTC day, from that day's top stories —
// same "generate once, serve to everyone" caching strategy as the explainer.
function todayUtcMidnight(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

export async function getOrCreateDailyQuiz() {
  const quizDate = todayUtcMidnight();

  const existing = await db.dailyQuiz.findUnique({ where: { quizDate } });
  if (existing) return existing;

  const stories = await getDailyBriefing(8);
  if (stories.length === 0) {
    throw new Error("No stories available yet to build today's quiz from.");
  }

  const provider = getAIProvider();
  const questions = await provider.generateQuiz(
    stories.map((s) => ({ title: s.title, summary: s.summary })),
    5
  );

  // A unique-constraint race (two concurrent requests generating "today") is safe
  // to resolve by just re-reading whichever copy won.
  try {
    return await db.dailyQuiz.create({
      data: {
        quizDate,
        questions,
        modelProvider: provider.name,
        modelName: provider.model,
      },
    });
  } catch {
    const winner = await db.dailyQuiz.findUnique({ where: { quizDate } });
    if (winner) return winner;
    throw new Error("Could not generate or load today's quiz.");
  }
}
