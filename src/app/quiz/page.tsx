import { QuizWidget } from "@/components/quiz/quiz-widget";

export default function QuizPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-wide text-accent">🧠 Daily Quiz</p>
      <h1 className="mt-2 font-display text-3xl font-bold text-navy sm:text-4xl">Did you catch today's news?</h1>
      <p className="mt-3 text-charcoal">
        A quick 5-question recap of today's top stories — see how much you remember.
      </p>

      <div className="mt-8">
        <QuizWidget />
      </div>
    </div>
  );
}
