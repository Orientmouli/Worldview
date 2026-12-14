"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Pause, SkipBack, SkipForward, Mic, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { estimateSpeechSeconds } from "@/lib/speech-estimate";
import { ShareButton } from "@/components/share-button";
import { BadgeToast } from "@/components/badge-toast";

type Story = {
  id: string;
  title: string;
  summary: string;
  category: string;
  region: string;
};

type Badge = { code: string; name: string; description: string; emoji: string };

export function AudioPlayer({ stories }: { stories: Story[] }) {
  const [currentIndex, setCurrentIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);

  const [speechSupported, setSpeechSupported] = useState(true);
  const [micSupported, setMicSupported] = useState(true);
  const [listening, setListening] = useState(false);
  const [asking, setAsking] = useState(false);
  const [qaHistory, setQaHistory] = useState<{ question: string; answer: string }[]>([]);
  const [newBadges, setNewBadges] = useState<Badge[]>([]);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const hasPingedRef = useRef(false);

  function pingListened() {
    if (hasPingedRef.current) return;
    hasPingedRef.current = true;
    fetch("/api/activity", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "listen_audio" }),
    })
      .then((res) => res.json())
      .then((data) => setNewBadges(data.newBadges ?? []))
      .catch(() => {});
  }

  useEffect(() => {
    setSpeechSupported(typeof window !== "undefined" && "speechSynthesis" in window);
    const SR =
      typeof window !== "undefined"
        ? window.SpeechRecognition ?? window.webkitSpeechRecognition
        : undefined;
    setMicSupported(Boolean(SR));

    return () => {
      window.speechSynthesis?.cancel();
      if (timerRef.current) clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function startTimer(totalSeconds: number) {
    if (timerRef.current) clearInterval(timerRef.current);
    setElapsed(0);
    setDuration(totalSeconds);
    timerRef.current = setInterval(() => {
      setElapsed((e) => Math.min(e + 1, totalSeconds));
    }, 1000);
  }

  function stopTimer() {
    if (timerRef.current) clearInterval(timerRef.current);
  }

  function playAt(index: number) {
    if (!speechSupported || index < 0 || index >= stories.length) return;
    window.speechSynthesis.cancel();

    const story = stories[index];
    const text = `${story.title}. ${story.summary}`;
    const utterance = new SpeechSynthesisUtterance(text);

    utterance.onstart = () => {
      setIsPlaying(true);
      startTimer(estimateSpeechSeconds(text));
      pingListened();
    };
    utterance.onend = () => {
      stopTimer();
      setIsPlaying(false);
      if (index + 1 < stories.length) playAt(index + 1);
    };
    utterance.onerror = () => {
      stopTimer();
      setIsPlaying(false);
    };

    setCurrentIndex(index);
    setQaHistory([]);
    window.speechSynthesis.speak(utterance);
  }

  function togglePlayPause() {
    if (!speechSupported) return;
    if (currentIndex === null) {
      playAt(0);
      return;
    }
    if (isPlaying) {
      window.speechSynthesis.pause();
      setIsPlaying(false);
      stopTimer();
    } else if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setIsPlaying(true);
      timerRef.current = setInterval(() => {
        setElapsed((e) => Math.min(e + 1, duration));
      }, 1000);
    } else {
      playAt(currentIndex);
    }
  }

  function skip(delta: 1 | -1) {
    if (currentIndex === null) return;
    const next = currentIndex + delta;
    if (next >= 0 && next < stories.length) playAt(next);
  }

  function askQuestion() {
    const SR =
      typeof window !== "undefined"
        ? window.SpeechRecognition ?? window.webkitSpeechRecognition
        : undefined;
    if (!SR || currentIndex === null) return;

    // Pause the briefing while the listener asks their question.
    window.speechSynthesis.cancel();
    stopTimer();
    setIsPlaying(false);

    const recognition = new SR();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognitionRef.current = recognition;

    recognition.onstart = () => setListening(true);
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);

    recognition.onresult = async (event) => {
      const transcript = event.results[0]?.[0]?.transcript;
      if (!transcript) return;
      setListening(false);
      setAsking(true);
      const turnIndex = qaHistory.length;
      setQaHistory((prev) => [...prev, { question: transcript, answer: "" }]);

      try {
        const res = await fetch("/api/audio/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            clusterId: stories[currentIndex].id,
            question: transcript,
            history: qaHistory,
          }),
        });
        const data = await res.json();
        const answer = data.answer ?? "Sorry, I couldn't find an answer for that.";
        setQaHistory((prev) =>
          prev.map((qa, i) => (i === turnIndex ? { question: transcript, answer } : qa))
        );

        const utterance = new SpeechSynthesisUtterance(answer);
        window.speechSynthesis.speak(utterance);
      } catch {
        setQaHistory((prev) =>
          prev.map((qa, i) =>
            i === turnIndex ? { question: transcript, answer: "Sorry, something went wrong answering that." } : qa
          )
        );
      } finally {
        setAsking(false);
      }
    };

    recognition.start();
  }

  const current = currentIndex !== null ? stories[currentIndex] : null;
  const progressPct = duration > 0 ? Math.min(100, (elapsed / duration) * 100) : 0;

  return (
    <div className="mt-8">
      <BadgeToast badges={newBadges} />
      {!speechSupported && (
        <p className="mb-4 rounded-2xl bg-accent-light px-4 py-3 text-sm text-foreground">
          Your browser doesn&apos;t support read-aloud audio. Try Chrome or Edge for the full
          experience.
        </p>
      )}

      {/* Now playing bar */}
      <Card className="sticky top-20 z-10 p-4">
        {current ? (
          <>
            <div className="flex items-start justify-between gap-2">
              <p className="line-clamp-1 font-display text-lg text-navy">{current.title}</p>
              <ShareButton
                title={current.title}
                text={current.summary}
                url={`/news/${current.id}`}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border-2 border-border px-3 py-1 text-xs font-medium text-charcoal hover:border-accent hover:text-accent"
              />
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-border">
              <div
                className="h-full rounded-full bg-accent transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="mt-1 text-xs text-muted">
              {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, "0")} / ~
              {Math.floor(duration / 60)}:{String(duration % 60).padStart(2, "0")}
            </p>

            <div className="mt-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => skip(-1)}
                  disabled={currentIndex === 0}
                  className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-background disabled:opacity-30"
                  aria-label="Previous story"
                >
                  <SkipBack className="h-4 w-4" />
                </button>
                <button
                  onClick={togglePlayPause}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-white hover:opacity-90"
                  aria-label={isPlaying ? "Pause" : "Play"}
                >
                  {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                </button>
                <button
                  onClick={() => skip(1)}
                  disabled={currentIndex === stories.length - 1}
                  className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-background disabled:opacity-30"
                  aria-label="Next story"
                >
                  <SkipForward className="h-4 w-4" />
                </button>
              </div>

              <button
                onClick={askQuestion}
                disabled={!micSupported || listening || asking}
                className="flex items-center gap-1.5 rounded-full border-2 border-accent px-4 py-2 text-sm font-semibold text-accent hover:bg-accent hover:text-white disabled:opacity-40"
                title={micSupported ? "Ask a question out loud" : "Voice input isn't supported in this browser"}
              >
                {asking ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Mic className={`h-4 w-4 ${listening ? "animate-pulse" : ""}`} />
                )}
                {listening ? "Listening…" : asking ? "Thinking…" : "Ask"}
              </button>
            </div>

            {qaHistory.length > 0 && (
              <div className="mt-4 max-h-64 space-y-3 overflow-y-auto rounded-2xl bg-background p-3 text-sm">
                <p className="text-xs font-medium text-muted">
                  🎙️ Ask anything related to this story — and keep going, like a real conversation.
                </p>
                {qaHistory.map((qa, i) => (
                  <div key={i}>
                    <p className="font-semibold text-navy">You asked: {qa.question}</p>
                    <p className="mt-1 text-charcoal">{qa.answer || "Thinking of an answer…"}</p>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <p className="text-sm text-muted">
            👇 Tap any story below to start listening — like pressing play on a podcast episode.
          </p>
        )}
      </Card>

      {/* Playlist */}
      <ul className="mt-6 space-y-2">
        {stories.map((story, index) => (
          <li key={story.id}>
            <button
              onClick={() => playAt(index)}
              className={`flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left transition-colors ${
                index === currentIndex
                  ? "border-accent bg-accent/10"
                  : "border-border bg-surface hover:bg-background"
              }`}
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy/10 text-navy">
                {index === currentIndex && isPlaying ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-medium uppercase tracking-wide text-accent">
                  {story.category}
                </span>
                <span className="line-clamp-2 text-sm font-medium text-foreground">
                  {story.title}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
