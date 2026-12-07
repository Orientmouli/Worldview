import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export default async function AccountPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const [savedArticles, savedTopics, history] = await Promise.all([
    db.savedArticle.findMany({ where: { userId: session.user.id }, include: { cluster: true }, orderBy: { savedAt: "desc" } }),
    db.savedTopic.findMany({ where: { userId: session.user.id }, include: { topic: true }, orderBy: { savedAt: "desc" } }),
    db.readingHistory.findMany({
      where: { userId: session.user.id },
      include: { cluster: true, topic: true },
      orderBy: { readAt: "desc" },
      take: 20,
    }),
  ]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-navy">Your account</h1>
      <p className="mt-1 text-sm text-muted">{session.user.email}</p>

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
