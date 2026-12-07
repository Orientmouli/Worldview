"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

type SearchResult = {
  id: string;
  type: "news" | "history";
  title: string;
  summary: string;
  href: string;
};

export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    const handle = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(data.results ?? []);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(handle);
  }, [query]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-start justify-center bg-charcoal/40 backdrop-blur-sm pt-24 px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="w-full max-w-xl rounded-xl border border-border bg-surface shadow-xl"
            initial={{ y: -16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -16, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-border px-4 py-3">
              <Search className="h-5 w-5 text-muted" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search news, history, countries, organisations…"
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
              />
              <button onClick={onClose} aria-label="Close search">
                <X className="h-5 w-5 text-muted" />
              </button>
            </div>
            <div className="max-h-96 overflow-y-auto p-2">
              {loading && <p className="px-3 py-4 text-sm text-muted">Searching…</p>}
              {!loading && query && results.length === 0 && (
                <p className="px-3 py-4 text-sm text-muted">No results for &ldquo;{query}&rdquo;.</p>
              )}
              {results.map((r) => (
                <Link
                  key={`${r.type}-${r.id}`}
                  href={r.href}
                  onClick={onClose}
                  className="block rounded-md px-3 py-2 hover:bg-background"
                >
                  <p className="text-xs uppercase tracking-wide text-accent">
                    {r.type === "news" ? "News" : "History"}
                  </p>
                  <p className="font-display text-sm text-navy">{r.title}</p>
                  <p className="truncate text-xs text-muted">{r.summary}</p>
                </Link>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
