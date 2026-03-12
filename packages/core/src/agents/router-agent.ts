import type { RouterDecision } from "@repo/shared";
import { routerDecisionSchema } from "@repo/shared";

export class RouterAgent {
  decide(task: string): RouterDecision {
    const normalized = task.toLowerCase();

    const decision = {
      agent: "writer" as const,
      reason: normalized.includes("calculate")
        ? "Task may require writing plus calculator tool access."
        : "Default writer flow selected for general task execution.",
    };

    return routerDecisionSchema.parse(decision);
  }
}