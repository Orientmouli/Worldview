"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { THEME_COLORS, type ThemeColorValue } from "@/lib/theme-colors";

export function ThemePicker({
  mode,
  currentTheme,
}: {
  // "modal": a forced, non-dismissible full-screen picker shown once per user
  // (first sign-in, or after a reset). "inline": a normal settings-page chooser.
  mode: "modal" | "inline";
  currentTheme?: ThemeColorValue | null;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState<ThemeColorValue | null>(null);

  async function choose(theme: ThemeColorValue) {
    setSaving(theme);
    try {
      await fetch("/api/account/theme", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme }),
      });
      router.refresh();
    } finally {
      setSaving(null);
    }
  }

  const grid = (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {THEME_COLORS.map((t) => (
        <button
          key={t.value}
          onClick={() => choose(t.value)}
          disabled={saving !== null}
          className={`flex flex-col items-center gap-2 rounded-2xl border-2 p-4 transition-colors disabled:opacity-60 ${
            currentTheme === t.value ? "border-accent bg-accent/10" : "border-border bg-surface hover:border-accent/50"
          }`}
        >
          <span
            className="flex h-10 w-10 items-center justify-center rounded-full text-xl"
            style={{ backgroundColor: t.swatch + "22" }}
          >
            {t.emoji}
          </span>
          <span className="text-sm font-semibold text-foreground">{t.label}</span>
        </button>
      ))}
    </div>
  );

  if (mode === "inline") return grid;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-3xl border-2 border-border bg-surface p-6">
        <h2 className="font-display text-2xl font-bold text-navy">Pick your theme! ✨</h2>
        <p className="mt-1 text-sm text-muted">
          Make Veda&rsquo;s News Hub yours — this is just for your account, on any device you sign in on.
        </p>
        <div className="mt-5">{grid}</div>
      </div>
    </div>
  );
}
