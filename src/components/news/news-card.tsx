import Link from "next/link";
import Image from "next/image";
import { formatDistanceToNow } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";

type NewsCardCluster = {
  id: string;
  title: string;
  summary: string;
  heroImageUrl: string | null;
  category: string;
  createdAt: Date;
  articles: { source: { name: string } }[];
};

export function NewsCard({ cluster, size = "default" }: { cluster: NewsCardCluster; size?: "default" | "large" }) {
  const sourceName = cluster.articles[0]?.source.name ?? "Veda's News Hub";

  return (
    <Link href={`/news/${cluster.id}`}>
      <Card className="h-full overflow-hidden">
        {cluster.heroImageUrl && (
          <div className={`relative w-full ${size === "large" ? "h-72" : "h-40"} bg-charcoal/10`}>
            <Image
              src={cluster.heroImageUrl}
              alt=""
              fill
              className="object-cover"
              unoptimized
              sizes="(max-width: 768px) 100vw, 400px"
            />
          </div>
        )}
        <CardContent className="pt-4">
          <p className="text-xs font-medium uppercase tracking-wide text-accent">{cluster.category}</p>
          <h3
            className={`mt-1 font-display leading-snug text-navy ${size === "large" ? "text-2xl" : "text-base"}`}
          >
            {cluster.title}
          </h3>
          <p className="mt-2 line-clamp-2 text-sm text-muted">{cluster.summary}</p>
          <p className="mt-3 text-xs text-muted">
            {sourceName} · {formatDistanceToNow(cluster.createdAt, { addSuffix: true })}
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}
