import { createHash } from "crypto";

const STOPWORDS = new Set([
  "the", "a", "an", "of", "in", "on", "at", "to", "for", "and", "or", "is", "are",
  "with", "as", "by", "it", "its", "that", "this", "after", "amid", "over", "says",
  "say", "said", "will", "has", "have", "be", "was", "were",
]);

export function normalizeTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function dedupeHash(sourceName: string, title: string): string {
  return createHash("sha256").update(`${sourceName}::${normalizeTitle(title)}`).digest("hex");
}

function significantWords(title: string): Set<string> {
  return new Set(normalizeTitle(title).split(" ").filter((w) => w.length > 2 && !STOPWORDS.has(w)));
}

/** Jaccard similarity of the "significant" (non-stopword) words in two titles. */
export function titleSimilarity(a: string, b: string): number {
  const wordsA = significantWords(a);
  const wordsB = significantWords(b);
  if (wordsA.size === 0 || wordsB.size === 0) return 0;

  let intersection = 0;
  for (const w of wordsA) if (wordsB.has(w)) intersection++;
  const union = wordsA.size + wordsB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export const CLUSTER_SIMILARITY_THRESHOLD = 0.45;
export const CLUSTER_TIME_WINDOW_HOURS = 48;
