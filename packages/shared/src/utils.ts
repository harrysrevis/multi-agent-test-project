import { randomUUID } from "node:crypto";

export function createRunId(): string {
  return randomUUID();
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function safeErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return "An unknown error occurred.";
}