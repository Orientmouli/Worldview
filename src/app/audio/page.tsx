import { getDailyBriefing } from "@/lib/dashboard";
import { AudioPlayer } from "@/components/audio/audio-player";

export default async function AudioPage() {
  const stories = await getDailyBriefing(15);

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-wide text-accent">🎧 Audio</p>
      <h1 className="mt-2 font-display text-3xl font-bold text-navy sm:text-4xl">
        Listen like a podcast
      </h1>
      <p className="mt-3 text-base text-charcoal">
        Tap a story below to hear it read aloud, or hit the mic to ask a follow-up question
        out loud while it plays.
      </p>

      <AudioPlayer stories={stories} />
    </div>
  );
}
