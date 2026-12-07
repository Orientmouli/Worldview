import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = url.searchParams.get("q")?.trim() ?? "";
  if (!q || q.length < 2) return NextResponse.json({ results: [] });

  const [clusters, topics] = await Promise.all([
    db.newsCluster.findMany({
      where: { OR: [{ title: { contains: q, mode: "insensitive" } }, { summary: { contains: q, mode: "insensitive" } }] },
      select: { id: true, title: true, summary: true },
      take: 8,
      orderBy: { createdAt: "desc" },
    }),
    db.historicalTopic.findMany({
      where: { OR: [{ title: { contains: q, mode: "insensitive" } }, { summary: { contains: q, mode: "insensitive" } }] },
      select: { id: true, slug: true, title: true, summary: true },
      take: 8,
    }),
  ]);

  const results = [
    ...clusters.map((c) => ({ id: c.id, type: "news" as const, title: c.title, summary: c.summary, href: `/news/${c.id}` })),
    ...topics.map((t) => ({ id: t.id, type: "history" as const, title: t.title, summary: t.summary, href: `/history/${t.slug}` })),
  ];

  return NextResponse.json({ results });
}
