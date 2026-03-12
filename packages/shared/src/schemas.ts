import { z } from "zod";

export const runTaskSchema = z.object({
  task: z.string().trim().min(1).max(4000),
});

export type RunTaskInput = z.infer<typeof runTaskSchema>;

export const calculatorToolInputSchema = z.object({
  expression: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .regex(/^[0-9+\-*/().\s]+$/, "Expression contains invalid characters"),
});

export type CalculatorToolInput = z.infer<typeof calculatorToolInputSchema>;

export const routerDecisionSchema = z.object({
  agent: z.enum(["writer"]),
  reason: z.string().min(1).max(300),
});

export type RouterDecision = z.infer<typeof routerDecisionSchema>;