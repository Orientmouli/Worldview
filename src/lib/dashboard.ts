import { db } from "@/lib/db";

export async function getHeroStory() {
  return db.newsCluster.findFirst({
    where: { heroImageUrl: { not: null } },
    orderBy: [{ isBreaking: "desc" }, { createdAt: "desc" }],
    include: { articles: { include: { source: true }, take: 1, orderBy: { publishedAt: "desc" } } },
  });
}

export async function getBreakingNews(excludeId?: string) {
  return db.newsCluster.findMany({
    where: { isBreaking: true, id: excludeId ? { not: excludeId } : undefined },
    orderBy: { createdAt: "desc" },
    take: 8,
    include: { articles: { include: { source: true }, take: 1, orderBy: { publishedAt: "desc" } } },
  });
}

export async function getTopStories(excludeIds: string[] = [], take = 9) {
  return db.newsCluster.findMany({
    where: { id: { notIn: excludeIds } },
    orderBy: { createdAt: "desc" },
    take,
    include: { articles: { include: { source: true }, take: 1, orderBy: { publishedAt: "desc" } } },
  });
}

const REGIONS = ["ASIA", "EUROPE", "NORTH_AMERICA", "SOUTH_AMERICA", "AFRICA", "MIDDLE_EAST", "OCEANIA"] as const;

export async function getRegionalNews() {
  const byRegion = await Promise.all(
    REGIONS.map(async (region) => ({
      region,
      clusters: await db.newsCluster.findMany({
        where: { region },
        orderBy: { createdAt: "desc" },
        take: 4,
        include: { articles: { include: { source: true }, take: 1, orderBy: { publishedAt: "desc" } } },
      }),
    }))
  );
  return byRegion.filter((r) => r.clusters.length > 0);
}

export async function getTrendingCategories() {
  const since = new Date(Date.now() - 48 * 60 * 60 * 1000);
  const grouped = await db.newsCluster.groupBy({
    by: ["category"],
    where: { createdAt: { gte: since } },
    _count: { category: true },
    orderBy: { _count: { category: "desc" } },
    take: 8,
  });
  return grouped.map((g) => ({ category: g.category, count: g._count.category }));
}

export async function getDailyBriefing(take = 10) {
  return db.newsCluster.findMany({
    orderBy: { createdAt: "desc" },
    take,
    select: { id: true, title: true, summary: true, category: true, region: true },
  });
}

// Which countries currently have news, for the Stage 5 world map. countryCodes is a
// Postgres text array, so the "which codes appear and how often" aggregation happens
// in JS rather than via a SQL groupBy (not worth a raw query at this data volume).
export async function getCountriesWithNews(since = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000)) {
  const clusters = await db.newsCluster.findMany({
    where: { countryCodes: { isEmpty: false }, createdAt: { gte: since } },
    select: { countryCodes: true, id: true, isBreaking: true },
    orderBy: { createdAt: "desc" },
  });

  const byCode = new Map<string, { code: string; count: number; latestClusterId: string; hasBreaking: boolean }>();
  for (const c of clusters) {
    for (const code of c.countryCodes) {
      const existing = byCode.get(code);
      if (existing) {
        existing.count++;
        existing.hasBreaking ||= c.isBreaking;
      } else {
        byCode.set(code, { code, count: 1, latestClusterId: c.id, hasBreaking: c.isBreaking });
      }
    }
  }

  return [...byCode.values()];
}

export async function getNewsForCountry(code: string, take = 20) {
  return db.newsCluster.findMany({
    where: { countryCodes: { has: code } },
    orderBy: { createdAt: "desc" },
    take,
    include: { articles: { include: { source: true }, take: 1, orderBy: { publishedAt: "desc" } } },
  });
}

export async function getContinueLearning(userId: string) {
  return db.readingHistory.findMany({
    where: { userId },
    orderBy: { readAt: "desc" },
    take: 5,
    include: { cluster: true, topic: true },
  });
}
