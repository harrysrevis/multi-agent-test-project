import type { Agent, LLMProvider, RunEvent, Tool } from "./contracts";

export interface OrchestratorDependencies {
  provider: LLMProvider;
  agents: Record<string, Agent>;
  tools: Record<string, Tool>;
  toolPolicy: Record<string, string[]>;
}

export interface RunResponse {
  runId: string;
  output: string;
  events: RunEvent[];
}