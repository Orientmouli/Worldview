import { db } from "@/lib/db";

export type StoryUpdateNotification = {
  clusterId: string;
  clusterTitle: string;
  updateContent: string;
  occurredAt: Date;
};

// A followed (saved) story has an "unseen" update when a NewsUpdate for its cluster
// was recorded after the user saved it, and the user hasn't read that story again
// since. Only the most recent update per cluster is surfaced.
export async function getUnseenStoryUpdates(
  userId: string,
  limit = 20
): Promise<StoryUpdateNotification[]> {
  const saved = await db.savedArticle.findMany({
    where: { userId },
    select: { clusterId: true, savedAt: true },
  });
  if (saved.length === 0) return [];

  const clusterIds = saved.map((s) => s.clusterId);
  const savedAtByCluster = new Map(saved.map((s) => [s.clusterId, s.savedAt]));

  const [updates, reads] = await Promise.all([
    db.newsUpdate.findMany({
      where: { clusterId: { in: clusterIds } },
      orderBy: { createdAt: "desc" },
      include: { cluster: { select: { title: true } } },
    }),
    db.readingHistory.findMany({
      where: { userId, clusterId: { in: clusterIds } },
      select: { clusterId: true, readAt: true },
    }),
  ]);

  const lastReadByCluster = new Map<string, Date>();
  for (const r of reads) {
    if (!r.clusterId) continue;
    const prev = lastReadByCluster.get(r.clusterId);
    if (!prev || r.readAt > prev) lastReadByCluster.set(r.clusterId, r.readAt);
  }

  const result: StoryUpdateNotification[] = [];
  const seenCluster = new Set<string>();
  for (const u of updates) {
    if (seenCluster.has(u.clusterId)) continue; // keep only the most recent update per cluster
    const savedAt = savedAtByCluster.get(u.clusterId);
    if (!savedAt || u.createdAt <= savedAt) continue; // update predates the save
    const lastRead = lastReadByCluster.get(u.clusterId);
    if (lastRead && lastRead > u.createdAt) continue; // already seen since the update

    seenCluster.add(u.clusterId);
    result.push({
      clusterId: u.clusterId,
      clusterTitle: u.cluster.title,
      updateContent: u.content,
      occurredAt: u.occurredAt,
    });
    if (result.length >= limit) break;
  }

  return result;
}
