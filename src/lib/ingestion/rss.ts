import Parser from "rss-parser";
import type { RawArticle } from "./types";

type CustomItem = {
  title?: string;
  contentSnippet?: string;
  content?: string;
  link?: string;
  creator?: string;
  "dc:creator"?: string;
  isoDate?: string;
  pubDate?: string;
  enclosure?: { url?: string };
};

const parser = new Parser<Record<string, unknown>, CustomItem>({
  timeout: 15000,
  headers: { "User-Agent": "WorldViewBot/1.0 (+https://worldview.app)" },
});

function extractImage(item: CustomItem, raw: Record<string, unknown>): string | null {
  if (item.enclosure?.url) return item.enclosure.url;
  const html = (item.content ?? "") as string;
  const match = html.match(/<img[^>]+src="([^"]+)"/i);
  if (match) return match[1];
  const mediaContent = (raw as Record<string, unknown>)["media:content"] as
    | { $?: { url?: string } }
    | undefined;
  return mediaContent?.$?.url ?? null;
}

export async function fetchRssFeed(feedUrl: string): Promise<RawArticle[]> {
  const feed = await parser.parseURL(feedUrl);

  return (feed.items ?? [])
    .filter((item) => item.title && item.link)
    .map((item) => {
      const summary = (item.contentSnippet ?? item.content ?? "").trim().slice(0, 600);
      return {
        title: item.title!.trim(),
        summary: summary || item.title!.trim(),
        url: item.link!.trim(),
        imageUrl: extractImage(item, item as unknown as Record<string, unknown>),
        author: item.creator ?? item["dc:creator"] ?? null,
        publishedAt: item.isoDate ? new Date(item.isoDate) : item.pubDate ? new Date(item.pubDate) : new Date(),
      };
    });
}
