import type { AIProvider } from "./types";
import { GeminiProvider } from "./providers/gemini";
import { AnthropicProvider } from "./providers/anthropic";
import { OpenAIProvider } from "./providers/openai";

// AI_PROVIDER switches the whole app's AI layer with one environment variable —
// no code change needed. "gemini" is the default because it has a genuinely free
// tier; switch to "anthropic" or "openai" once/if you add billing there.
let cached: AIProvider | null = null;

export function getAIProvider(): AIProvider {
  if (cached) return cached;

  const provider = (process.env.AI_PROVIDER || "gemini").toLowerCase();

  switch (provider) {
    case "gemini": {
      const key = process.env.GEMINI_API_KEY;
      if (!key) throw new Error("AI_PROVIDER=gemini but GEMINI_API_KEY is not set.");
      cached = new GeminiProvider(key);
      break;
    }
    case "anthropic": {
      const key = process.env.ANTHROPIC_API_KEY;
      if (!key) throw new Error("AI_PROVIDER=anthropic but ANTHROPIC_API_KEY is not set.");
      cached = new AnthropicProvider(key);
      break;
    }
    case "openai": {
      const key = process.env.OPENAI_API_KEY;
      if (!key) throw new Error("AI_PROVIDER=openai but OPENAI_API_KEY is not set.");
      cached = new OpenAIProvider(key);
      break;
    }
    default:
      throw new Error(`Unknown AI_PROVIDER "${provider}". Use "gemini", "anthropic", or "openai".`);
  }

  return cached;
}
