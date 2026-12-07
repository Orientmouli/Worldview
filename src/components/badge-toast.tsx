"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

type Badge = { code: string; name: string; description: string; emoji: string };

// Self-dismissing celebration toast for newly-earned badges. Drop it in wherever
// an action might award a badge (reading, listening, watching, quizzing) — pass
// a fresh array (and a `key` if needed) each time new badges come in.
export function BadgeToast({ badges }: { badges: Badge[] }) {
  const [visible, setVisible] = useState(badges.length > 0);

  useEffect(() => {
    if (badges.length === 0) return;
    setVisible(true);
    const t = setTimeout(() => setVisible(false), 5000);
    return () => clearTimeout(t);
  }, [badges]);

  return (
    <AnimatePresence>
      {visible && badges.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.9 }}
          className="fixed bottom-6 left-1/2 z-[60] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 rounded-2xl border-2 border-accent bg-surface p-4 shadow-xl"
        >
          {badges.map((b) => (
            <div key={b.code} className="flex items-center gap-3">
              <span className="text-3xl">{b.emoji}</span>
              <div>
                <p className="font-display text-sm font-bold text-navy">Badge unlocked: {b.name}!</p>
                <p className="text-xs text-muted">{b.description}</p>
              </div>
            </div>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
