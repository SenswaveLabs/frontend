# AGENTS.md

Senswave is a Smart Home platform for DIY devices. This repository contains two Next.js applications and shared frontend packages. Preserve established UX patterns, API contracts, and application boundaries when changing code.

## Repository map

- `apps/web` — product application (Operate): prioritize clear tasks, scanability, and accessible controls.
- `apps/landing` — marketing application (Persuade): prioritize explanation, trust, and clear calls to action.
- `packages/ui` — shared shadcn/ui primitives and Tailwind CSS v4 styles; import through `@workspace/ui/*`.
- `packages/typescript-config` — shared TypeScript configuration.
- `docs/feature-coverage/` — existing feature coverage notes; read the relevant feature document when changing that area.

Use `pnpm` directly with the Node version provided by the environment. Do not run `nvm use` or use npm/yarn. Keep changes focused and preserve the separation between applications and packages.

## Read only what the task needs

The detailed rules live in `docs/agent-guide/`. Read the relevant document before acting; do not load the entire guide for a small, known edit.

| When the task involves… | Read |
| --- | --- |
| Repository structure, imports, shared code, dependencies, style, or scope | [Repository and boundaries](docs/agent-guide/repository.md) |
| Unfamiliar code, architecture, cross-file bugs, shared-symbol changes, or refactoring | [Code navigation](docs/agent-guide/navigation.md) |
| React, Next.js, data fetching, API contracts, performance, or frontend security | [React and data contracts](docs/agent-guide/react-and-data.md) |
| UI, forms, shadcn/ui, accessibility, or loading and error states | [Interface work](docs/agent-guide/interface.md) |
| Node, pnpm, Turborepo, environment variables, or task scripts | [Tooling](docs/agent-guide/tooling.md) |
| Code-change validation, browser checks, or completion criteria | [Validation](docs/agent-guide/validation.md) |

## Navigation and skill triggers

- When a task mentions a GitHub issue, read it with the configured GitHub MCP first. Use `gh` only if GitHub MCP is unavailable or cannot retrieve the issue.
- For non-trivial codebase questions, use `graphify query` first when `graphify-out/graph.json` exists; then use Serena for precise symbol and reference analysis. Skip Graphify for trivial edits with a known target. Read [Code navigation](docs/agent-guide/navigation.md) for commands and exceptions.
- Before changing a shared or public symbol, inspect its references with Serena. For literal text, routes, configuration, and CSS classes, use `rg`.
- Before designing or changing UI, read `.agents/skills/impeccable/SKILL.md`. Use Operate mode for `apps/web` and Persuade mode for `apps/landing`.
- Before writing or refactoring React, Next.js, or frontend data fetching, read `.agents/skills/react-best-practices/SKILL.md`.
- Before using, modifying, or adding shadcn/ui components, read `.agents/skills/shadcn/SKILL.md`.
- After a user-facing UI change, review affected files with `.agents/skills/web-design-guidelines/SKILL.md`. For applicable Next.js runtime checks, use `.agents/skills/next-dev-loop/SKILL.md` when its prerequisites are available.

## Product UI rules

- Reuse the closest existing screen and shared table, empty, loading, error and action patterns before creating a new presentation.
- Keep product copy brief: labels and values first. Add help only for a non-obvious decision or a specific recovery action; do not explain obvious sections or narrate implementation.
- Keep each resource list in one place. Diagnostics is read-only; configuration and mutations stay in their established management view.
- Breadcrumbs use readable names and capitalized labels, never raw resource IDs. Frequent controls must be reachable from Home/Room without passing through management screens.

## Finish the work

Use the narrowest relevant validation first. For non-trivial code changes, run `pnpm typecheck` and `pnpm lint`; run `pnpm build` when production compilation, routing, environment configuration, package exports, shared packages, or multiple applications may be affected. Verify user-facing flows in a browser. After source-code changes, run `graphify update .`. Report any remaining failures or unverified behavior. See [Validation](docs/agent-guide/validation.md) for the full criteria.
