import OpenAI from "openai";
import type { AIProvider, ExplainerResult, SourceArticleInput } from "../types";
import { EXPLAINER_SYSTEM_INSTRUCTION, buildExplainerUserPrompt } from "../prompt";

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
    articles: SourceArticleInput[]
  ): Promise<ExplainerResult> {
    const completion = await this.client.chat.completions.create({
      model: this.model,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: EXPLAINER_SYSTEM_INSTRUCTION },
        { role: "user", content: buildExplainerUserPrompt(clusterTitle, articles) },
      ],
    });

    const text = completion.choices[0]?.message?.content;
    if (!text) throw new Error("OpenAI returned no content for the explainer request.");
    return JSON.parse(text) as ExplainerResult;
  }
}
