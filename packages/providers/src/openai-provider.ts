import OpenAI from "openai";
import type { LLMProvider } from "@repo/core";
import { ProviderError } from "@repo/shared";
import type { ZodType } from "zod";

export class OpenAIProvider implements LLMProvider {
  private readonly client: OpenAI;
  private readonly model: string;

  constructor(config?: { apiKey?: string; model?: string }) {
    const apiKey = config?.apiKey ?? process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new ProviderError("OPENAI_API_KEY is not configured.");
    }

    this.client = new OpenAI({ apiKey });
    this.model = config?.model ?? process.env.OPENAI_MODEL ?? "gpt-5";
  }

  async generateText(input: { system: string; prompt: string }): Promise<string> {
    try {
      const response = await this.client.responses.create({
        model: this.model,
        input: [
          {
            role: "system",
            content: [{ type: "input_text", text: input.system }],
          },
          {
            role: "user",
            content: [{ type: "input_text", text: input.prompt }],
          },
        ],
      });

      const text = response.output_text?.trim();
      if (!text) {
        throw new ProviderError("Provider returned an empty response.");
      }

      return text;
    } catch (error) {
      throw new ProviderError(
        error instanceof Error ? error.message : "OpenAI request failed."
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