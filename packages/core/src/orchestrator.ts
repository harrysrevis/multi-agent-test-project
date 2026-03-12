import type { OrchestratorDependencies, RunResponse } from "./types";
import type { ToolExecutor, RunEvent } from "./contracts";
import { createRunId, nowIso, ToolNotAllowedError, ValidationError } from "@repo/shared";
import { RouterAgent } from "./agents/router-agent";

class PolicyAwareToolExecutor implements ToolExecutor {
  constructor(
    private readonly tools: OrchestratorDependencies["tools"],
    private readonly toolPolicy: OrchestratorDependencies["toolPolicy"]
  ) {}

  async executeTool<TInput, TOutput>(
    agentName: string,
    toolName: string,
    input: TInput
  ): Promise<TOutput> {
    const allowedTools = this.toolPolicy[agentName] ?? [];
    const isAllowed = allowedTools.includes(toolName);

    if (!isAllowed) {
      throw new ToolNotAllowedError(toolName, agentName);
    }

    const tool = this.tools[toolName];
    if (!tool) {
      throw new ValidationError(`Unknown tool "${toolName}".`);
    }

    const parsedInput = tool.inputSchema.parse(input);
    const result = await tool.execute(parsedInput);

    return result as TOutput;
  }
}

export class Orchestrator {
  private readonly routerAgent = new RouterAgent();

  constructor(private readonly deps: OrchestratorDependencies) {}

  async run(task: string): Promise<RunResponse> {
    const runId = createRunId();
    const events: RunEvent[] = [
      {
        type: "run.started",
        timestamp: nowIso(),
        runId,
        metadata: {},
      },
    ];

    try {
      const decision = this.routerAgent.decide(task);
      events.push({
        type: "agent.selected",
        timestamp: nowIso(),
        runId,
        metadata: {
          agent: decision.agent,
          reason: decision.reason,
        },
      });

      const agent = this.deps.agents[decision.agent];
      if (!agent) {
        throw new ValidationError(`Agent "${decision.agent}" is not registered.`);
      }

      const toolExecutor = new PolicyAwareToolExecutor(
        this.deps.tools,
        this.deps.toolPolicy
      );

      const result = await agent.run({
        task,
        runId,
        provider: this.deps.provider,
        toolExecutor,
      });

      events.push(...result.events);
      events.push({
        type: "run.completed",
        timestamp: nowIso(),
        runId,
        metadata: {},
      });

      return {
        runId,
        output: result.output,
        events,
      };
    } catch (error) {
      events.push({
        type: "run.failed",
        timestamp: nowIso(),
        runId,
        metadata: {
          error: error instanceof Error ? error.message : "Unknown error",
        },
      });

      throw Object.assign(error instanceof Error ? error : new Error("Unknown error"), {
        runId,
        events,
      });
    }
  }
}