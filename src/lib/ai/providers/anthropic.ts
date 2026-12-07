import Anthropic from "@anthropic-ai/sdk";
import type { AIProvider, ExplainerResult, QAStoryContext, SourceArticleInput } from "../types";
import {
  EXPLAINER_SYSTEM_INSTRUCTION,
  buildExplainerUserPrompt,
  QA_SYSTEM_INSTRUCTION,
  buildQAUserPrompt,
} from "../prompt";

// Cheap/fast tier — appropriate for a bulk explainer-generation job like this one.
const MODEL = process.env.ANTHROPIC_MODEL || "claude-haiku-5-5";

const JSON_INSTRUCTION =
  '\n\nRespond with ONLY a single JSON object, no markdown fences, matching exactly: {"sections": {"latestDevelopment": string, "understandingSubject": string, "historicalBackground": string, "countriesInvolved": string, "importantPersonalities": string, "previousDevelopments": string, "whatHappensNext": string, "keyTerminology": string, "uncertaintyNote": string}, "citations": [{"title": string, "sourceName": string, "url": string, "type": "VERIFIED_FACT"|"OFFICIAL_STATEMENT"|"INDEPENDENT_REPORTING"|"DISPUTED_CLAIM"|"EXPERT_OPINION"|"AI_ANALYSIS"}]}';

export class AnthropicProvider implements AIProvider {
  readonly name = "anthropic";
  readonly model = MODEL;
  private client: Anthropic;

  constructor(apiKey: string) {
    this.client = new Anthropic({ apiKey });
  }

  async generateExplainer(
    clusterTitle: string,
    articles: SourceArticleInput[]
  ): Promise<ExplainerResult> {
    const message = await this.client.messages.create({
      model: this.model,
      max_tokens: 4096,
      system: EXPLAINER_SYSTEM_INSTRUCTION + JSON_INSTRUCTION,
      messages: [{ role: "user", content: buildExplainerUserPrompt(clusterTitle, articles) }],
    });

    const block = message.content.find((b) => b.type === "text");
    if (!block || block.type !== "text") {
      throw new Error("Anthropic returned no text content for the explainer request.");
    }

    const jsonText = block.text.trim().replace(/^```json\s*|\s*```$/g, "");
    return JSON.parse(jsonText) as ExplainerResult;
  }

  async answerQuestion(question: string, story: QAStoryContext): Promise<string> {
    const message = await this.client.messages.create({
      model: this.model,
      max_tokens: 512,
      system: QA_SYSTEM_INSTRUCTION,
      messages: [{ role: "user", content: buildQAUserPrompt(question, story.title, story.summary) }],
    });

    const block = message.content.find((b) => b.type === "text");
    if (!block || block.type !== "text") {
      throw new Error("Anthropic returned no text content for the Q&A request.");
    }
    return block.text.trim();
  }
}
