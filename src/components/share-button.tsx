"use client";

import { useState } from "react";
import { Share2, Check } from "lucide-react";

type Props = {
  title: string;
  text?: string;
  url: string;
  className?: string;
};

// Uses the native Web Share API (free, built into the browser) where available —
// on desktop browsers that lack it, falls back to copying the link.
export function ShareButton({ title, text, url, className }: Props) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const absoluteUrl =
      url.startsWith("/") && typeof window !== "undefined" ? `${window.location.origin}${url}` : url;
    const shareData = { title, text, url: absoluteUrl };
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share(shareData);
      } catch {
        // User cancelled the share sheet — not an error worth surfacing.
      }
      return;
    }

    try {
      await navigator.clipboard.writeText(absoluteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable — silently no-op rather than breaking the UI.
    }
  }

  return (
    <button
      onClick={share}
      className={
        className ??
        "inline-flex items-center gap-1.5 rounded-full border-2 border-border px-3 py-1.5 text-sm font-medium text-charcoal hover:border-accent hover:text-accent"
      }
      aria-label="Share"
    >
      {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
      {copied ? "Link copied!" : "Share"}
    </button>
  );
}
