import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { auth } from "@/auth";
import {
  getBreakingNews,
  getContinueLearning,
  getCountriesWithNews,
  getDailyBriefing,
  getHeroStory,
  getRegionalNews,
  getTopStories,
  getTrendingCategories,
} from "@/lib/dashboard";
import { NewsCard } from "@/components/news/news-card";
import { EmptyState } from "@/components/empty-state";
import { WorldMap } from "@/components/map/world-map";
import Image from "next/image";

const REGION_LABELS: Record<string, string> = {
  ASIA: "Asia",
  EUROPE: "Europe",
  NORTH_AMERICA: "North America",
  SOUTH_AMERICA: "South America",
  AFRICA: "Africa",
  MIDDLE_EAST: "Middle East",
  OCEANIA: "Oceania",
};

export default async function DashboardPage() {
  const session = await auth();
  const hero = await getHeroStory();
  const breaking = await getBreakingNews(hero?.id);
  const topStories = await getTopStories([hero?.id, ...breaking.map((b) => b.id)].filter(Boolean) as string[]);
  const regional = await getRegionalNews();
  const trending = await getTrendingCategories();
  const briefing = await getDailyBriefing();
  const continueLearning = session?.user?.id ? await getContinueLearning(session.user.id) : [];
  const countriesWithNews = await getCountriesWithNews();

  if (!hero) {
    return (
      <EmptyState
        title="No news has been ingested yet"
        description="Trigger the ingestion pipeline at /api/ingest (with your CRON_SECRET) to pull real headlines from GDELT, BBC, Al Jazeera, DW and France 24, or wait for the daily scheduled run."
      />
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Hero */}
      <Link href={`/news/${hero.id}`} className="group block">
        <div className="relative h-[28rem] w-full overflow-hidden rounded-xl bg-navy">
          {hero.heroImageUrl && (
            <Image
              src={hero.heroImageUrl}
              alt=""
              fill
              unoptimized
              className="object-cover opacity-80 transition-opacity group-hover:opacity-70"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          <div className="absolute bottom-0 left-0 p-6 sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-widest text-accent-light">
              {REGION_LABELS[hero.region] ?? "Global"} · {hero.category}
            </p>
            <h1 className="mt-2 max-w-3xl font-display text-3xl font-bold text-white sm:text-5xl">
              {hero.title}
            </h1>
            <p className="mt-3 max-w-2xl text-sm text-white/80 sm:text-base">{hero.summary}</p>
            <p className="mt-4 text-xs text-white/60">
              {hero.articles[0]?.source.name} · {formatDistanceToNow(hero.createdAt, { addSuffix: true })}
            </p>
          </div>
        </div>
      </Link>

      {/* Breaking news ticker */}
      {breaking.length > 0 && (
        <section className="mt-8 border-y border-border py-3">
          <div className="flex items-center gap-4 overflow-x-auto">
            <span className="shrink-0 rounded bg-accent px-2 py-1 text-xs font-bold uppercase text-white">
              Breaking
            </span>
            {breaking.map((c) => (
              <Link
                key={c.id}
                href={`/news/${c.id}`}
                className="shrink-0 whitespace-nowrap text-sm text-charcoal hover:text-accent"
              >
                {c.title}
                <span className="ml-2 text-xs text-muted">
                  {c.articles[0]?.source.name}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Top stories */}
      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold text-navy">Top World Stories</h2>
        <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {topStories.map((c) => (
            <NewsCard key={c.id} cluster={c} />
          ))}
        </div>
      </section>

      {/* World map */}
      <section className="mt-10">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-2xl font-bold text-navy">🌍 Where in the World</h2>
          <Link href="/explorer" className="text-sm text-accent hover:underline">
            Open World Explorer
          </Link>
        </div>
        <p className="mt-1 text-sm text-muted">
          Countries with current news are highlighted — tap to open the full explorer.
        </p>
        <div className="mt-4">
          <WorldMap countriesWithNews={countriesWithNews} variant="compact" />
        </div>
      </section>

      {/* Trending topics */}
      {trending.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-2xl font-bold text-navy">Trending Topics</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {trending.map((t) => (
              <Link
                key={t.category}
                href={`/news?category=${encodeURIComponent(t.category)}`}
                className="rounded-full border border-border bg-surface px-4 py-2 text-sm capitalize hover:border-accent hover:text-accent"
              >
                {t.category} <span className="text-muted">· {t.count}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Daily briefing */}
      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold text-navy">Daily Briefing</h2>
        <p className="mt-1 text-sm text-muted">
          Today&rsquo;s most important developments. Open any story for the full plain-English explainer.
        </p>
        <ol className="mt-4 divide-y divide-border rounded-lg border border-border bg-surface">
          {briefing.map((c, i) => (
            <li key={c.id}>
              <Link href={`/news/${c.id}`} className="flex gap-4 p-4 hover:bg-background">
                <span className="font-display text-xl text-muted">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <p className="font-medium text-navy">{c.title}</p>
                  <p className="mt-1 line-clamp-1 text-sm text-muted">{c.summary}</p>
                </div>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {/* Regional news */}
      {regional.map(({ region, clusters }) => (
        <section key={region} className="mt-10">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-2xl font-bold text-navy">{REGION_LABELS[region]}</h2>
            <Link href={`/news?region=${region}`} className="text-sm text-accent hover:underline">
              See all
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {clusters.map((c) => (
              <NewsCard key={c.id} cluster={c} />
            ))}
          </div>
        </section>
      ))}

      {/* Continue learning */}
      <section className="mt-10 mb-4">
        <h2 className="font-display text-2xl font-bold text-navy">Continue Learning</h2>
        {!session?.user ? (
          <p className="mt-3 text-sm text-muted">
            <Link href="/login" className="text-accent hover:underline">
              Sign in
            </Link>{" "}
            to track your reading history and pick up where you left off.
          </p>
        ) : continueLearning.length === 0 ? (
          <p className="mt-3 text-sm text-muted">Read a story or history topic and it&rsquo;ll show up here.</p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {continueLearning.map((h) => (
              <Link
                key={h.id}
                href={h.cluster ? `/news/${h.cluster.id}` : `/history/${h.topic?.slug}`}
                className="rounded-lg border border-border bg-surface p-4 hover:border-accent"
              >
                <p className="text-xs uppercase text-muted">{h.cluster ? "News" : "History"}</p>
                <p className="font-medium text-navy">{h.cluster?.title ?? h.topic?.title}</p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
