import type { ZodType } from "zod";

export interface LLMProvider {
  generateText(input: {
    system: string;
    prompt: string;
  }): Promise<string>;

  generateJSON<T>(input: {
    system: string;
    prompt: string;
    schema: ZodType<T>;
  }): Promise<T>;
}

export interface RunEvent {
  type:
    | "run.started"
    | "run.completed"
    | "run.failed"
    | "agent.selected"
    | "tool.called";
  timestamp: string;
  runId: string;
  metadata: Record<string, unknown>;
}

export interface Tool<TInput = unknown, TOutput = unknown> {
  readonly name: string;
  readonly description: string;
  readonly inputSchema: ZodType<TInput>;
  execute(input: TInput): Promise<TOutput>;
}

export interface AgentResult {
  output: string;
  events: RunEvent[];
}

export interface ToolExecutor {
  executeTool<TInput, TOutput>(
    agentName: string,
    toolName: string,
    input: TInput
  ): Promise<TOutput>;
}

export interface AgentRunInput {
  task: string;
  runId: string;
  provider: LLMProvider;
  toolExecutor: ToolExecutor;
}

export interface Agent {
  readonly name: string;
  run(input: AgentRunInput): Promise<AgentResult>;
}