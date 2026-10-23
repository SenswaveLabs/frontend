# Senswave Frontend

Frontend applications and shared packages for Senswave, a Smart Home platform for DIY devices.

This repository is a pnpm and Turborepo monorepo containing:

- `apps/web` — the product application, normally running on port `3000`.
- `apps/landing` — the marketing website, normally running on port `3001`.
- `packages/ui` — shared shadcn/ui components and Tailwind CSS styles.
- `packages/typescript-config` — shared TypeScript configuration.

## Local setup

The required Node.js version is defined in `.nvmrc`. Activate it before every Node-based command:

```bash
nvm use
pnpm install
```

Common commands:

```bash
nvm use && pnpm dev
nvm use && pnpm typecheck
nvm use && pnpm lint
nvm use && pnpm build
```

Detailed repository conventions and the definition of done are documented in [`AGENTS.md`](./AGENTS.md).

## Next-dev CI/CD

Pull requests to `dev` and `main` run typecheck, lint, tests, and production Docker image builds. Pushes to `dev` validate the frontend, then build and publish only the affected application. Changes in `apps/web` deploy web; changes in `apps/landing` deploy landing; changes in shared packages or root build configuration deploy both. Each image is tagged with the frontend commit SHA and its own version file is updated in `Next-Infra`, which deploys it with Ansible and Docker Compose.

Before the first deployment, merge the matching web and landing Compose/playbook workflows in `Next-Infra`. Configure the frontend repository secret `NEXT_INFRA_TOKEN` with write access to `SenswaveLabs/Next-Infra`. The self-hosted runner needs access to `localhost:5000`, and both next-dev hostnames must point to the existing proxy. A manual run of either frontend deploy workflow builds and deploys that application, even when no matching source path changed.

The images use optimized Next.js standalone builds with server source maps and publicly served browser source maps. Application settings are read at container runtime from server-side `/opt/senswave/next-dev/web/.env` and `/opt/senswave/next-dev/landing/.env`, loaded by Docker Compose like the backend. Keep these files on the VPS; they are not passed to GitHub Actions or Docker builds. Web requires `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_GOOGLE_CLIENT_ID`; landing requires `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_WEB_APP_URL`. Public values are passed from the server to the browser when a page is requested. The backend server's `.env` must allow `https://next-dev-web.senswave.net` in its CORS origins.

In local `next dev`, web also uses `NEXT_PUBLIC_API_URL` for its `/api/*` and `/signalr/*` rewrites. Production browser requests use that same URL directly from the VPS `.env`.

## AI-assisted development

The repository is provider-neutral. Developers may use Codex, Claude Code, Antigravity, Cursor, Gemini CLI, or another compatible coding agent. The provider can differ between developers; the shared contract is the repository's `AGENTS.md` and the same project skills.

When working with an agent:

1. Start it from the repository root so it can discover `AGENTS.md` and project-local skills.
2. Treat `AGENTS.md` as the source of truth for architecture, UX, validation, and package boundaries.
3. Install the skills below locally for this project. Do not assume another developer's global agent configuration is available.
4. Keep provider credentials and personal MCP configuration outside the repository.

Agent-specific directories and generated skill metadata are intentionally local. Each developer should install the skills for their own agent environment after cloning the repository.

### Required skills

| Skill | Purpose |
| --- | --- |
| `impeccable` | Frontend UX and visual quality. Use **Operate** mode for `apps/web` and **Persuade** mode for `apps/landing`. |
| `vercel-react-best-practices` | React and Next.js performance, rendering, data fetching, and bundle guidance. |
| `web-design-guidelines` | Post-implementation review of accessibility, forms, focus, errors, typography, and web UI quality. |
| `next-dev-loop` | Runtime and browser verification of changed Next.js routes and user flows. |
| `turborepo` | Monorepo boundaries, tasks, filters, dependency relationships, and caching. |
| `shadcn` | Repository-aware workflow for adding, composing, and modifying shadcn/ui components. |

Use `impeccable` as the primary UI design workflow, guided by `apps/web/DESIGN.md` and `apps/landing/DESIGN.md`. Pair it with `shadcn` for component work, `vercel-react-best-practices` for implementation, `web-design-guidelines` for review, and `next-dev-loop` for runtime verification.

The project also keeps `brandkit`, `imagegen-frontend-web`, and `imagegen-frontend-mobile` as optional image workflows. Use them when the requested deliverable is a brand board or a generated website or native-app concept.

Skills contain executable instructions for an agent. Review their source before installing or updating them.

The [Skills CLI](https://skills.sh/) can install the same project-local skill set for all supported agent integrations. Quoting `'*'` prevents the shell from expanding it:

```bash
nvm use

pnpm dlx skills add https://github.com/pbakaus/impeccable \
  --skill impeccable \
  --agent '*' \
  -y

pnpm dlx skills add https://github.com/vercel-labs/agent-skills \
  --skill vercel-react-best-practices web-design-guidelines \
  --agent '*' \
  -y

pnpm dlx skills add https://github.com/vercel/next.js \
  --skill next-dev-loop \
  --agent '*' \
  -y

pnpm dlx skills add https://github.com/vercel/turborepo \
  --skill turborepo \
  --agent '*' \
  -y

pnpm dlx skills add https://github.com/shadcn-ui/ui \
  --skill shadcn \
  --agent '*' \
  -y
```

`--agent '*'` exposes the installed project skills to every integration supported by the CLI. It does not require the team to standardize on one AI provider.

Verify the local installation:

```bash
nvm use && pnpm dlx skills list --json
```

Update project skills later with:

```bash
nvm use && pnpm dlx skills update --project -y
```

### Runtime verification prerequisites

The `next-dev-loop` skill requires a running Next.js development server using Turbopack and `agent-browser` version `0.31.1` or newer available on `PATH`. Install the browser tool in your user environment:

```bash
nvm use && pnpm add --global agent-browser@latest
agent-browser --version
```

A local Chromium or Chrome installation is also required. If authentication, backend services, or browser tooling are unavailable, the agent must report which runtime checks remain incomplete.

### Code-intelligence integrations

The workflow in `AGENTS.md` also uses two provider-independent code-intelligence tools:

- **Graphify** for architecture, dependency, data-flow, and impact analysis. Install or update its CLI with `uv tool install graphifyy` or `uv tool upgrade graphifyy`.
- **Serena** for symbol-level navigation, references, diagnostics, and refactoring. Configure Serena as an MCP server or plugin using the instructions for your chosen agent.

MCP configuration locations differ between Codex, Claude Code, Antigravity, and other agents. Keep personal configuration local; do not commit credentials or machine-specific paths.

## Shared UI components

The shared package keeps shadcn's base stylesheet in `packages/ui/src/styles/shadcn.css` so application installs do not include the CLI and its server dependencies. Keep this stylesheet's upstream version and MIT notice when updating it; the CLI remains available through `pnpm dlx`.

Search `packages/ui` before creating a new UI primitive. Add missing shadcn/ui components to the shared package from the repository root:

```bash
nvm use && pnpm dlx shadcn@latest add button -c packages/ui
```

Consume shared components through package exports:

```tsx
import { Button } from "@workspace/ui/button"
```
