import { db } from "@/lib/db";
import { NewsCard } from "@/components/news/news-card";
import { EmptyState } from "@/components/empty-state";

const REGION_LABELS: Record<string, string> = {
  ASIA: "Asia",
  EUROPE: "Europe",
  NORTH_AMERICA: "North America",
  SOUTH_AMERICA: "South America",
  AFRICA: "Africa",
  MIDDLE_EAST: "Middle East",
  OCEANIA: "Oceania",
  GLOBAL: "Global",
};

export default async function NewsListPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; region?: string }>;
}) {
  const { category, region } = await searchParams;

  const clusters = await db.newsCluster.findMany({
    where: {
      category: category || undefined,
      region: (region as never) || undefined,
    },
    orderBy: { createdAt: "desc" },
    take: 60,
    include: { articles: { include: { source: true }, take: 1, orderBy: { publishedAt: "desc" } } },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-navy">World News</h1>
      <p className="mt-1 text-sm text-muted">
        {category && `Category: ${category}`} {region && `· Region: ${REGION_LABELS[region] ?? region}`}
      </p>

      {clusters.length === 0 ? (
        <EmptyState
          title="No stories match this filter yet"
          description="Ingestion runs daily; check back soon, or browse all stories without a filter."
        />
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {clusters.map((c) => (
            <NewsCard key={c.id} cluster={c} />
          ))}
        </div>
      )}
    </div>
  );
}
