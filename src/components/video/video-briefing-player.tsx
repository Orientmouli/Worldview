"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Play, Pause, SkipBack, SkipForward, RotateCcw, Clapperboard } from "lucide-react";
import { estimateSpeechSeconds } from "@/lib/speech-estimate";
import { ShareButton } from "@/components/share-button";
import { BadgeToast } from "@/components/badge-toast";

type Slide = {
  id: string;
  title: string;
  summary: string;
  category: string;
  heroImageUrl: string | null;
};

type Badge = { code: string; name: string; description: string; emoji: string };

export function VideoBriefingPlayer({ slides }: { slides: Slide[] }) {
  const [index, setIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [finished, setFinished] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [newBadges, setNewBadges] = useState<Badge[]>([]);

  const [slideElapsed, setSlideElapsed] = useState(0);
  const [slideDuration, setSlideDuration] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hasPingedRef = useRef(false);

  function pingWatched() {
    if (hasPingedRef.current) return;
    hasPingedRef.current = true;
    fetch("/api/activity", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "watch_video" }),
    })
      .then((res) => res.json())
      .then((data) => setNewBadges(data.newBadges ?? []))
      .catch(() => {});
  }

  useEffect(() => {
    setSpeechSupported(typeof window !== "undefined" && "speechSynthesis" in window);
    return () => {
      window.speechSynthesis?.cancel();
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  function stopTimer() {
    if (timerRef.current) clearInterval(timerRef.current);
  }

  function playSlide(i: number) {
    if (i >= slides.length) {
      stopTimer();
      setIsPlaying(false);
      setFinished(true);
      return;
    }

    window.speechSynthesis.cancel();
    setFinished(false);
    setIndex(i);

    const slide = slides[i];
    const text = `${slide.title}. ${slide.summary}`;

    if (!speechSupported) {
      // No TTS available — still advance through slides on a timed basis.
      const seconds = estimateSpeechSeconds(text);
      setSlideDuration(seconds);
      setSlideElapsed(0);
      setIsPlaying(true);
      pingWatched();
      stopTimer();
      timerRef.current = setInterval(() => {
        setSlideElapsed((e) => {
          if (e + 1 >= seconds) {
            clearInterval(timerRef.current!);
            playSlide(i + 1);
            return seconds;
          }
          return e + 1;
        });
      }, 1000);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onstart = () => {
      setIsPlaying(true);
      pingWatched();
      const seconds = estimateSpeechSeconds(text);
      setSlideDuration(seconds);
      setSlideElapsed(0);
      stopTimer();
      timerRef.current = setInterval(() => {
        setSlideElapsed((e) => Math.min(e + 1, seconds));
      }, 1000);
    };
    utterance.onend = () => {
      stopTimer();
      playSlide(i + 1);
    };
    utterance.onerror = () => {
      stopTimer();
      setIsPlaying(false);
    };

    window.speechSynthesis.speak(utterance);
  }

  function togglePlayPause() {
    if (index === null || finished) {
      playSlide(0);
      return;
    }
    if (isPlaying) {
      if (speechSupported) window.speechSynthesis.pause();
      stopTimer();
      setIsPlaying(false);
    } else if (speechSupported && window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setIsPlaying(true);
      timerRef.current = setInterval(() => {
        setSlideElapsed((e) => Math.min(e + 1, slideDuration));
      }, 1000);
    } else {
      playSlide(index);
    }
  }

  function skip(delta: 1 | -1) {
    if (index === null) return;
    const next = index + delta;
    if (next >= 0 && next < slides.length) playSlide(next);
  }

  const current = index !== null ? slides[index] : null;
  const slidePct = slideDuration > 0 ? Math.min(100, (slideElapsed / slideDuration) * 100) : 0;

  return (
    <div className="mt-8">
      <BadgeToast badges={newBadges} />
      {!speechSupported && (
        <p className="mb-4 rounded-2xl bg-accent-light px-4 py-3 text-sm text-foreground">
          Your browser doesn&apos;t support narration — the briefing will still play through on
          a timer with captions.
        </p>
      )}

      <div className="overflow-hidden rounded-3xl border-2 border-border bg-surface shadow-lg">
        {/* Per-slide progress segments, like a story bar */}
        <div className="flex gap-1 p-3 pb-0">
          {slides.map((s, i) => (
            <div key={s.id} className="h-1.5 flex-1 overflow-hidden rounded-full bg-border">
              <div
                className="h-full rounded-full bg-accent transition-all"
                style={{
                  width:
                    index === null
                      ? "0%"
                      : i < index || finished
                        ? "100%"
                        : i === index
                          ? `${slidePct}%`
                          : "0%",
                }}
              />
            </div>
          ))}
        </div>

        <div className="relative h-56 w-full bg-navy/10 sm:h-80">
          {current?.heroImageUrl ? (
            <Image
              src={current.heroImageUrl}
              alt=""
              fill
              unoptimized
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 700px"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <Clapperboard className="h-16 w-16 text-accent/40" />
            </div>
          )}
          {current && (
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-pink-200">
                {current.category}
              </p>
              <Link href={`/news/${current.id}`} className="block">
                <p className="font-display text-xl font-bold text-white hover:underline sm:text-2xl">
                  {current.title}
                </p>
              </Link>
              <p className="mt-1 line-clamp-2 text-sm text-white/90">{current.summary}</p>
            </div>
          )}
          {!current && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/40">
              <p className="px-6 text-center font-display text-lg text-white">
                ▶ Press play to start today&apos;s briefing
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-2">
            <p className="text-xs text-muted">
              {index !== null ? `Story ${Math.min(index + 1, slides.length)} of ${slides.length}` : `${slides.length} stories today`}
            </p>
            {current && (
              <ShareButton
                title={current.title}
                text={current.summary}
                url={`/news/${current.id}`}
                className="inline-flex items-center gap-1 rounded-full border border-border px-2 py-1 text-xs font-medium text-muted hover:border-accent hover:text-accent"
              />
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => skip(-1)}
              disabled={index === null || index === 0}
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-background disabled:opacity-30"
              aria-label="Previous story"
            >
              <SkipBack className="h-4 w-4" />
            </button>
            <button
              onClick={togglePlayPause}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-white hover:opacity-90"
              aria-label={isPlaying ? "Pause" : "Play"}
            >
              {finished ? (
                <RotateCcw className="h-5 w-5" />
              ) : isPlaying ? (
                <Pause className="h-5 w-5" />
              ) : (
                <Play className="h-5 w-5" />
              )}
            </button>
            <button
              onClick={() => skip(1)}
              disabled={index === null || index === slides.length - 1}
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-background disabled:opacity-30"
              aria-label="Next story"
            >
              <SkipForward className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {finished && (
        <p className="mt-4 text-center text-sm text-muted">
          💗 That&apos;s today&apos;s briefing! Tap play to watch it again.
        </p>
      )}
    </div>
  );
}
