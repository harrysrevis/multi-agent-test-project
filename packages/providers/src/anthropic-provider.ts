import Anthropic from "@anthropic-ai/sdk";
import { LLMProvider } from "@repo/core";
import { ProviderError } from "@repo/shared";
import { ZodType } from "zod";

function extractTextFromAnthropicResponse(
  content: Anthropic.Messages.Message["content"],
): string {
  const textParts = content
    .filter((block): block is Anthropic.TextBlock => block.type === "text")
    .map((block) => block.text)
    .filter(Boolean);

  return textParts.join("\n").trim();
}

export class AnthropicProvider implements LLMProvider {
  private readonly client: Anthropic;
  private readonly model: string;

  constructor(config?: { apiKey?: string; model?: string }) {
    const apiKey = config?.apiKey ?? process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new ProviderError("ANTHROPIC_API_KEY is not configured");
    }

    this.client = new Anthropic({ apiKey });
    this.model =
      config?.model ?? process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-5";
  }

  async generateText(input: {
    system: string;
    prompt: string;
  }): Promise<string> {
    try {
      const message = await this.client.messages.create({
        model: this.model,
        max_tokens: 1024,
        system: input.system,
        messages: [
          {
            role: "user",
            content: input.prompt,
          },
        ],
      });

      const text = extractTextFromAnthropicResponse(message.content);
      if (!text)
        throw new ProviderError("Anthropic returned an empty response");
      

      return text;
    } catch (error) {
      throw new ProviderError(
        error instanceof Error ? error.message : "Anthropic request failed",
      );
    }
  }

  async generateJSON<T>(input: {
    system: string;
    prompt: string;
    schema: ZodType<T>;
  }): Promise<T> {
    const text = await this.generateText({
      system: `${input.system}\nReturn only valid JSON.`,
      prompt: input.prompt,
    });

    try {
      const parsed = JSON.parse(text);
      return input.schema.parse(parsed);
    } catch (error) {
      throw new ProviderError(
        error instanceof Error
          ? `Failed to parse provider JSON: ${error.message}`
          : "Failed to parse provider JSON."
      );
    }
  }
}
