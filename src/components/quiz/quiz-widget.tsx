"use client";

import { useEffect, useState } from "react";
import { Check, X, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BadgeToast } from "@/components/badge-toast";

type Question = { question: string; options: string[] };
type Result = { correctIndex: number; explanation: string; isCorrect: boolean };
type Badge = { code: string; name: string; description: string; emoji: string };

export function QuizWidget() {
  const [quizId, setQuizId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [results, setResults] = useState<Result[] | null>(null);
  const [score, setScore] = useState<{ score: number; total: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newBadges, setNewBadges] = useState<Badge[]>([]);

  useEffect(() => {
    fetch("/api/quiz")
      .then((res) => res.json())
      .then((data) => {
        if (!data.ok) {
          setError(data.error ?? "Could not load today's quiz.");
          return;
        }
        setQuizId(data.quizId);
        setQuestions(data.questions);
        setAnswers(new Array(data.questions.length).fill(null));
        if (data.priorAttempt) setScore(data.priorAttempt);
      })
      .catch(() => setError("Could not reach the quiz service."))
      .finally(() => setLoading(false));
  }, []);

  function selectAnswer(qIndex: number, optIndex: number) {
    if (results) return;
    setAnswers((prev) => prev.map((a, i) => (i === qIndex ? optIndex : a)));
  }

  async function submit() {
    if (!quizId) return;
    setSubmitting(true);
    const res = await fetch("/api/quiz/attempt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quizId, answers }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (!data.ok) {
      setError(data.error ?? "Could not submit your answers.");
      return;
    }
    setResults(data.results);
    setScore({ score: data.score, total: data.total });
    setNewBadges(data.newBadges ?? []);
  }

  if (loading) {
    return (
      <div className="space-y-3 rounded-3xl border-2 border-border bg-surface p-6">
        <div className="h-4 w-1/2 animate-pulse rounded bg-background" />
        <div className="h-3 w-full animate-pulse rounded bg-background" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-3xl border-2 border-accent/30 bg-accent-light p-6 text-sm text-charcoal">
        {error}
      </div>
    );
  }

  const allAnswered = answers.every((a) => a !== null);

  return (
    <div className="space-y-6">
      <BadgeToast badges={newBadges} />

      {score && (
        <div className="flex items-center gap-2 rounded-2xl bg-accent-light px-4 py-3 text-accent">
          <Sparkles className="h-5 w-5" />
          <p className="font-semibold">
            {results ? "Your score: " : "You already scored "}
            {score.score} / {score.total} today 🎉
          </p>
        </div>
      )}

      {questions.map((q, qIndex) => (
        <div key={qIndex} className="rounded-3xl border-2 border-border bg-surface p-5">
          <p className="font-display text-lg font-bold text-navy">
            {qIndex + 1}. {q.question}
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {q.options.map((opt, optIndex) => {
              const isSelected = answers[qIndex] === optIndex;
              const result = results?.[qIndex];
              const isCorrectOpt = result && optIndex === result.correctIndex;
              const isWrongSelected = result && isSelected && !result.isCorrect;

              let classes =
                "flex items-center justify-between gap-2 rounded-xl border-2 px-4 py-2.5 text-left text-sm font-medium transition-colors ";
              if (result) {
                if (isCorrectOpt) classes += "border-green-400 bg-green-50 text-green-700";
                else if (isWrongSelected) classes += "border-red-300 bg-red-50 text-red-600";
                else classes += "border-border text-muted";
              } else {
                classes += isSelected
                  ? "border-accent bg-accent/10 text-accent"
                  : "border-border text-charcoal hover:border-accent/50";
              }

              return (
                <button key={optIndex} onClick={() => selectAnswer(qIndex, optIndex)} className={classes} disabled={!!results}>
                  {opt}
                  {result && isCorrectOpt && <Check className="h-4 w-4 shrink-0" />}
                  {result && isWrongSelected && <X className="h-4 w-4 shrink-0" />}
                </button>
              );
            })}
          </div>
          {results?.[qIndex] && (
            <p className="mt-3 text-xs text-muted">💡 {results[qIndex].explanation}</p>
          )}
        </div>
      ))}

      {!results && (
        <Button onClick={submit} disabled={!allAnswered || submitting} className="w-full sm:w-auto">
          {submitting ? "Checking…" : "Submit answers"}
        </Button>
      )}
    </div>
  );
}
