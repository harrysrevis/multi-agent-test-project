import { NextResponse } from "next/server";
import { runTaskSchema, safeErrorMessage } from "@repo/shared";
import { assertInternalBearerAuth } from "../../../lib/auth";
import { createOrchestrator } from "../../../lib/multi-agent";

export async function POST(request: Request) {
  try {
    assertInternalBearerAuth(request);

    const json = await request.json();
    const input = runTaskSchema.parse(json);

    const orchestrator = createOrchestrator();
    const result = await orchestrator.run(input.task);

    return NextResponse.json(
      {
        ok: true,
        data: result,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    const status =
      error instanceof Error && "code" in error
        ? error.name === "AuthenticationError"
          ? 401
          : error.name === "ZodError" || error.name === "ValidationError"
            ? 400
            : 500
        : 500;

    const fallbackEvents =
      typeof error === "object" &&
      error !== null &&
      "events" in error &&
      Array.isArray((error as { events?: unknown }).events)
        ? (error as { events: unknown[] }).events
        : [];

    return NextResponse.json(
      {
        ok: false,
        error: safeErrorMessage(error),
        events: fallbackEvents,
      },
      { status }
    );
  }
}