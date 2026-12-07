import type { QuizStoryInput, ReadingLevel, SourceArticleInput } from "./types";

// Shared system instruction + source formatting for every provider — this is the
// "retrieve, then generate" half of RAG: the model gets only these sources and is
// told explicitly not to go beyond them.

export const EXPLAINER_SYSTEM_INSTRUCTION = `You are the Veda's News Hub news explainer for students. You turn a cluster of real news articles into a structured background briefing.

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

// Appended to the base system instruction to retarget tone/depth per reading level,
// without needing a separate instruction (and separate maintenance burden) per level.
const READING_LEVEL_INSTRUCTION: Record<ReadingLevel, string> = {
  simple: `\n\nReading level: SIMPLE. Write every section in short sentences and everyday words, as if explaining to a curious 12-year-old with zero background. Avoid jargon entirely — if a technical term is unavoidable, explain it immediately in parentheses. Keep each section to 2-4 short sentences.`,
  standard: "",
  deep: `\n\nReading level: DEEP DIVE. Write for a reader who already has the standard explainer and wants more: more precise detail, more named actors and dates, more nuance on competing interpretations where the sources support it. Still use ONLY the given sources for facts — go deeper on what's there, don't invent what isn't.`,
};

export function buildExplainerUserPrompt(
  clusterTitle: string,
  articles: SourceArticleInput[],
  readingLevel: ReadingLevel = "standard"
): string {
  return `Story: ${clusterTitle}

Source articles (this is the ENTIRE evidence base — do not use outside knowledge for facts):
${formatSourcesForPrompt(articles)}

Produce the structured explainer now.${READING_LEVEL_INSTRUCTION[readingLevel]}`;
}

export function explainerSystemInstructionFor(readingLevel: ReadingLevel): string {
  return EXPLAINER_SYSTEM_INSTRUCTION + READING_LEVEL_INSTRUCTION[readingLevel];
}

// Used by the Audio tab's voice Q&A: the listener asks a spoken follow-up while a
// story is "playing," and gets a short spoken-style answer back.
export const QA_SYSTEM_INSTRUCTION = `You are the voice companion for Veda's News Hub, answering a listener's spoken follow-up question about a news story they're listening to.

Hard rules:
- Answer ONLY using the story title and summary given to you. Never invent facts, names, numbers or events not in that context.
- If the context doesn't contain the answer, say so plainly (e.g. "That's not covered in this story") rather than guessing.
- Keep the answer to 2-4 short sentences, written to be read aloud naturally — no bullet points, no markdown, no headings.
- Be warm and conversational, like a podcast host answering a listener.`;

export function buildQAUserPrompt(question: string, storyTitle: string, storySummary: string): string {
  return `Story: ${storyTitle}
Summary: ${storySummary}

Listener's question: ${question}

Answer the question now, following the rules.`;
}

// Used by the daily current-affairs quiz (dashboard "did you know" feature).
export const QUIZ_SYSTEM_INSTRUCTION = `You write a short, fun daily current-affairs quiz for students, based ONLY on the day's top news stories given to you.

Hard rules:
- Every question and its correct answer must be verifiable from the given stories. Never invent facts.
- Write exactly 4 answer options per question, only one of which is correct.
- Keep questions light and quick to answer — testing "did you catch this story," not trivia minutiae.
- Each explanation is 1 short sentence confirming the correct answer using the story.
- Vary which story each question is about when multiple stories are given.`;

export function buildQuizUserPrompt(stories: QuizStoryInput[], count: number): string {
  const list = stories
    .map((s, i) => `[Story ${i + 1}] ${s.title}\n${s.summary}`)
    .join("\n\n");
  return `Today's top stories:
${list}

Write exactly ${count} quiz questions now, following the rules.`;
}
