import { db } from "@/lib/db";
import { VideoBriefingPlayer } from "@/components/video/video-briefing-player";

export default async function VideoPage() {
  const slides = await db.newsCluster.findMany({
    orderBy: [{ isBreaking: "desc" }, { createdAt: "desc" }],
    take: 10,
    select: {
      id: true,
      title: true,
      summary: true,
      category: true,
      heroImageUrl: true,
    },
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-wide text-accent">🎬 Video</p>
      <h1 className="mt-2 font-display text-3xl font-bold text-navy sm:text-4xl">
        Today&apos;s 5-Minute Briefing
      </h1>
      <p className="mt-3 text-base text-charcoal">
        Sit back and watch today&apos;s top stories play through, narrated with captions —
        like a quick highlight reel of the day.
      </p>

      <VideoBriefingPlayer slides={slides} />
    </div>
  );
}
