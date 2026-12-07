"use client";

import { useEffect, useState } from "react";
import { BadgeToast } from "@/components/badge-toast";

type Badge = { code: string; name: string; description: string; emoji: string };

export function ReadingTracker({ clusterId, topicId }: { clusterId?: string; topicId?: string }) {
  const [newBadges, setNewBadges] = useState<Badge[]>([]);

  useEffect(() => {
    fetch("/api/reading-history", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clusterId, topicId }),
    })
      .then((res) => res.json())
      .then((data) => setNewBadges(data.newBadges ?? []))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <BadgeToast badges={newBadges} />;
}
