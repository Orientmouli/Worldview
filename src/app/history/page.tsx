import Link from "next/link";
import { db } from "@/lib/db";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/empty-state";

export default async function HistoryArchivePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;

  const topics = await db.historicalTopic.findMany({
    where: { category: category || undefined },
    orderBy: { title: "asc" },
  });

  const categories = await db.historicalTopic.findMany({
    distinct: ["category"],
    select: { category: true },
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-navy">Political History Archive</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        A searchable library of the wars, treaties, revolutions, and organisations that shaped
        today&rsquo;s international system. Use the search bar above to find a topic by name, era, or
        country.
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        <Link
          href="/history"
          className={`rounded-full border px-3 py-1 text-sm ${!category ? "border-accent text-accent" : "border-border text-muted"}`}
        >
          All
        </Link>
        {categories.map((c) => (
          <Link
            key={c.category}
            href={`/history?category=${encodeURIComponent(c.category)}`}
            className={`rounded-full border px-3 py-1 text-sm ${category === c.category ? "border-accent text-accent" : "border-border text-muted"}`}
          >
            {c.category}
          </Link>
        ))}
      </div>

      {topics.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            title="No topics in this category yet"
            description="The archive is seeded incrementally — more topics across world wars, decolonisation, revolutions, and international organisations are added over time."
          />
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((t) => (
            <Link key={t.id} href={`/history/${t.slug}`}>
              <Card className="h-full">
                <CardContent className="pt-5">
                  <p className="text-xs font-medium uppercase tracking-wide text-accent">{t.category}</p>
                  <CardTitle className="mt-1">{t.title}</CardTitle>
                  <CardDescription className="mt-2 line-clamp-3">{t.summary}</CardDescription>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
