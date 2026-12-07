// Seed list of free, legally-aggregatable news sources. Headlines + summaries +
// links are used with attribution (standard RSS aggregation practice); full
// article text is never stored unless a source's own license permits it.

export const SEED_SOURCES = [
  {
    name: "BBC World",
    type: "RSS" as const,
    feedUrl: "http://feeds.bbci.co.uk/news/world/rss.xml",
    homepageUrl: "https://www.bbc.com/news/world",
    licenseNote: "Public RSS feed; headline/summary/link aggregation with attribution.",
  },
  {
    name: "Al Jazeera",
    type: "RSS" as const,
    feedUrl: "https://www.aljazeera.com/xml/rss/all.xml",
    homepageUrl: "https://www.aljazeera.com",
    licenseNote: "Public RSS feed; headline/summary/link aggregation with attribution.",
  },
  {
    name: "Deutsche Welle",
    type: "RSS" as const,
    feedUrl: "https://rss.dw.com/xml/rss-en-world",
    homepageUrl: "https://www.dw.com/en/top-stories/world/s-1429",
    licenseNote: "Public RSS feed; headline/summary/link aggregation with attribution.",
  },
  {
    name: "France 24",
    type: "RSS" as const,
    feedUrl: "https://www.france24.com/en/rss",
    homepageUrl: "https://www.france24.com/en/",
    licenseNote: "Public RSS feed; headline/summary/link aggregation with attribution.",
  },
  {
    name: "GDELT",
    type: "GDELT" as const,
    feedUrl: null,
    homepageUrl: "https://www.gdeltproject.org/",
    licenseNote: "Free public API (GDELT DOC 2.0); headline/link aggregation with attribution.",
  },
] as const;
