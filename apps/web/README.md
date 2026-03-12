# Multi-Agent Playground Web App

This is the Next.js application for the Multi-Agent Test Project, providing a user interface and API for experimenting with multi-agent orchestration.

## Overview

The web app serves as the control panel for the multi-agent system, allowing users to submit tasks and view execution traces. It includes:

- **Multi-Agent Playground UI**: A web interface to input tasks and monitor agent execution.
- **API Endpoint**: `/api/run` for programmatic access to the orchestrator.
- **Authentication**: Bearer token-based auth for API access.
- **Execution Trace**: Real-time visualization of run events (router decisions, tool calls, completions).

## Getting Started

1. **Install dependencies** (from the project root):
   ```bash
   yarn install
   ```

2. **Run the development server** (from the project root):
   ```bash
   yarn dev
   ```
   This will start the web app on [http://localhost:3000](http://localhost:3000).

3. **Access the app**: Open your browser to http://localhost:3000 to use the Multi-Agent Playground.

## Environment Variables

Set the following in `apps/web/.env.local`:

- `NEXT_PUBLIC_INTERNAL_API_BEARER_TOKEN`: Client-side token that must match the server's `INTERNAL_API_BEARER_TOKEN` for API calls.

## API Usage

### POST /api/run

Submit a task to the orchestrator.

**Headers:**
- `Content-Type: application/json`
- `Authorization: Bearer <INTERNAL_API_BEARER_TOKEN>`

**Body:**
```json
{
  "task": "Your task description here"
}
```

**Response:**
```json
{
  "ok": true,
  "data": {
    "runId": "uuid",
    "output": "Generated response",
    "events": [...]
  }
}
```

## Development

- **Editing the UI**: Modify files in `app/` (e.g., `page.tsx` for the main interface).
- **API Routes**: Update `app/api/run/route.ts` for backend logic.
- **Libraries**: Uses `@repo/core`, `@repo/providers`, etc., for orchestration.

## Learn More

For more details on the overall project, see the root [README.md](../../README.md).
