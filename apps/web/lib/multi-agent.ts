import { Orchestrator, WriterAgent } from "@repo/core";
import { OpenAIProvider } from "@repo/providers";
import { calculatorTool } from "@repo/tools";

export function createOrchestrator(): Orchestrator {
  const provider = new OpenAIProvider();

  const agents = {
    writer: new WriterAgent(),
  };

  const tools = {
    calculator: calculatorTool,
  };

  const toolPolicy = {
    writer: ["calculator"],
  };

  return new Orchestrator({
    provider,
    agents,
    tools,
    toolPolicy,
  });
}