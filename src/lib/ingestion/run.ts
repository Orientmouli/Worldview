import { db } from "@/lib/db";
import { notifyFollowersOfUpdate } from "@/lib/push";
import { SEED_SOURCES } from "./sources";
import { fetchRssFeed } from "./rss";
import { fetchGdeltArticles } from "./gdelt";
import { classifyCategory, classifyRegion } from "./categorize";
import { matchCountryCodes } from "@/lib/countries";
import {
  CLUSTER_SIMILARITY_THRESHOLD,
  CLUSTER_TIME_WINDOW_HOURS,
  dedupeHash,
  titleSimilarity,
} from "./dedupe";
import type { RawArticle } from "./types";

export type IngestionSummary = {
  sourcesProcessed: number;
  articlesFetched: number;
  articlesInserted: number;
  articlesSkippedDuplicate: number;
  clustersCreated: number;
  errors: { source: string; message: string }[];
};

async function ensureSources() {
  for (const seed of SEED_SOURCES) {
    await db.newsSource.upsert({
      where: { name: seed.name },
      update: {},
      create: {
        name: seed.name,
        type: seed.type,
        feedUrl: seed.feedUrl,
        homepageUrl: seed.homepageUrl,
        licenseNote: seed.licenseNote,
      },
    });
  }
}

async function findOrCreateCluster(
  article: RawArticle,
  category: string,
  region: ReturnType<typeof classifyRegion>,
  countryCodes: string[]
) {
  const windowStart = new Date(Date.now() - CLUSTER_TIME_WINDOW_HOURS * 60 * 60 * 1000);

  const candidates = await db.newsCluster.findMany({
    where: { category, region, createdAt: { gte: windowStart } },
    select: { id: true, title: true, countryCodes: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  for (const candidate of candidates) {
    if (titleSimilarity(candidate.title, article.title) >= CLUSTER_SIMILARITY_THRESHOLD) {
      // A later article in the same cluster can mention countries the first
      // one didn't (e.g. a follow-up naming the mediating country) — merge
      // rather than overwrite.
      const merged = [...new Set([...candidate.countryCodes, ...countryCodes])];
      if (merged.length > candidate.countryCodes.length) {
        await db.newsCluster.update({ where: { id: candidate.id }, data: { countryCodes: merged } });
      }
      return { id: candidate.id, created: false };
    }
  }

  const isBreaking =
    /breaking/i.test(article.title) ||
    Date.now() - article.publishedAt.getTime() < 3 * 60 * 60 * 1000;

  const cluster = await db.newsCluster.create({
    data: {
      title: article.title,
      summary: article.summary,
      category,
      region,
      heroImageUrl: article.imageUrl,
      eventDate: article.publishedAt,
      isBreaking,
      countryCodes,
    },
    select: { id: true },
  });

  return { id: cluster.id, created: true };
}

export async function runIngestion(): Promise<IngestionSummary> {
  await ensureSources();

  const sources = await db.newsSource.findMany({ where: { isActive: true } });
  const summary: IngestionSummary = {
    sourcesProcessed: 0,
    articlesFetched: 0,
    articlesInserted: 0,
    articlesSkippedDuplicate: 0,
    clustersCreated: 0,
    errors: [],
  };

  for (const source of sources) {
    summary.sourcesProcessed++;
    let rawArticles: RawArticle[] = [];

    try {
      rawArticles = source.type === "GDELT" ? await fetchGdeltArticles() : await fetchRssFeed(source.feedUrl!);
    } catch (err) {
      summary.errors.push({ source: source.name, message: (err as Error).message });
      continue;
    }

    summary.articlesFetched += rawArticles.length;

    for (const raw of rawArticles) {
      const hash = dedupeHash(source.name, raw.title);

      const exists = await db.newsArticle.findFirst({
        where: { OR: [{ url: raw.url }, { dedupeHash: hash }] },
        select: { id: true },
      });
      if (exists) {
        summary.articlesSkippedDuplicate++;
        continue;
      }

      const classifyText = `${raw.title} ${raw.summary}`;
      const category = classifyCategory(classifyText);
      const region = classifyRegion(classifyText);
      const countryCodes = matchCountryCodes(classifyText);

      const { id: clusterId, created } = await findOrCreateCluster(raw, category, region, countryCodes);
      if (created) summary.clustersCreated++;

      try {
        await db.newsArticle.create({
          data: {
            title: raw.title,
            summary: raw.summary,
            url: raw.url,
            imageUrl: raw.imageUrl,
            author: raw.author,
            publishedAt: raw.publishedAt,
            dedupeHash: hash,
            sourceId: source.id,
            clusterId,
          },
        });
        summary.articlesInserted++;

        // A new article joining a cluster that already existed before this run is a
        // genuine update to a story already in the system — record it so users who
        // saved/followed that story can be notified.
        if (!created) {
          await db.newsUpdate.create({
            data: {
              clusterId,
              content: raw.title,
              occurredAt: raw.publishedAt,
              sourceUrl: raw.url,
            },
          });
          // Best-effort — a push failure should never fail the ingestion run.
          await notifyFollowersOfUpdate(clusterId, { content: raw.title }).catch(() => {});
        }
      } catch (err) {
        // Unique constraint race (two overlapping ingestion runs) — safe to skip.
        summary.articlesSkippedDuplicate++;
        void err;
      }
    }

    await db.newsSource.update({ where: { id: source.id }, data: { lastFetchedAt: new Date() } });
  }

  return summary;
}
