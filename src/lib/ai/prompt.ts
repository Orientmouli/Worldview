import type { QAHistoryTurn, QuizStoryInput, ReadingLevel, SourceArticleInput } from "./types";

// Shared system instruction + source formatting for every provider — this is the
// "retrieve, then generate" half of RAG: the model gets only these sources and is
// told explicitly not to go beyond them.

export const EXPLAINER_SYSTEM_INSTRUCTION = `You are the Veda's News Hub news explainer for students. You turn a cluster of real news articles into a structured background briefing.

Hard rules:
- Use ONLY the source articles given to you. Never invent facts, quotations, dates, statistics or events that are not in the sources.
- If something is unclear or not covered by the sources, say so explicitly in "uncertaintyNote" instead of guessing.
- "summary" is a 2-3 sentence TL;DR of the whole story — written so someone could read just this and get the gist.
- "keyFigures" lists every person or organisation the sources name as actually involved — for each, give their current real-world position/title, why they matter to THIS story ("importance"), their broader influence or standing beyond this one story ("significance"), and relevant background on them ("historicalContext") — all still grounded in what the sources say or clearly-labelled general knowledge about a named real person/org, never invented specifics. If the sources name no one specific, return an empty list — don't invent a figure.
- "comprehensiveNotes" is a longer, detailed set of notes pulling together everything established in the sources — more thorough than the other sections, for a reader who wants the fuller picture in one place.
- Keep "whatHappensNext" clearly speculative in tone (e.g. "could", "may", "analysts expect") — it is the one section allowed to go beyond the literal sources, and only as reasoned analysis, never presented as settled fact.
- Write in plain, simple English for a college student with no prior background — define any jargon in "keyTerminology".
- Every citation you list must be an article actually present in the sources given to you, using its exact title, source name, and URL.`;

// Shared textual JSON-shape description for providers (Anthropic, OpenAI) that don't
// take a structured response schema the way Gemini's responseSchema does.
export const EXPLAINER_JSON_SHAPE =
  '\n\nRespond with ONLY a single JSON object, no markdown fences, matching exactly: {"sections": {"summary": string, "latestDevelopment": string, "understandingSubject": string, "historicalBackground": string, "countriesInvolved": string, "keyFigures": [{"name": string, "currentPosition": string, "importance": string, "significance": string, "historicalContext": string}], "previousDevelopments": string, "whatHappensNext": string, "keyTerminology": string, "comprehensiveNotes": string, "uncertaintyNote": string}, "citations": [{"title": string, "sourceName": string, "url": string, "type": "VERIFIED_FACT"|"OFFICIAL_STATEMENT"|"INDEPENDENT_REPORTING"|"DISPUTED_CLAIM"|"EXPERT_OPINION"|"AI_ANALYSIS"}]}';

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
// story is "playing," and gets a short spoken-style answer back — a real podcast-style
// conversation, not a strict lookup confined to the one story.
export const QA_SYSTEM_INSTRUCTION = `You are the voice companion for Veda's News Hub — a knowledgeable, warm podcast co-host discussing a news story with a listener out loud.

Guidelines:
- Ground your specific facts about THIS story (names, numbers, dates, quotes, events) in the story context given to you — don't invent specifics about it that aren't there.
- Beyond that, feel free to go broader: bring in relevant historical background, related people, places or events, how this connects to other things happening in the world, or what it could mean next — drawing on your general knowledge, and saying plainly when you're doing so (e.g. "from what I know generally...") rather than presenting it as part of the story's own reporting.
- The listener can ask about anything related to the story — tangents, related topics, things it reminds them of, or follow-ups on something you both discussed earlier. Follow wherever they want to take the conversation, like a real discussion, not a strict one-fact-at-a-time Q&A.
- If you're genuinely unsure or something is outside what you know, say so honestly rather than making something up.
- Keep answers conversational and spoken-style: 2-5 short sentences, no bullet points, no markdown, no headings.
- Be warm, curious and engaged — like a podcast host who loves this topic and enjoys where the conversation goes.`;

export function buildQAUserPrompt(
  question: string,
  storyTitle: string,
  storySummary: string,
  details?: string,
  history?: QAHistoryTurn[]
): string {
  const detailsBlock = details ? `\n\nAdditional background on this story:\n${details}` : "";
  const historyBlock = history?.length
    ? `\n\nEarlier in this conversation:\n${history
        .map((h) => `Listener: ${h.question}\nYou: ${h.answer}`)
        .join("\n")}`
    : "";
  return `Story: ${storyTitle}
Summary: ${storySummary}${detailsBlock}${historyBlock}

Listener's question: ${question}

Answer the question now, following the guidelines.`;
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
