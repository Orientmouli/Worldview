import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { getUserAchievements } from "@/lib/activity";
import { PushSubscribeToggle } from "@/components/push-subscribe-toggle";
import { ThemePicker } from "@/components/theme-picker";
import { isThemeColorValue } from "@/lib/theme-colors";

export default async function AccountPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const profile = await db.userProfile.findUnique({
    where: { userId: session.user.id },
    select: { themeColor: true },
  });

  const [savedArticles, savedTopics, history, achievements] = await Promise.all([
    db.savedArticle.findMany({ where: { userId: session.user.id }, include: { cluster: true }, orderBy: { savedAt: "desc" } }),
    db.savedTopic.findMany({ where: { userId: session.user.id }, include: { topic: true }, orderBy: { savedAt: "desc" } }),
    db.readingHistory.findMany({
      where: { userId: session.user.id },
      include: { cluster: true, topic: true },
      orderBy: { readAt: "desc" },
      take: 20,
    }),
    getUserAchievements(session.user.id),
  ]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-navy">Your account</h1>
      <p className="mt-1 text-sm text-muted">{session.user.email}</p>

      <section className="mt-8 rounded-3xl border-2 border-border bg-surface p-5">
        <div className="flex flex-wrap items-center gap-6">
          <div>
            <p className="text-3xl font-bold text-accent">🔥 {achievements.currentStreak}</p>
            <p className="text-xs text-muted">day streak {achievements.longestStreak > achievements.currentStreak ? `(best: ${achievements.longestStreak})` : ""}</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-navy">{achievements.totalReads}</p>
            <p className="text-xs text-muted">stories read</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-navy">{achievements.totalAudioListens}</p>
            <p className="text-xs text-muted">podcasts listened</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-navy">{achievements.totalVideoWatches}</p>
            <p className="text-xs text-muted">briefings watched</p>
          </div>
        </div>

        <h2 className="mt-6 font-display text-lg font-bold text-navy">Badges</h2>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {achievements.badges.map((b) => (
            <div
              key={b.code}
              className={`rounded-2xl border-2 p-3 text-center ${
                b.earned ? "border-accent bg-accent/5" : "border-border opacity-40"
              }`}
              title={b.description}
            >
              <p className="text-2xl">{b.emoji}</p>
              <p className="mt-1 text-xs font-semibold text-navy">{b.name}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 border-t border-border pt-4">
          <PushSubscribeToggle />
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-xl font-bold text-navy">Your theme</h2>
        <p className="mt-1 text-sm text-muted">Pick the colors you see across the whole app — just for you.</p>
        <div className="mt-3">
          <ThemePicker
            mode="inline"
            currentTheme={isThemeColorValue(profile?.themeColor) ? profile.themeColor : null}
          />
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-xl font-bold text-navy">Saved news</h2>
        {savedArticles.length === 0 ? (
          <p className="mt-2 text-sm text-muted">Nothing saved yet.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {savedArticles.map((s) => (
              <li key={s.id}>
                <Link href={`/news/${s.cluster.id}`} className="text-accent hover:underline">
                  {s.cluster.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-8">
        <h2 className="font-display text-xl font-bold text-navy">Saved history topics</h2>
        {savedTopics.length === 0 ? (
          <p className="mt-2 text-sm text-muted">Nothing saved yet.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {savedTopics.map((s) => (
              <li key={s.id}>
                <Link href={`/history/${s.topic.slug}`} className="text-accent hover:underline">
                  {s.topic.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-8">
        <h2 className="font-display text-xl font-bold text-navy">Reading history</h2>
        {history.length === 0 ? (
          <p className="mt-2 text-sm text-muted">Nothing read yet.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {history.map((h) => (
              <li key={h.id} className="text-sm">
                <Link
                  href={h.cluster ? `/news/${h.cluster.id}` : `/history/${h.topic?.slug}`}
                  className="text-accent hover:underline"
                >
                  {h.cluster?.title ?? h.topic?.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
