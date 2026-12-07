import OpenAI from "openai";
import type {
  AIProvider,
  ExplainerResult,
  QAStoryContext,
  QuizQuestion,
  QuizStoryInput,
  ReadingLevel,
  SourceArticleInput,
} from "../types";
import {
  buildExplainerUserPrompt,
  explainerSystemInstructionFor,
  QA_SYSTEM_INSTRUCTION,
  buildQAUserPrompt,
  QUIZ_SYSTEM_INSTRUCTION,
  buildQuizUserPrompt,
} from "../prompt";

const MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";

export class OpenAIProvider implements AIProvider {
  readonly name = "openai";
  readonly model = MODEL;
  private client: OpenAI;

  constructor(apiKey: string) {
    this.client = new OpenAI({ apiKey });
  }

  async generateExplainer(
    clusterTitle: string,
    articles: SourceArticleInput[],
    readingLevel: ReadingLevel = "standard"
  ): Promise<ExplainerResult> {
    const completion = await this.client.chat.completions.create({
      model: this.model,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: explainerSystemInstructionFor(readingLevel) },
        { role: "user", content: buildExplainerUserPrompt(clusterTitle, articles, readingLevel) },
      ],
    });

    const text = completion.choices[0]?.message?.content;
    if (!text) throw new Error("OpenAI returned no content for the explainer request.");
    return JSON.parse(text) as ExplainerResult;
  }

  async answerQuestion(question: string, story: QAStoryContext): Promise<string> {
    const completion = await this.client.chat.completions.create({
      model: this.model,
      messages: [
        { role: "system", content: QA_SYSTEM_INSTRUCTION },
        { role: "user", content: buildQAUserPrompt(question, story.title, story.summary) },
      ],
    });

    const text = completion.choices[0]?.message?.content;
    if (!text) throw new Error("OpenAI returned no content for the Q&A request.");
    return text.trim();
  }

  async generateQuiz(stories: QuizStoryInput[], count = 5): Promise<QuizQuestion[]> {
    const completion = await this.client.chat.completions.create({
      model: this.model,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: QUIZ_SYSTEM_INSTRUCTION },
        { role: "user", content: buildQuizUserPrompt(stories, count) },
      ],
    });

    const text = completion.choices[0]?.message?.content;
    if (!text) throw new Error("OpenAI returned no content for the quiz request.");
    const parsed = JSON.parse(text) as { questions: QuizQuestion[] };
    return parsed.questions;
  }
}
