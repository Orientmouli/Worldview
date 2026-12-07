import type { RawArticle } from "./types";

type GdeltArticle = {
  url: string;
  title: string;
  seendate: string; // "YYYYMMDDHHMMSSZ"
  socialimage?: string;
  domain?: string;
  language?: string;
};

function parseGdeltDate(seendate: string): Date {
  // "20261207T143000Z" -> ISO
  const iso = seendate.replace(
    /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/,
    "$1-$2-$3T$4:$5:$6Z"
  );
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

const GDELT_QUERIES = [
  "sourcelang:english (world OR international OR diplomacy OR summit OR treaty)",
];

export async function fetchGdeltArticles(maxRecords = 75): Promise<RawArticle[]> {
  const results: RawArticle[] = [];

  for (const query of GDELT_QUERIES) {
    const url = `https://api.gdeltproject.org/api/v2/doc/doc?query=${encodeURIComponent(
      query
    )}&mode=artlist&maxrecords=${maxRecords}&format=json&sort=hybridrel`;

    const res = await fetch(url, { headers: { "User-Agent": "WorldViewBot/1.0" } });
    if (!res.ok) continue;

    const data = (await res.json().catch(() => null)) as { articles?: GdeltArticle[] } | null;
    if (!data?.articles) continue;

    for (const a of data.articles) {
      if (!a.title || !a.url) continue;
      results.push({
        title: a.title.trim(),
        summary: a.title.trim(),
        url: a.url,
        imageUrl: a.socialimage ?? null,
        author: null,
        publishedAt: parseGdeltDate(a.seendate),
      });
    }
  }

  return results;
}
