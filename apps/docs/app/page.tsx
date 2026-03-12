import { Code } from "@repo/ui/code";
import styles from "./page.module.css";

const featureHighlights = [
  {
    title: "Composable multi-agent runtime",
    description:
      "Router + writer agents sit on top of the orchestrator so every task emits structured run events.",
    meta: "RouterAgent · WriterAgent · Orchestrator",
  },
  {
    title: "Policy-aware tooling",
    description:
      "Tools live in @repo/tools and are executed through a PolicyAwareToolExecutor guarded by Zod schemas.",
    meta: "calculatorTool · toolPolicy",
  },
  {
    title: "Provider flexibility",
    description:
      "OpenAI is wired in by default, while the Anthropic provider implementation is ready to export as soon as you need it.",
    meta: "OpenAIProvider · AnthropicProvider",
  },
  {
    title: "Shared UI foundations",
    description:
      "The docs site and playground pull from @repo/ui for identical Button/Card/Code primitives.",
    meta: "packages/ui",
  },
] as const;

const quickStartSteps = [
  {
    title: "Install dependencies",
    detail: "Use Yarn 1.22+ with workspaces enabled from the repo root.",
  },
  {
    title: "Run every task",
    detail: "Turbo spawns both Next.js apps plus dependent build steps in watch mode.",
  },
  {
    title: "Iterate quickly",
    detail: "Filter Turbo to a single target (docs or web) whenever you only need one app.",
  },
  {
    title: "Configure secrets",
    detail:
      "Set OPENAI_API_KEY plus the internal bearer tokens before hitting the playground API.",
  },
] as const;

const essentialScripts = [
  { label: "Install deps", value: "yarn install" },
  { label: "Run every app", value: "yarn dev" },
  { label: "Docs-only dev", value: "yarn dev -- --filter=docs" },
  { label: "Docs production build", value: "yarn build -- --filter=docs" },
] as const;

type WorkspaceEntry = {
  name: string;
  type: "App" | "Package";
  summary: string;
};

const workspaceEntries: WorkspaceEntry[] = [
  {
    name: "apps/web",
    type: "App",
    summary: "Next.js UI + /api/run endpoint that talks to the orchestrator.",
  },
  {
    name: "apps/docs",
    type: "App",
    summary: "This marketing surface powered by shared UI primitives and App Router.",
  },
  {
    name: "@repo/core",
    type: "Package",
    summary:
      "Houses createOrchestrator, RouterAgent, WriterAgent, tool policy enforcement, and shared contracts.",
  },
  {
    name: "@repo/tools",
    type: "Package",
    summary: "Schema-validated calculator tool ready for future expansions.",
  },
  {
    name: "@repo/providers",
    type: "Package",
    summary: "OpenAI provider is exported; Anthropic provider is implemented for later use.",
  },
  {
    name: "@repo/shared",
    type: "Package",
    summary: "Error helpers, run/task schemas, UUID/time utilities, and auth-safe responses.",
  },
  {
    name: "@repo/ui",
    type: "Package",
    summary: "Lightweight Button/Card/Code components consumed by every app.",
  },
];

const envVars = [
  {
    name: "OPENAI_API_KEY",
    detail: "Required by OpenAIProvider. Export before booting any Next.js server.",
  },
  {
    name: "OPENAI_MODEL (optional)",
    detail: "Defaults to gpt-5. Override to keep parity with the Responses API model list.",
  },
  {
    name: "INTERNAL_API_BEARER_TOKEN",
    detail: "Protects /api/run on the server and is forwarded via Turbo tasks.",
  },
  {
    name: "NEXT_PUBLIC_INTERNAL_API_BEARER_TOKEN",
    detail: "Client-side token used by the playground UI; must match the server token.",
  },
] as const;

const resources = [
  {
    label: "README.md",
    detail: "Full architecture overview, scripts, and troubleshooting matrix.",
  },
  {
    label: "apps/web/lib/multi-agent.ts",
    detail: "Single place to register providers, agents, and tools.",
  },
  {
    label: "packages/core/src",
    detail: "Contracts (`Agent`, `Tool`, `LLMProvider`) plus orchestrator internals.",
  },
  {
    label: "packages/tools/src/calculator-tool.ts",
    detail: "Reference implementation for policy-aware, schema-validated tools.",
  },
] as const;

const roadmap = [
  {
    title: "Persist run history",
    detail: "Stream run events into a durable store so the UI can replay past sessions.",
  },
  {
    title: "Document new tools",
    detail: "Add snippets to this page whenever you introduce new Tool definitions.",
  },
  {
    title: "Automate deployments",
    detail:
      "Wire the docs app to a static host (Vercel, Netlify, etc.) once content stabilizes.",
  },
] as const;

export default function Home() {
  return (
    <div className={styles.shell} id="top">
      <header className={styles.hero}>
        <p className={styles.tag}>Multi-Agent Test Project</p>
        <h1 className={styles.heroTitle}>
          Minimal docs for your orchestration playground
        </h1>
        <p className={styles.heroSubtitle}>
          Everything you need to boot the stack, explore the router/tooling flow,
          and decide what to build next—no sprawling doc set required.
        </p>
        <div className={styles.heroActions}>
          <a className={styles.primaryAction} href="#quickstart">
            Get started
          </a>
          <a
            className={styles.secondaryAction}
            href="http://localhost:3000"
            target="_blank"
            rel="noreferrer"
          >
            Open the playground UI
          </a>
        </div>
      </header>

      <section className={styles.section} aria-labelledby="highlights-title">
        <div className={styles.sectionHeader}>
          <p className={styles.eyebrow}>Why this stack</p>
          <h2 id="highlights-title">Highlights</h2>
          <p>
            Opinionated defaults make it easy to focus on orchestrating agents
            while still leaving room for experimentation.
          </p>
        </div>
        <div className={styles.featureGrid}>
          {featureHighlights.map((feature) => (
            <article key={feature.title} className={styles.card}>
              <p className={styles.cardMeta}>{feature.meta}</p>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section
        id="quickstart"
        className={styles.section}
        aria-labelledby="quickstart-title"
      >
        <div className={styles.sectionHeader}>
          <p className={styles.eyebrow}>Setup</p>
          <h2 id="quickstart-title">Quickstart</h2>
          <p>Straightforward steps to boot the workspace on any machine.</p>
        </div>
        <div className={styles.quickStart}>
          <ol className={styles.quickStartList}>
            {quickStartSteps.map((step, index) => (
              <li key={step.title}>
                <span className={styles.stepNumber}>
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.detail}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className={styles.commandPanel}>
            <h3>Essential scripts</h3>
            <ul className={styles.commandList}>
              {essentialScripts.map((script) => (
                <li key={script.label}>
                  <p className={styles.commandLabel}>{script.label}</p>
                  <Code className={styles.commandValue}>{script.value}</Code>
                </li>
              ))}
            </ul>
            <div className={styles.note}>
              Turbo inherits your `.env` and forwards{" "}
              <Code className={styles.inlineCode}>
                INTERNAL_API_BEARER_TOKEN
              </Code>{" "}
              so both apps stay in sync.
            </div>
          </div>
        </div>
      </section>

      <section
        className={styles.section}
        aria-labelledby="workspace-title"
        id="workspace"
      >
        <div className={styles.sectionHeader}>
          <p className={styles.eyebrow}>Workspace layout</p>
          <h2 id="workspace-title">Apps & packages</h2>
          <p>Every surface is a Yarn workspace, so imports stay local and fast.</p>
        </div>
        <div className={styles.packageGrid}>
          {workspaceEntries.map((entry) => (
            <article key={entry.name} className={styles.packageCard}>
              <div className={styles.packageMeta}>
                <p className={styles.packageType}>{entry.type}</p>
                <h3>{entry.name}</h3>
              </div>
              <p>{entry.summary}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="env-title">
        <div className={styles.sectionHeader}>
          <p className={styles.eyebrow}>Configuration</p>
          <h2 id="env-title">Environment essentials</h2>
          <p>
            Mirror these variables in a root <Code>.env</Code> and (when needed)
            in <Code>apps/web/.env.local</Code>.
          </p>
        </div>
        <ul className={styles.envList}>
          {envVars.map((env) => (
            <li key={env.name}>
              <Code className={styles.envName}>{env.name}</Code>
              <p>{env.detail}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.section} aria-labelledby="resources-title">
        <div className={styles.sectionHeader}>
          <p className={styles.eyebrow}>Continue exploring</p>
          <h2 id="resources-title">Resources</h2>
          <p>Drop into code where changes matter most.</p>
        </div>
        <div className={styles.resourceGrid}>
          {resources.map((resource) => (
            <article key={resource.label} className={styles.resourceCard}>
              <Code className={styles.resourceLabel}>{resource.label}</Code>
              <p>{resource.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="roadmap-title">
        <div className={styles.sectionHeader}>
          <p className={styles.eyebrow}>What&apos;s next</p>
          <h2 id="roadmap-title">Suggested next steps</h2>
          <p>Use this shortlist to keep the project pointed forward.</p>
        </div>
        <ul className={styles.roadmapList}>
          {roadmap.map((item) => (
            <li key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
            </li>
          ))}
        </ul>
      </section>

      <footer className={styles.footer}>
        <p>Docs app · {new Date().getFullYear()}</p>
        <a href="#top">Back to top</a>
      </footer>
    </div>
  );
}
