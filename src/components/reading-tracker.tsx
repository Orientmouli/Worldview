"use client";

import { useEffect } from "react";

export function ReadingTracker({ clusterId, topicId }: { clusterId?: string; topicId?: string }) {
  useEffect(() => {
    fetch("/api/reading-history", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clusterId, topicId }),
    }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
