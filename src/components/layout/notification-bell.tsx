"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

type StoryUpdate = {
  clusterId: string;
  clusterTitle: string;
  updateContent: string;
  occurredAt: string;
};

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [updates, setUpdates] = useState<StoryUpdate[]>([]);

  useEffect(() => {
    fetch("/api/notifications")
      .then((res) => res.json())
      .then((data) => setUpdates(data.updates ?? []))
      .catch(() => setUpdates([]))
      .finally(() => setLoaded(true));
  }, []);

  const count = updates.length;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative flex h-10 w-10 items-center justify-center rounded-full text-charcoal hover:bg-surface"
        aria-label="Updates on stories you follow"
      >
        <Bell className="h-5 w-5" />
        {count > 0 && (
          <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-white">
            {count > 9 ? "9+" : count}
          </span>
        )}
      </button>

      {open && (
        <div
          className="absolute right-0 z-50 mt-2 w-80 rounded-2xl border-2 border-border bg-surface p-2 shadow-lg"
          onMouseLeave={() => setOpen(false)}
        >
          <p className="px-3 py-2 text-sm font-semibold text-navy">
            ✨ Updates on stories you follow
          </p>

          {!loaded && <p className="px-3 py-2 text-sm text-muted">Loading…</p>}

          {loaded && updates.length === 0 && (
            <p className="px-3 py-2 text-sm text-muted">
              Nothing new yet 💗 Hit save on a story to get notified when it updates.
            </p>
          )}

          <div className="max-h-80 overflow-y-auto">
            {updates.map((u) => (
              <Link
                key={u.clusterId}
                href={`/news/${u.clusterId}`}
                className="block rounded-xl px-3 py-2 hover:bg-background"
                onClick={() => setOpen(false)}
              >
                <span className="line-clamp-2 text-sm font-medium text-foreground">
                  {u.clusterTitle}
                </span>
                <span className="mt-0.5 block text-xs text-muted">
                  💌 New: {u.updateContent} ·{" "}
                  {formatDistanceToNow(new Date(u.occurredAt), { addSuffix: true })}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
