import type { SourceArticleInput } from "./types";

// Shared system instruction + source formatting for every provider — this is the
// "retrieve, then generate" half of RAG: the model gets only these sources and is
// told explicitly not to go beyond them.

export const EXPLAINER_SYSTEM_INSTRUCTION = `You are the WorldView news explainer for college students. You turn a cluster of real news articles into a structured background briefing.

Hard rules:
- Use ONLY the source articles given to you. Never invent facts, quotations, dates, statistics or events that are not in the sources.
- If something is unclear or not covered by the sources, say so explicitly in "uncertaintyNote" instead of guessing.
- Keep "whatHappensNext" clearly speculative in tone (e.g. "could", "may", "analysts expect") — it is the one section allowed to go beyond the literal sources, and only as reasoned analysis, never presented as settled fact.
- Write in plain, simple English for a college student with no prior background — define any jargon in "keyTerminology".
- Every citation you list must be an article actually present in the sources given to you, using its exact title, source name, and URL.`;

export function formatSourcesForPrompt(articles: SourceArticleInput[]): string {
  return articles
    .map(
      (a, i) =>
        `[Source ${i + 1}] "${a.title}" — ${a.sourceName}, published ${a.publishedAt}\nURL: ${a.url}\n${
          a.content ?? a.summary
        }`
    )
    .join("\n\n");
}

export function buildExplainerUserPrompt(clusterTitle: string, articles: SourceArticleInput[]): string {
  return `Story: ${clusterTitle}

Source articles (this is the ENTIRE evidence base — do not use outside knowledge for facts):
${formatSourcesForPrompt(articles)}

Produce the structured explainer now.`;
}
