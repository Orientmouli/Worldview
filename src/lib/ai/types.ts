// The shape every AI provider must return for a news explainer. Keeping this
// provider-agnostic is what lets AI_PROVIDER switch between Gemini/Anthropic/OpenAI
// with no change to callers — see lib/ai/index.ts.

export type ExplainerCitation = {
  title: string;
  sourceName: string;
  url?: string;
  type:
    | "VERIFIED_FACT"
    | "OFFICIAL_STATEMENT"
    | "INDEPENDENT_REPORTING"
    | "DISPUTED_CLAIM"
    | "EXPERT_OPINION"
    | "AI_ANALYSIS";
};

// One person or organisation named in the sources, profiled beyond just "who they
// are in this story" — current position, why they matter, and the background behind them.
export type ExplainerKeyFigure = {
  name: string;
  currentPosition: string; // their current real-world title/role
  importance: string; // why they matter to THIS story specifically
  significance: string; // their broader significance/influence beyond this story
  historicalContext: string; // relevant background on them, grounded in the sources
};

export type ExplainerSections = {
  summary: string; // 2-3 sentence TL;DR of the whole explainer
  latestDevelopment: string; // what/when/where/who/why, grounded only in the given sources
  understandingSubject: string; // background on the subject the story is about
  historicalBackground: string; // context leading up to this
  countriesInvolved: string; // interests/positions of countries involved
  keyFigures: ExplainerKeyFigure[]; // people/organisations named in the sources, profiled — empty array if none
  previousDevelopments: string; // links this story to earlier related events, if evident from sources
  whatHappensNext: string; // clearly-labelled analysis/scenarios, not fact
  keyTerminology: string; // plain-English glossary of terms used above
  comprehensiveNotes: string; // longer-form, detailed notes pulling together everything in the sources
  uncertaintyNote: string; // what the given sources do NOT establish, if anything
};

export type ExplainerResult = {
  sections: ExplainerSections;
  citations: ExplainerCitation[];
};

export type SourceArticleInput = {
  title: string;
  summary: string;
  content: string | null;
  sourceName: string;
  url: string;
  publishedAt: string;
};

export type QAStoryContext = {
  title: string;
  summary: string;
  // Optional richer grounding (e.g. a cached explainer's sections, flattened to text)
  // the Q&A can draw on beyond the bare summary, when it's already been generated.
  details?: string;
};

export type QAHistoryTurn = {
  question: string;
  answer: string;
};

// "simple" = plain-English, shorter, for a younger/first-time reader.
// "standard" = the original college-student-level explainer (default).
// "deep" = a longer, more technical dive for a reader who wants more depth.
export type ReadingLevel = "simple" | "standard" | "deep";

export type QuizQuestion = {
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
};

export type QuizStoryInput = {
  title: string;
  summary: string;
};

export interface AIProvider {
  readonly name: string;
  readonly model: string;
  generateExplainer(
    clusterTitle: string,
    articles: SourceArticleInput[],
    readingLevel?: ReadingLevel
  ): Promise<ExplainerResult>;
  // Spoken-style follow-up Q&A for the Audio tab's voice participation feature —
  // a conversational, podcast-style answer grounded in the given story context, but
  // free to bring in related background/analysis like a knowledgeable host would.
  // `history` is the prior turns of this same listening session, for continuity.
  answerQuestion(question: string, story: QAStoryContext, history?: QAHistoryTurn[]): Promise<string>;
  // Daily current-affairs quiz generated from that day's top stories.
  generateQuiz(stories: QuizStoryInput[], count?: number): Promise<QuizQuestion[]>;
}
