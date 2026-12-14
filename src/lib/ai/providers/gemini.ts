import { GoogleGenAI, Type } from "@google/genai";
import type {
  AIProvider,
  ExplainerResult,
  QAHistoryTurn,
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
import { withRetry } from "../retry";

// The "-latest" alias names (e.g. "gemini-flash-lite-latest") only resolve on the
// v1beta API surface; the @google/genai SDK calls stable v1, where models must be
// addressed by their real name. "gemini-3.5-flash-lite" is the current Flash-Lite
// model — the free tier's cheapest/fastest tier — verified live against the API.
// Override with GEMINI_MODEL to pin a different version as Google ships new ones.
const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

const explainerResponseSchema = {
  type: Type.OBJECT,
  properties: {
    sections: {
      type: Type.OBJECT,
      properties: {
        summary: { type: Type.STRING },
        latestDevelopment: { type: Type.STRING },
        understandingSubject: { type: Type.STRING },
        historicalBackground: { type: Type.STRING },
        countriesInvolved: { type: Type.STRING },
        keyFigures: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              currentPosition: { type: Type.STRING },
              importance: { type: Type.STRING },
              significance: { type: Type.STRING },
              historicalContext: { type: Type.STRING },
            },
            required: ["name", "currentPosition", "importance", "significance", "historicalContext"],
          },
        },
        previousDevelopments: { type: Type.STRING },
        whatHappensNext: { type: Type.STRING },
        keyTerminology: { type: Type.STRING },
        comprehensiveNotes: { type: Type.STRING },
        uncertaintyNote: { type: Type.STRING },
      },
      required: [
        "summary",
        "latestDevelopment",
        "understandingSubject",
        "historicalBackground",
        "countriesInvolved",
        "keyFigures",
        "previousDevelopments",
        "whatHappensNext",
        "keyTerminology",
        "comprehensiveNotes",
        "uncertaintyNote",
      ],
    },
    citations: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          sourceName: { type: Type.STRING },
          url: { type: Type.STRING },
          type: {
            type: Type.STRING,
            enum: [
              "VERIFIED_FACT",
              "OFFICIAL_STATEMENT",
              "INDEPENDENT_REPORTING",
              "DISPUTED_CLAIM",
              "EXPERT_OPINION",
              "AI_ANALYSIS",
            ],
          },
        },
        required: ["title", "sourceName", "type"],
      },
    },
  },
  required: ["sections", "citations"],
};

const quizResponseSchema = {
  type: Type.OBJECT,
  properties: {
    questions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          options: { type: Type.ARRAY, items: { type: Type.STRING } },
          correctIndex: { type: Type.INTEGER },
          explanation: { type: Type.STRING },
        },
        required: ["question", "options", "correctIndex", "explanation"],
      },
    },
  },
  required: ["questions"],
};

export class GeminiProvider implements AIProvider {
  readonly name = "gemini";
  readonly model = MODEL;
  private client: GoogleGenAI;

  constructor(apiKey: string) {
    this.client = new GoogleGenAI({ apiKey });
  }

  async generateExplainer(
    clusterTitle: string,
    articles: SourceArticleInput[],
    readingLevel: ReadingLevel = "standard"
  ): Promise<ExplainerResult> {
    const response = await withRetry(() =>
      this.client.models.generateContent({
        model: this.model,
        contents: buildExplainerUserPrompt(clusterTitle, articles, readingLevel),
        config: {
          systemInstruction: explainerSystemInstructionFor(readingLevel),
          responseMimeType: "application/json",
          responseSchema: explainerResponseSchema,
        },
      })
    );

    const text = response.text;
    if (!text) throw new Error("Gemini returned an empty response for the explainer request.");

    return JSON.parse(text) as ExplainerResult;
  }

  async answerQuestion(question: string, story: QAStoryContext, history?: QAHistoryTurn[]): Promise<string> {
    const response = await withRetry(() =>
      this.client.models.generateContent({
        model: this.model,
        contents: buildQAUserPrompt(question, story.title, story.summary, story.details, history),
        config: { systemInstruction: QA_SYSTEM_INSTRUCTION },
      })
    );

    const text = response.text;
    if (!text) throw new Error("Gemini returned an empty response for the Q&A request.");
    return text.trim();
  }

  async generateQuiz(stories: QuizStoryInput[], count = 5): Promise<QuizQuestion[]> {
    const response = await withRetry(() =>
      this.client.models.generateContent({
        model: this.model,
        contents: buildQuizUserPrompt(stories, count),
        config: {
          systemInstruction: QUIZ_SYSTEM_INSTRUCTION,
          responseMimeType: "application/json",
          responseSchema: quizResponseSchema,
        },
      })
    );

    const text = response.text;
    if (!text) throw new Error("Gemini returned an empty response for the quiz request.");
    const parsed = JSON.parse(text) as { questions: QuizQuestion[] };
    return parsed.questions;
  }
}
