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

export type ExplainerSections = {
  latestDevelopment: string; // what/when/where/who/why, grounded only in the given sources
  understandingSubject: string; // background on the subject the story is about
  historicalBackground: string; // context leading up to this
  countriesInvolved: string; // interests/positions of countries involved
  importantPersonalities: string; // relevant leaders/figures named in the sources
  previousDevelopments: string; // links this story to earlier related events, if evident from sources
  whatHappensNext: string; // clearly-labelled analysis/scenarios, not fact
  keyTerminology: string; // plain-English glossary of terms used above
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
};

export interface AIProvider {
  readonly name: string;
  readonly model: string;
  generateExplainer(clusterTitle: string, articles: SourceArticleInput[]): Promise<ExplainerResult>;
  // Spoken-style follow-up Q&A for the Audio tab's voice participation feature —
  // a short, conversational answer grounded only in the given story context.
  answerQuestion(question: string, story: QAStoryContext): Promise<string>;
}
