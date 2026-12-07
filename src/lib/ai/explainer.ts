import { db } from "@/lib/db";
import { getAIProvider } from "./index";
import type { ReadingLevel, SourceArticleInput } from "./types";

/**
 * Returns the cached explainer for a story at the given reading level if one
 * exists; otherwise generates it once via the active AI provider and persists
 * it, so each (story, level) pair is never re-generated on every page view —
 * only the first visitor at that level "pays" for it.
 */
export async function getOrCreateExplanation(clusterId: string, readingLevel: ReadingLevel = "standard") {
  const existing = await db.newsExplanation.findUnique({
    where: { clusterId_readingLevel: { clusterId, readingLevel } },
    include: { citations: true },
  });
  if (existing) return existing;

  const cluster = await db.newsCluster.findUnique({
    where: { id: clusterId },
    include: { articles: { include: { source: true }, orderBy: { publishedAt: "desc" } } },
  });
  if (!cluster) throw new Error(`No NewsCluster found with id ${clusterId}`);
  if (cluster.articles.length === 0) {
    throw new Error(`NewsCluster ${clusterId} has no articles to ground an explainer in.`);
  }

  const sourceInputs: SourceArticleInput[] = cluster.articles.map((a) => ({
    title: a.title,
    summary: a.summary,
    content: a.content,
    sourceName: a.source.name,
    url: a.url,
    publishedAt: a.publishedAt.toISOString(),
  }));

  const provider = getAIProvider();
  const result = await provider.generateExplainer(cluster.title, sourceInputs, readingLevel);

  const created = await db.newsExplanation.create({
    data: {
      clusterId,
      readingLevel,
      sections: result.sections,
      modelProvider: provider.name,
      modelName: provider.model,
      citations: {
        create: result.citations.map((c) => ({
          title: c.title,
          sourceName: c.sourceName,
          url: c.url,
          type: c.type,
        })),
      },
    },
    include: { citations: true },
  });

  return created;
}
