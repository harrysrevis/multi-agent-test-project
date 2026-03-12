# Multi-Agent Test Project

A Turborepo-based playground for experimenting with a minimal multi-agent orchestration stack, complete with a Next.js control panel, reusable agent/tool packages, and pluggable LLM providers.

## At a Glance
| Item | Details |
| --- | --- |
| Stack | Turborepo • Next.js 16 App Router • TypeScript • OpenAI SDK • Zod |
| Node / Package Manager | Node 18+ • Yarn 1.22 (workspaces) |
| Primary apps | `apps/web` (multi-agent playground UI & API), `apps/docs` (placeholder marketing site) |
| Core packages | `@repo/core` (orchestrator + agents), `@repo/tools` (calculator), `@repo/providers` (LLM adapters), `@repo/shared` (schemas/errors/utils) |
| Key env vars | `OPENAI_API_KEY`, `INTERNAL_API_BEARER_TOKEN`, `NEXT_PUBLIC_INTERNAL_API_BEARER_TOKEN` |
| Dev entry point | `yarn install` → `yarn dev` (spawns all `dev` tasks via Turbo) |

## Repository Layout
| Path | Type | Purpose |
| --- | --- | --- |
| `apps/web` | Next.js app & API | Runs the orchestrator via `/api/run`, renders the Multi-Agent Playground UI, and contains auth/orchestrator wiring helpers. |
| `apps/docs` | Next.js app | Default Turborepo marketing starter, useful as a sandbox for `@repo/ui` components. |
| `packages/core` | Library | Defines the orchestrator, router + writer agents, tool execution policy, and run/event contracts. |
| `packages/tools` | Library | Provides safe, schema-validated tools (currently a calculator) that agents can invoke. |
| `packages/providers` | Library | Wraps external LLM APIs (OpenAI exported by default, Anthropic implementation available for future use). |
| `packages/shared` | Library | Error classes, Zod schemas (`runTask`, `routerDecision`, `calculatorTool`), UUID/time utilities, and shared typing. |
| `packages/ui` | Library | Small React component kit (Button/Card/Code) shared by the Next.js apps. |
| `packages/eslint-config`, `packages/typescript-config` | Config packages | Centralized lint/tsconfig presets consumed across the workspace. |
| `docs/` | Content | Additional documentation assets (currently unused). |

## How the Multi-Agent Runtime Works
1. **Router decision**: `RouterAgent` normalizes the incoming task, currently defaulting to the `writer` agent while flagging math-heavy prompts.
2. **Policy-aware tool execution**: `PolicyAwareToolExecutor` (inside `Orchestrator`) enforces `toolPolicy` so agents can only call explicit tools.
3. **Writer agent**: `WriterAgent` scans the task for arithmetic patterns. When it finds one, it calls the calculator tool, records a `tool.called` event, and injects the numeric result back into the prompt passed to the provider.
4. **LLM provider**: `OpenAIProvider` (default) converts the orchestrated prompt into text using `responses.create`. Errors are normalized into `ProviderError`s so the API route can respond consistently.
5. **Run events**: Every run emits structured events (`run.started`, `agent.selected`, `tool.called`, `run.completed`/`run.failed`) that the UI replays in the Execution Trace panel.

> Want to swap models or add routing logic? Extend `createOrchestrator` in `apps/web/lib/multi-agent.ts`, register new agents/tools, and update `toolPolicy` accordingly.

## Key Packages
- **`@repo/core`** (`packages/core`)
  - `Orchestrator` composes providers, agents, and tools.
  - `RouterAgent` + `WriterAgent` showcase a simple agent workflow with optional calculator usage.
  - Shared contracts (`Agent`, `Tool`, `LLMProvider`, `RunEvent`) live in `src/contracts.ts` for downstream packages.
- **`@repo/tools`** (`packages/tools`)
  - `calculatorTool` safely evaluates math expressions using runtime Zod validation (`calculatorToolInputSchema`).
- **`@repo/providers`** (`packages/providers`)
  - `OpenAIProvider` (exported) plus an additional `AnthropicProvider` implementation ready to export if needed.
  - Providers expose `generateText`/`generateJSON`, surface typed `ProviderError`s, and honor `OPENAI_MODEL`/`ANTHROPIC_MODEL` overrides.
- **`@repo/shared`** (`packages/shared`)
  - Central schemas (`runTaskSchema`, `routerDecisionSchema`), auth-friendly errors, `createRunId`, `nowIso`, and `safeErrorMessage` helpers.

## Environment Configuration
| Variable | Where it’s read | Notes |
| --- | --- | --- |
| `OPENAI_API_KEY` | `OpenAIProvider` | Required to instantiate the default provider. Set globally (e.g., root `.env`). |
| `OPENAI_MODEL` (optional) | `OpenAIProvider` | Defaults to `gpt-5`; override to any Responses API-capable model. |
| `INTERNAL_API_BEARER_TOKEN` | `apps/web/lib/auth.ts`, `turbo.json` | Protects the `/api/run` route and is forwarded to Turbo tasks. Required on the server. |
| `NEXT_PUBLIC_INTERNAL_API_BEARER_TOKEN` | `apps/web/app/page.tsx` | Client-side token that must match `INTERNAL_API_BEARER_TOKEN` so the UI can call the API route. Configure in `apps/web/.env.local`. |
| `ANTHROPIC_API_KEY` / `ANTHROPIC_MODEL` (optional) | `packages/providers/src/anthropic-provider.ts` | Only needed if you export & wire the Anthropic provider. |

Example `.env` setup (root `.env` + web-specific `.env.local`):

```bash
# .env
OPENAI_API_KEY=sk-your-key
OPENAI_MODEL=gpt-5.1
INTERNAL_API_BEARER_TOKEN=dev-local-token

# apps/web/.env.local
NEXT_PUBLIC_INTERNAL_API_BEARER_TOKEN=dev-local-token
```

## Local Development
1. **Install dependencies**
   ```bash
   yarn install
   ```
2. **Run everything** (both Next.js apps + dependent tasks)
   ```bash
   yarn dev
   ```
3. **Focus on a single target** using Turbo filters (pass filters after `--`):
   ```bash
   yarn dev -- --filter=web        # Playground UI/API only
   yarn dev -- --filter=docs       # Docs app only
   yarn lint -- --filter=packages/core
   ```
4. **Build for production**
   ```bash
   yarn build
   ```

When `yarn dev` is running:
- `apps/web` serves the playground UI on http://localhost:3000.
- `apps/docs` (optional) serves on http://localhost:3001.

## Using the Orchestrator
### From the UI
1. Start `yarn dev`.
2. Open the web app, enter a task (e.g., “Calculate 24 * (8 + 2) and explain the result”).
3. Watch the Execution Trace to see router decisions, tool calls, and completion events in order.

### Hitting the API directly
```bash
curl -X POST http://localhost:3000/api/run \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $INTERNAL_API_BEARER_TOKEN" \
  -d '{"task":"Summarize how the orchestrator works"}'
```

Successful responses look like:
```json
{
  "ok": true,
  "data": {
    "runId": "...",
    "output": "...",
    "events": [{"type":"run.started", ...}]
  }
}
```
Failed runs still include any collected events so you can debug the pipeline.

## Quality & Tooling Scripts
| Command | Description |
| --- | --- |
| `yarn dev` | Runs all `dev` scripts concurrently via Turbo (Next.js apps, etc.). |
| `yarn build` | Builds every package/app respecting task dependencies. |
| `yarn lint` | Delegates to workspace lint scripts (Next ESLint config). |
| `yarn check-types` | Executes `next typegen` and/or `tsc --noEmit` where available. |
| `yarn test` | Placeholder Turbo task (no tests yet, but wired for future suites). |
| `yarn format` | Prettier write for `ts/tsx/md`. |

## Extending the System
- **Add a tool**: Implement a `Tool` in `packages/tools`, export it, register it inside `createOrchestrator`, and whitelist it in `toolPolicy` for the relevant agent.
- **Add an agent**: Create a class that implements `Agent`, register it in `createOrchestrator`, and update `RouterAgent.decide` (or replace it) to target the new agent.
- **Swap providers**: Instantiate a different provider (OpenAI with new model, or export/use `AnthropicProvider`) inside `createOrchestrator`. Providers only need to satisfy the `LLMProvider` contract.
- **Update the UI**: `apps/web/app/page.tsx` already surfaces run events—extend the layout/components to visualize new metadata.
- **Harden auth**: Replace the bearer token gate in `apps/web/lib/auth.ts` with your preferred auth provider or network boundary.

## Troubleshooting
- **401 from `/api/run`** → Ensure both `INTERNAL_API_BEARER_TOKEN` (server) and `NEXT_PUBLIC_INTERNAL_API_BEARER_TOKEN` (client) are set and identical.
- **ProviderError: OPENAI_API_KEY is not configured** → Double-check your `.env` is loaded before Next boots (restart `yarn dev` after exporting the variable).
- **ToolNotAllowedError** → Update `toolPolicy` when you register new tools, otherwise agents cannot call them even if they import them.