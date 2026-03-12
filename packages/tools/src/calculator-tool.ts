import type { Tool } from "@repo/core";
import { calculatorToolInputSchema, ValidationError } from "@repo/shared";

function safeEvaluate(expression: string): number {
  if (!/^[0-9+\-*/().\s]+$/.test(expression)) {
    throw new ValidationError("Invalid expression.");
  }

  try {
    const evaluator = new Function(`"use strict"; return (${expression});`);
    const result = evaluator();

    if (typeof result !== "number" || !Number.isFinite(result)) {
      throw new ValidationError("Expression did not produce a finite number.");
    }

    return result;
  } catch {
    throw new ValidationError("Failed to evaluate expression.");
  }
}

export const calculatorTool: Tool<{ expression: string }, { result: number }> = {
  name: "calculator",
  description: "Safely evaluates a basic arithmetic expression.",
  inputSchema: calculatorToolInputSchema,
  async execute(input) {
    return {
      result: safeEvaluate(input.expression),
    };
  },
};