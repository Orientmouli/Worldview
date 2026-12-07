import Link from "next/link";
import { getCountriesWithNews } from "@/lib/dashboard";
import { getCountry, flagEmoji } from "@/lib/countries";
import { WorldMap } from "@/components/map/world-map";

export default async function ExplorerPage() {
  const countriesWithNews = await getCountriesWithNews();
  const sorted = [...countriesWithNews].sort((a, b) => b.count - a.count);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-navy">🌍 World Explorer</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Every country with a current story is highlighted below. Click a country on the
        map — or in the list — to read what&rsquo;s happening there and see its profile.
      </p>

      <div className="mt-6">
        <WorldMap countriesWithNews={countriesWithNews} variant="full" />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm bg-navy" /> Current news
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm bg-accent" /> Breaking news
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm border border-border bg-surface" /> No current news
        </span>
      </div>

      <section className="mt-10">
        <h2 className="font-display text-xl font-bold text-navy">
          Countries in the news{" "}
          <span className="text-sm font-normal text-muted">({sorted.length})</span>
        </h2>
        {sorted.length === 0 ? (
          <p className="mt-3 text-sm text-muted">
            No stories have been tagged to a country yet. Check back after the next ingestion run.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
            {sorted.map(({ code, count, hasBreaking }) => {
              const country = getCountry(code);
              if (!country) return null;
              return (
                <Link
                  key={code}
                  href={`/country/${code}`}
                  className="flex items-center justify-between gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm hover:border-accent"
                >
                  <span className="flex items-center gap-2 truncate">
                    <span>{flagEmoji(code)}</span>
                    <span className="truncate text-charcoal">{country.name}</span>
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${
                      hasBreaking ? "bg-accent/15 text-accent" : "bg-navy/10 text-navy"
                    }`}
                  >
                    {count}
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
