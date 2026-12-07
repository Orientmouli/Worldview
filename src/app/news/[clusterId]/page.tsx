import { notFound } from "next/navigation";
import Image from "next/image";
import { formatDistanceToNow } from "date-fns";
import { ExternalLink } from "lucide-react";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { ExplainerPanel } from "@/components/news/explainer-panel";
import { SaveButton } from "@/components/save-button";
import { ReadingTracker } from "@/components/reading-tracker";
import { ShareButton } from "@/components/share-button";

export default async function NewsDetailPage({ params }: { params: Promise<{ clusterId: string }> }) {
  const { clusterId } = await params;
  const session = await auth();

  const cluster = await db.newsCluster.findUnique({
    where: { id: clusterId },
    include: { articles: { include: { source: true }, orderBy: { publishedAt: "desc" } } },
  });
  if (!cluster) notFound();

  const alreadySaved = session?.user?.id
    ? Boolean(
        await db.savedArticle.findUnique({
          where: { userId_clusterId: { userId: session.user.id, clusterId } },
        })
      )
    : false;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ReadingTracker clusterId={clusterId} />

      <p className="text-xs font-semibold uppercase tracking-wide text-accent">{cluster.category}</p>
      <h1 className="mt-2 font-display text-3xl font-bold text-navy sm:text-4xl">{cluster.title}</h1>
      <p className="mt-3 text-lg text-charcoal">{cluster.summary}</p>

      <div className="mt-4 flex items-start justify-between gap-3">
        <p className="text-sm text-muted">{formatDistanceToNow(cluster.createdAt, { addSuffix: true })}</p>
        <div className="flex items-center gap-2">
          <ShareButton title={cluster.title} text={cluster.summary} url={`/news/${clusterId}`} />
          <SaveButton clusterId={clusterId} initiallySaved={alreadySaved} signedIn={Boolean(session?.user)} />
        </div>
      </div>

      {cluster.heroImageUrl && (
        <div className="relative mt-6 h-72 w-full overflow-hidden rounded-lg">
          <Image src={cluster.heroImageUrl} alt="" fill unoptimized className="object-cover" />
        </div>
      )}

      <section className="mt-8">
        <h2 className="font-display text-xl font-bold text-navy">Reported by</h2>
        <ul className="mt-3 space-y-2">
          {cluster.articles.map((a) => (
            <li key={a.id} className="rounded-md border border-border p-3">
              <a
                href={a.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-sm font-medium text-accent hover:underline"
              >
                {a.title} <ExternalLink className="h-3 w-3" />
              </a>
              <p className="mt-1 text-xs text-muted">
                {a.source.name} · {formatDistanceToNow(a.publishedAt, { addSuffix: true })}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <hr className="my-10 border-border" />

      <ExplainerPanel clusterId={clusterId} />
    </div>
  );
}
