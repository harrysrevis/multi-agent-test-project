"use client";

import { useMemo, useState } from "react";
import styles from "./page.module.css";

type RunEvent = {
  type: string;
  timestamp: string;
  runId: string;
  metadata: Record<string, unknown>;
};

type ApiResponse =
  | {
      ok: true;
      data: {
        runId: string;
        output: string;
        events: RunEvent[];
      };
    }
  | {
      ok: false;
      error: string;
      events?: RunEvent[];
    };

const EXAMPLE_TASKS = [
  "Calculate 24 * (8 + 2) and explain the result.",
  "Write a concise explanation of how the orchestrator selects an agent.",
  "Summarize what happened during this run in plain English.",
  "Calculate 15% of 840 and explain each step.",
];

function formatEventType(type: string): string {
  return type
    .split(".")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" · ");
}

function formatTimestamp(timestamp: string): string {
  const date = new Date(timestamp);

  if (Number.isNaN(date.getTime())) {
    return timestamp;
  }

  return new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(date);
}

function stringifyMetadata(metadata: Record<string, unknown>): string {
  const entries = Object.entries(metadata);

  if (entries.length === 0) {
    return "No metadata";
  }

  return entries
    .map(([key, value]) => {
      const normalized =
        typeof value === "string"
          ? value
          : typeof value === "number" || typeof value === "boolean"
            ? String(value)
            : JSON.stringify(value);

      return `${key}: ${normalized}`;
    })
    .join("\n");
}

export default function HomePage() {
  const [task, setTask] = useState(
    "Calculate 24 * (8 + 2) and explain the result.",
  );
  const [result, setResult] = useState("");
  const [events, setEvents] = useState<RunEvent[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const runId = useMemo(() => {
    if (events.length === 0) {
      return "";
    }

    return events[0]?.runId ?? "";
  }, [events]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setResult("");
    setEvents([]);

    try {
      const response = await fetch("/api/run", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.NEXT_PUBLIC_INTERNAL_API_BEARER_TOKEN ?? "dev-local-token"}`,
        },
        body: JSON.stringify({ task }),
      });

      const data = (await response.json()) as ApiResponse;

      if (!response.ok || !data.ok) {
        setError(data.ok ? "Unknown API error." : data.error);
        setEvents(data.ok ? [] : data.events ?? []);
        return;
      }

      setResult(data.data.output);
      setEvents(data.data.events);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected client error.");
    } finally {
      setLoading(false);
    }
  }

  function handleExampleClick(example: string) {
    setTask(example);
  }

  const hasOutput = Boolean(error || result || events.length > 0);

  return (
    <main className={styles.page}>
      <section className={styles.shell}>
        <header className={styles.hero}>
          <div className={styles.heroBadge}>Multi-Agent Playground</div>

          <div className={styles.heroCopy}>
            <h1 className={styles.title}>Run tasks through your orchestrator</h1>
            <p className={styles.subtitle}>
              Test the agent flow, inspect execution events, and review the final
              output in a cleaner interface built for iteration.
            </p>
          </div>

          <div className={styles.heroStats}>
            <div className={styles.statCard}>
              <span className={styles.statLabel}>Stack</span>
              <strong className={styles.statValue}>Next.js + TypeScript</strong>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statLabel}>Mode</span>
              <strong className={styles.statValue}>
                {loading ? "Running" : "Ready"}
              </strong>
            </div>
          </div>
        </header>

        <section className={styles.grid}>
          <div className={styles.leftColumn}>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2 className={styles.panelTitle}>Task input</h2>
                  <p className={styles.panelDescription}>
                    Describe what the system should do. Keep inputs focused and
                    explicit for more reliable runs.
                  </p>
                </div>

                <div
                  className={`${styles.status} ${loading ? styles.statusRunning : styles.statusIdle}`}
                  aria-live="polite"
                >
                  <span className={styles.statusDot} />
                  {loading ? "Running task" : "Idle"}
                </div>
              </div>

              <form onSubmit={onSubmit} className={styles.form}>
                <label htmlFor="task" className={styles.label}>
                  Task
                </label>

                <textarea
                  id="task"
                  value={task}
                  onChange={(e) => setTask(e.target.value)}
                  rows={8}
                  className={styles.textarea}
                  placeholder="Enter a task..."
                  maxLength={4000}
                  required
                />

                <div className={styles.formFooter}>
                  <span className={styles.charCount}>{task.length} / 4000</span>

                  <button
                    type="submit"
                    disabled={loading || task.trim().length === 0}
                    className={styles.primaryButton}
                  >
                    {loading ? "Running..." : "Run task"}
                  </button>
                </div>
              </form>
            </section>

            <section className={styles.panel}>
              <div className={styles.panelHeaderSimple}>
                <h2 className={styles.panelTitle}>Quick examples</h2>
                <p className={styles.panelDescription}>
                  Use these to test the UI and event flow quickly.
                </p>
              </div>

              <div className={styles.examples}>
                {EXAMPLE_TASKS.map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => handleExampleClick(example)}
                    className={styles.exampleChip}
                  >
                    {example}
                  </button>
                ))}
              </div>
            </section>
          </div>

          <div className={styles.rightColumn}>
            <section className={styles.panel}>
              <div className={styles.panelHeaderSimple}>
                <h2 className={styles.panelTitle}>Run output</h2>
                <p className={styles.panelDescription}>
                  Final result and execution context for the current request.
                </p>
              </div>

              {!hasOutput ? (
                <div className={styles.emptyState}>
                  <div className={styles.emptyIcon}>◎</div>
                  <h3 className={styles.emptyTitle}>Nothing has run yet</h3>
                  <p className={styles.emptyText}>
                    Submit a task to see the final output and execution trace.
                  </p>
                </div>
              ) : null}

              {error ? (
                <div
                  className={`${styles.messageCard} ${styles.errorCard}`}
                  role="alert"
                >
                  <div className={styles.messageTitleRow}>
                    <span className={styles.messageIcon}>⚠</span>
                    <h3 className={styles.messageTitle}>Run failed</h3>
                  </div>
                  <p className={styles.messageText}>{error}</p>
                </div>
              ) : null}

              {result ? (
                <div className={`${styles.messageCard} ${styles.resultCard}`}>
                  <div className={styles.messageTitleRow}>
                    <span className={styles.messageIcon}>✓</span>
                    <h3 className={styles.messageTitle}>Result</h3>
                  </div>
                  <p className={styles.resultText}>{result}</p>
                </div>
              ) : null}

              {runId ? (
                <div className={styles.runMeta}>
                  <span className={styles.runMetaLabel}>Run ID</span>
                  <code className={styles.runMetaValue}>{runId}</code>
                </div>
              ) : null}
            </section>

            <section className={styles.panel}>
              <div className={styles.panelHeaderSimple}>
                <h2 className={styles.panelTitle}>Execution trace</h2>
                <p className={styles.panelDescription}>
                  Structured events emitted during the orchestrator run.
                </p>
              </div>

              {events.length === 0 ? (
                <div className={styles.traceEmpty}>No events yet.</div>
              ) : (
                <div className={styles.traceList}>
                  {events.map((runEvent, index) => (
                    <article key={`${runEvent.timestamp}-${index}`} className={styles.traceItem}>
                      <div className={styles.traceTopRow}>
                        <div>
                          <p className={styles.traceType}>
                            {formatEventType(runEvent.type)}
                          </p>
                          <p className={styles.traceTime}>
                            {formatTimestamp(runEvent.timestamp)}
                          </p>
                        </div>

                        <span className={styles.traceIndex}>
                          #{String(index + 1).padStart(2, "0")}
                        </span>
                      </div>

                      <pre className={styles.traceMetadata}>
                        {stringifyMetadata(runEvent.metadata)}
                      </pre>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        </section>
      </section>
    </main>
  );
}