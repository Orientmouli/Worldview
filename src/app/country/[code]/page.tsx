import Link from "next/link";
import { notFound } from "next/navigation";
import { getCountry, flagEmoji } from "@/lib/countries";
import { getNewsForCountry } from "@/lib/dashboard";
import { NewsCard } from "@/components/news/news-card";
import { EmptyState } from "@/components/empty-state";

export default async function CountryProfilePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const country = getCountry(code);
  if (!country) notFound();

  const news = await getNewsForCountry(country.code);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Link href="/explorer" className="text-sm text-accent hover:underline">
        ← Back to World Explorer
      </Link>

      <div className="mt-4 flex items-center gap-4">
        <span className="text-5xl">{flagEmoji(country.code)}</span>
        <div>
          <h1 className="font-display text-3xl font-bold text-navy">{country.name}</h1>
          <p className="text-sm text-muted">
            {country.subregion || country.continent}
            {country.popEst ? ` · ~${(country.popEst / 1_000_000).toFixed(1)}M people` : ""}
          </p>
        </div>
      </div>

      <section className="mt-8">
        <h2 className="font-display text-xl font-bold text-navy">
          Current news{" "}
          <span className="text-sm font-normal text-muted">({news.length})</span>
        </h2>

        {news.length === 0 ? (
          <EmptyState
            title="Nothing tagged to this country yet"
            description={`No current story mentions ${country.name} by name. Check back after the next news cycle, or explore other countries.`}
          />
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {news.map((c) => (
              <NewsCard key={c.id} cluster={c} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
