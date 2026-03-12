import type { Agent, AgentRunInput, AgentResult, RunEvent } from "../contracts";
import { nowIso } from "@repo/shared";

function extractMathExpression(task: string): string | null {
  const normalized = task.match(/[0-9+\-*/().\s]+/g)?.join(" ").trim() ?? "";

  const cleaned = normalized
    .replace(/[^\d+\-*/().\s]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\.$/, "")
    .trim();

  const hasOperator = /[+\-*/]/.test(cleaned);
  const hasDigit = /\d/.test(cleaned);

  if (!hasOperator || !hasDigit) {
    return null;
  }

  return cleaned;
}

export class WriterAgent implements Agent {
  public readonly name = "writer";

  async run(input: AgentRunInput): Promise<AgentResult> {
    const events: RunEvent[] = [];
    const expression = extractMathExpression(input.task);

    let toolSummary = "";

    if (expression) {
      const calculation = await input.toolExecutor.executeTool<
        { expression: string },
        { result: number }
      >(this.name, "calculator", { expression });

      toolSummary = `\n\nHelpful computation result: ${expression} = ${calculation.result}`;
      events.push({
        type: "tool.called",
        timestamp: nowIso(),
        runId: input.runId,
        metadata: {
          agent: this.name,
          tool: "calculator",
          expression,
          result: calculation.result,
        },
      });
    }

    const output = await input.provider.generateText({
      system:
        "You are a concise assistant. Answer clearly, safely, and directly. Do not mention hidden tools or internal orchestration.",
      prompt: `User task:\n${input.task}${toolSummary}`,
    });

    return {
      output,
      events,
    };
  }
}