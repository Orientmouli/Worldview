"use client";

import { useState } from "react";
import { Bookmark } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function SaveButton({
  clusterId,
  topicId,
  initiallySaved,
  signedIn,
}: {
  clusterId?: string;
  topicId?: string;
  initiallySaved: boolean;
  signedIn: boolean;
}) {
  const [saved, setSaved] = useState(initiallySaved);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function toggle() {
    if (!signedIn) {
      router.push("/login");
      return;
    }
    setLoading(true);
    const res = await fetch("/api/saved", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clusterId, topicId }),
    });
    const data = await res.json();
    setSaved(Boolean(data.saved));
    setLoading(false);
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Button variant={saved ? "accent" : "outline"} size="sm" onClick={toggle} disabled={loading}>
        <Bookmark className="h-4 w-4" fill={saved ? "currentColor" : "none"} />
        {saved ? "Saved" : "Save"}
      </Button>
      {clusterId && !saved && (
        <p className="text-xs text-muted">💌 Save to get notified when this updates.</p>
      )}
    </div>
  );
}
