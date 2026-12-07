import { GoogleGenAI, Type } from "@google/genai";
import type { AIProvider, ExplainerResult, SourceArticleInput } from "../types";
import { EXPLAINER_SYSTEM_INSTRUCTION, buildExplainerUserPrompt } from "../prompt";

// "gemini-flash-lite-latest" is a Google model *alias* that always resolves to the
// current cheapest/fastest Flash-Lite model — the one the Gemini API free tier is
// built around — so this stays correct as Google ships new model generations.
// Override with GEMINI_MODEL if you want to pin an exact version.
const MODEL = process.env.GEMINI_MODEL || "gemini-flash-lite-latest";

const explainerResponseSchema = {
  type: Type.OBJECT,
  properties: {
    sections: {
      type: Type.OBJECT,
      properties: {
        latestDevelopment: { type: Type.STRING },
        understandingSubject: { type: Type.STRING },
        historicalBackground: { type: Type.STRING },
        countriesInvolved: { type: Type.STRING },
        importantPersonalities: { type: Type.STRING },
        previousDevelopments: { type: Type.STRING },
        whatHappensNext: { type: Type.STRING },
        keyTerminology: { type: Type.STRING },
        uncertaintyNote: { type: Type.STRING },
      },
      required: [
        "latestDevelopment",
        "understandingSubject",
        "historicalBackground",
        "countriesInvolved",
        "importantPersonalities",
        "previousDevelopments",
        "whatHappensNext",
        "keyTerminology",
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

export class GeminiProvider implements AIProvider {
  readonly name = "gemini";
  readonly model = MODEL;
  private client: GoogleGenAI;

  constructor(apiKey: string) {
    this.client = new GoogleGenAI({ apiKey });
  }

  async generateExplainer(
    clusterTitle: string,
    articles: SourceArticleInput[]
  ): Promise<ExplainerResult> {
    const response = await this.client.models.generateContent({
      model: this.model,
      contents: buildExplainerUserPrompt(clusterTitle, articles),
      config: {
        systemInstruction: EXPLAINER_SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: explainerResponseSchema,
      },
    });

    const text = response.text;
    if (!text) throw new Error("Gemini returned an empty response for the explainer request.");

    return JSON.parse(text) as ExplainerResult;
  }
}
