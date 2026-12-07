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

export async function getContinueLearning(userId: string) {
  return db.readingHistory.findMany({
    where: { userId },
    orderBy: { readAt: "desc" },
    take: 5,
    include: { cluster: true, topic: true },
  });
}
