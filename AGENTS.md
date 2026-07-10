# AGENTS.md

Instructions for AI agents working in the Senswave frontend repository.

## Overview

Senswave is a Smart Home platform for DIY devices.

This repository contains the frontend applications and shared frontend packages used by the Senswave platform.

The frontend should provide a simple, predictable, responsive, and accessible interface for managing concepts such as:

* users and authentication
* homes and rooms
* devices
* data sources
* device operations
* dashboards
* widgets
* automations
* sharing and permissions

When implementing changes, preserve existing UX patterns and application boundaries rather than introducing new patterns for individual features.

---

## Technology & Architecture

This repository is a **Next.js monorepo** using:

* **TypeScript**
* **React**
* **Next.js**
* **pnpm workspaces**
* **Turborepo**
* **Tailwind CSS v4**
* **shadcn/ui**
* **Biome**

Repository structure:

* `apps/`

  * `apps/web` — main Next.js web application, normally running on port `3000`
  * `apps/landing` — Next.js landing page application, normally running on port `3001`

* `packages/`

  * `packages/ui` — shared UI components using shadcn/ui and Tailwind CSS v4
  * `packages/typescript-config` — shared TypeScript configuration

Shared application-independent functionality should live in appropriate packages rather than being duplicated between applications.

---

## Application Design Context

The two applications serve different user goals. Choose the interaction and visual approach from the surface being changed, not from the repository as a whole.

### `apps/web` — Product / Operate UI

`apps/web` is the product application. Optimize it for task completion, clarity, scanability, and appropriate information density.

* Prefer predictable product UI patterns over marketing-style layouts.
* Keep one obvious primary action per surface.
* Use tables or lists when users naturally need to compare information.
* Give forms labels, helpful hints where needed, validation, and applicable loading, error, empty, and success states.
* Keep frequent actions easy to find and avoid burying them in decorative presentation.
* Avoid excessive cards, gradients, giant headings, ornamental UI, and layouts that reduce usable information density.

### `apps/landing` — Marketing / Persuade UI

`apps/landing` is the marketing website. Optimize it for communication, hierarchy, trust, and conversion.

* Clearly communicate what Senswave is, who it is for, and why it matters.
* Use a clear narrative and make the next action obvious.
* Keep primary and secondary CTA hierarchy unambiguous.
* Allow stronger visual expression than in the product application while preserving accessibility, performance, and responsiveness.
* Do not copy product-dashboard density or interaction patterns into marketing surfaces without a concrete reason.

---

## Node Environment

Before running **any command that relies on Node**, always activate the Node version defined in `.nvmrc`.

This includes commands involving:

* `pnpm`
* `next`
* `tsc`
* `biome`
* `turbo`
* `shadcn`
* package scripts
* Node-based tooling

Always run:

```bash
nvm use
```

The repository currently uses Node:

```text
26.5.0
```

Do not assume the globally active Node version is correct.

Because `nvm use` only affects the current shell session, chain it with commands executed by the agent:

```bash
nvm use && pnpm install
nvm use && pnpm dev
nvm use && pnpm build
nvm use && pnpm typecheck
nvm use && pnpm lint
```

Do not skip `nvm use`.

---

## Package Manager

This repository uses **pnpm only**.

Do not use:

* `npm`
* `yarn`

Use:

```bash
pnpm install
pnpm add <package>
pnpm add -D <package>
pnpm <script>
```

From the monorepo root, package-specific dependencies may be added using:

```bash
pnpm --filter <package-name> add <package>
```

The repository `.npmrc` uses:

```text
save-exact=true
```

Dependency versions must therefore remain exact.

Do not introduce `^` or `~` version ranges.

Do not update unrelated dependencies as part of another task.

Do not add a new dependency when the required functionality already exists in the repository.

---

## Project Structure & Package Boundaries

### Applications

`apps/web` and `apps/landing` are independent applications.

Code inside one application must not be imported directly from another application.

Forbidden:

```ts
import { something } from "../../landing/..."
```

or any equivalent cross-application relative import.

If functionality is needed by multiple applications, extract it into an appropriate package under `packages/`.

### Shared Packages

Packages under `packages/` must be consumed using their workspace package names.

For example:

```ts
import { Button } from "@workspace/ui/button"
```

Do not cross package boundaries using relative filesystem traversal.

Forbidden:

```ts
import { Button } from "../../../../packages/ui/src/components/button"
```

### Path Aliases

Within an application, prefer its configured `@/` alias instead of deeply nested relative imports.

Prefer:

```ts
import { formatDate } from "@/lib/utils/date"
```

over:

```ts
import { formatDate } from "../../../../lib/utils/date"
```

Follow existing aliases and package exports.

Do not create new path aliases unless there is a clear repository-wide need.

---

## Codebase Exploration & Semantic Navigation

This repository provides two complementary code-intelligence systems:

* **Graphify** — use for architecture, dependency relationships, cross-file and cross-package relationships, data flow, impact analysis, and discovering relevant areas of the codebase.
* **Serena** — use for precise symbol-level navigation and editing, including declarations, definitions, implementations, references, symbol overviews, diagnostics, and refactoring.

### Exploration Strategy

For non-trivial tasks involving unfamiliar code, bugs spanning multiple files, architecture changes, refactors, or cross-package changes:

1. Start with **Graphify** to identify relevant applications, packages, files, concepts, dependencies, and likely execution/data-flow paths.
2. Once the relevant area has been identified, use **Serena** for symbol-level investigation.
3. Prefer Serena tools such as:

   * `find_symbol`
   * `find_referencing_symbols`
   * `find_implementations`
   * `find_declaration`
   * `get_symbols_overview`
   * diagnostics tools
4. Before changing a shared/public symbol, use Serena to inspect its references and implementations.
5. Determine the blast radius before editing shared components, hooks, utilities, types, or package exports.
6. Read entire source files only when surrounding context is genuinely required.
7. Use `rg` or text search primarily for:

   * string literals
   * translation/display text
   * environment variables
   * configuration
   * CSS/Tailwind classes
   * route strings
   * documentation/comments
   * generated content
   * cases Graphify or Serena cannot answer
8. Do not invoke Graphify for trivial edits when the exact target is already known.

### Preferred Workflow

For investigation:

```text
Graphify → Serena → targeted source reads → rg fallback
```

For implementation:

```text
Graphify impact analysis
→ Serena symbol/reference analysis
→ targeted edit
→ package validation
→ broader validation if required
→ Graphify update
```

For refactoring:

```text
Graphify dependency analysis
→ Serena references/implementations
→ targeted refactor
→ diagnostics/typecheck
→ lint/build
→ Graphify update
```

---

## Next.js & React Guidelines

### Follow Existing Application Patterns

Before implementing a feature:

1. identify a similar existing feature
2. inspect its component structure
3. inspect how it performs data fetching or mutations
4. inspect its loading and error handling
5. follow the same architecture unless there is a clear reason not to

Do not introduce an alternative architectural pattern for a single feature.

Do not introduce a new:

* state-management library
* form library
* data-fetching library
* validation library
* routing abstraction
* UI framework

without explicit permission.

### Server and Client Boundaries

Respect the existing Next.js server/client component boundaries.

Do not add `"use client"` merely because it is convenient.

Client Components should be used when client-side capabilities are genuinely required, such as:

* React state
* effects
* browser APIs
* interactive event handlers
* client-only libraries

Keep server-only code, credentials, and privileged operations out of client bundles.

Do not move code to the client merely to work around an architectural issue.

### React State

Prefer the simplest appropriate state model.

Avoid:

* duplicated derived state
* unnecessary `useEffect`
* state that can be calculated directly during rendering
* excessive component-level state
* global state for local component concerns

Follow existing repository patterns for state, queries, mutations, and forms.

### Components

Prefer small, focused components.

Before creating a component:

1. Search the existing shared UI package and its exports.
2. Search the relevant application for an existing component or composition that solves the same interaction problem.
3. Reuse or extend an existing primitive when appropriate.
4. Keep feature-specific compositions inside the relevant application.
5. Extract code into a shared package only when it is genuinely application-independent and reusable.
6. Do not create an abstraction merely because two components currently look similar.

Extract a component when it:

* has meaningful reusable behavior
* significantly improves readability
* represents a clear UI concept
* is used in multiple places

Do not split components into many tiny files without a concrete readability or reuse benefit.

Do not create generic abstractions for one-off behavior.

---

## Turborepo Rules

### Prefer Package Tasks over Root Task Logic

Actual task implementations belong in the corresponding app/package `package.json`.

The root `package.json` should delegate orchestration to Turborepo.

Root scripts must use:

```text
turbo run <task>
```

Do not put package-specific build logic directly in root scripts.

### Always Use `turbo run` in Scripts

In:

* `package.json`
* workflows
* CI configuration
* scripts

use:

```text
turbo run build
turbo run lint
turbo run typecheck
```

The shorthand:

```text
turbo build
```

may only be used interactively by humans or agents.

### Do Not Manually Orchestrate Package Tasks

Do not create task chains such as:

```text
package-a build && package-b build && package-c build
```

Do not use `prebuild` scripts to manually build workspace dependencies.

Declare workspace dependencies correctly and rely on Turborepo dependency relationships such as:

```json
"dependsOn": ["^build"]
```

### Package-Specific Turbo Configuration

If a package requires specialized task configuration, prefer a package-local `turbo.json` extending the root:

```json
{
  "extends": ["//"]
}
```

Do not unnecessarily pollute the root `turbo.json` with package-specific overrides.

---

## Environment Variables & Turborepo Cache

Environment variables affecting build or test outputs must be correctly represented in `turbo.json` using the existing `env` or `globalEnv` patterns.

Environment files should live with the application/package consuming them.

Do not create a global root `.env` merely for convenience.

Avoid cross-package relative paths in Turbo task `inputs` or `outputs`.

When the repository root is required, use:

```text
$TURBO_ROOT$
```

Do not expose secrets through client-accessible environment variables.

Treat environment variables intended for browser use as public information.

Never place credentials, tokens, private keys, or backend secrets in client-exposed environment variables.

---

## Available Scripts

Repository-level scripts include:

```bash
pnpm dev
```

Run development servers through Turborepo.

```bash
pnpm build
```

Build all applications and packages in dependency order.

```bash
pnpm lint
```

Run Biome checks.

```bash
pnpm format
```

Format the repository using Biome.

```bash
pnpm typecheck
```

Typecheck workspaces.

```bash
pnpm sync
```

Validate and format workspace dependency versions using syncpack.

```bash
pnpm clear
```

Clear Turborepo cache.

Remember to execute Node-based commands as:

```bash
nvm use && pnpm <command>
```

---

## Development & Validation

During implementation, run the narrowest relevant validation first.

For a package-specific change, prefer package-scoped commands when available:

```bash
nvm use && pnpm --filter <package> typecheck
nvm use && pnpm --filter <package> lint
nvm use && pnpm --filter <package> build
```

When package-specific scripts are not available, use the repository-level scripts.

Before considering a non-trivial change complete, verify at minimum:

```bash
nvm use && pnpm typecheck
nvm use && pnpm lint
```

Run:

```bash
nvm use && pnpm build
```

when the change can affect:

* application compilation
* Next.js rendering/build behavior
* package exports
* environment configuration
* routing
* shared packages
* multiple applications
* production output

If tests exist for the affected functionality, run them.

Do not introduce a new testing framework without explicit permission.

### Runtime & Browser Verification

Typechecking, linting, tests, and production builds do not replace runtime verification for user-facing changes.

After changing UI, routing, forms, client-side data flows, or interactive behavior:

1. Start the affected application through its Turborepo/package script with the required Node version active.
2. Open the exact affected route in a real browser or approved browser automation tool.
3. Exercise the changed user flow rather than checking only that the page renders.
4. Check applicable desktop and mobile viewport behavior.
5. Check browser and server errors and verify applicable loading, empty, error, success, focus, and keyboard states.
6. Use `.agents/skills/next-dev-loop/SKILL.md` when its stated Next.js, Turbopack, and `agent-browser` prerequisites are available.

If authentication, unavailable backend services, missing browser tooling, or unmet `next-dev-loop` prerequisites prevent runtime verification, report exactly what remains unverified. Do not claim the UI change is fully verified based only on static checks.

If validation fails:

* report which command failed
* report the relevant error
* determine whether the failure was introduced by the change when possible
* do not silently ignore failures
* do not claim the task is complete while required validation is failing

---

## UI & Components

### Required UI and React Skills

Use the installed repository skills as part of UI work:

* Before designing, implementing, or materially changing a frontend interface, read and follow `.agents/skills/impeccable/SKILL.md`.
* Treat `apps/web` as Impeccable's **Operate** mode and `apps/landing` as **Persuade** mode unless the specific surface clearly has a different user goal.
* When writing, reviewing, or refactoring React components, Next.js pages, or frontend data fetching, read and follow `.agents/skills/react-best-practices/SKILL.md`.
* After implementing a user-facing UI change, run a focused review of the affected files using `.agents/skills/web-design-guidelines/SKILL.md`. Treat this as a review pass, not as the primary design generator.
* Continue to follow the mandatory shadcn skill workflow whenever shadcn/ui is involved.

The expected UI workflow is:

```text
understand the requirement
→ inspect existing components and repository patterns
→ design the UX for the correct application context
→ implement
→ review UX and accessibility
→ review React and Next.js performance
→ run the application
→ verify the real user flow in a browser
→ finish only after applicable findings are resolved or explicitly reported
```

### Design Principles

UI should be:

* simple
* clean
* consistent
* intuitive
* accessible
* focused on usability

Avoid unnecessary decoration such as:

* decorative gradient glows
* unnecessary custom animations
* excessive shadows
* ornamental wrapper elements
* over-decorated icon cards
* visual complexity without functional purpose

Match existing layouts and components before inventing new presentation patterns.

For example, use existing application patterns such as:

```text
apps/web/components/sign-in/sign-in-form.tsx
```

as references when implementing similar forms or layouts.

---

## shadcn/ui

All shared UI primitives should come from:

```text
packages/ui
```

and be consumed through:

```text
@workspace/ui/*
```

For example:

```ts
import { Button } from "@workspace/ui/button"
import { Alert } from "@workspace/ui/alert"
```

Do not create local application copies of components already available in `packages/ui`.

### Adding Components

If a required shadcn/ui component does not exist in `packages/ui`, add it through the existing shadcn setup.

For example:

```bash
nvm use && pnpm dlx shadcn@latest add <component>
```

Ensure the component is added to the shared UI package rather than duplicated inside an app, unless repository-specific configuration explicitly requires otherwise.

### Mandatory shadcn Skill Usage

Before using, modifying, or adding any shadcn/ui component, **always read**:

```text
.agents/skills/shadcn/SKILL.md
```

Follow the repository-specific instructions in that skill.

Do this before editing shadcn-related code.

---

## Forms & Async Actions

When an asynchronous action is executing, such as:

* login
* registration
* form submission
* save operation
* mutation

do not render a separate loading version of the button.

Keep a single button.

Use the existing loading state to:

* disable the submit button
* disable relevant form inputs
* render `<Spinner />` inside the button

Preferred pattern:

```tsx
<Button
  type="submit"
  className="w-full"
  disabled={isPending}
>
  {isPending && <Spinner />}
  Submit Action
</Button>
```

Avoid complex button state switchers unless they communicate genuinely different actions.

Prevent duplicate submissions while a mutation is pending.

---

## Accessibility

Accessibility is part of implementation correctness.

When creating or modifying interactive UI:

* use semantic HTML where appropriate
* ensure controls have accessible labels
* ensure form fields have associated labels
* preserve keyboard navigation
* preserve visible focus behavior
* do not rely exclusively on color to communicate state
* provide meaningful accessible names for icon-only controls
* use buttons for actions and links for navigation
* avoid clickable generic elements when semantic alternatives exist

Do not remove accessibility attributes from shadcn/ui components without a specific reason.

Follow existing accessible component patterns.

---

## Loading, Empty & Error States

User-facing asynchronous flows should account for applicable states:

```text
loading
success
empty
error
```

Do not assume a request always succeeds.

Use existing repository patterns for:

* loading indicators
* errors
* form errors
* empty states
* notifications
* mutation feedback

Do not introduce a new notification or error-display mechanism when an established one already exists.

Avoid exposing raw backend or internal errors directly to users.

---

## API & Data Contracts

Treat backend API contracts as external contracts.

Do not casually:

* rename expected fields
* change request payload shapes
* change response assumptions
* change enum/string values
* change identifier formats

When changing frontend code around an API contract:

1. identify all relevant consumers
2. inspect existing types and mappings
3. verify the actual current contract
4. preserve compatibility where required

Use Serena to inspect references when changing shared API-facing types.

Use Graphify when the contract affects multiple features or applications.

Avoid spreading API response transformation logic across UI components.

Follow existing mapping/data-access patterns.

---

## Shared UI & Shared Logic

Code needed by both `apps/web` and `apps/landing` should not be copied between applications.

Extract genuinely reusable functionality to a package.

Possible shared concerns include:

* UI primitives
* generic formatting utilities
* shared types
* reusable hooks when application-independent
* design-system functionality

Do not move domain/application-specific logic into a shared package simply to avoid one duplicate.

Shared packages should remain focused and have clear ownership.

---

## Performance

Avoid unnecessary frontend performance regressions.

When implementing UI:

* avoid unnecessary client-side JavaScript
* avoid unnecessary rerenders
* avoid creating large Client Component boundaries without need
* avoid loading expensive libraries for trivial behavior
* avoid duplicating requests when existing data can be reused
* prefer existing Next.js optimization patterns already present in the repository

Do not introduce premature memoization everywhere.

Only add complexity such as memoization when there is a clear need or established project pattern.

---

## Security

Do not:

* add dependencies without justification
* update unrelated dependencies
* expose secrets in frontend code
* embed credentials in source files
* log authentication tokens
* persist sensitive data unnecessarily
* bypass existing authentication or authorization flows
* assume UI visibility is equivalent to backend authorization

Frontend permission checks are UX behavior and must not be treated as the security boundary.

Do not weaken RBAC-related UI behavior when modifying shared Home functionality.

Treat URL parameters, form values, API responses, browser storage, and other client-controlled values as untrusted input.

---

## Dependency Management

Do not add new libraries without explicit permission when:

* an equivalent dependency already exists
* browser or framework functionality is sufficient
* the functionality can reasonably be implemented using existing project utilities

Do not update dependency versions as part of an unrelated task.

Keep dependencies in the package that actually uses them.

Root dependencies should remain limited to repository-level tooling such as:

* Turborepo
* Biome
* syncpack
* other repository-wide tooling

Application dependencies belong to applications.

Shared package dependencies belong to their packages.

---

## Code Style

Follow `.editorconfig` and existing Biome configuration.

Match surrounding code conventions.

Avoid unrelated formatting changes.

Prefer focused changes over broad cleanups.

### Naming

`SCREAM_CASE` names are **never allowed**.

For example, do not create:

```ts
const MAX_RETRY_COUNT = 3
```

Follow the repository naming conventions instead.

This rule is enforced by the Biome `noShoutyConstants` rule.

### TypeScript

Prefer strong typing.

Avoid introducing:

```ts
any
```

when a meaningful type can be expressed.

Do not bypass type errors using:

* unnecessary casts
* `as any`
* `@ts-ignore`
* `@ts-expect-error`

unless there is a concrete, documented reason.

Prefer fixing the underlying type contract.

Reuse existing types instead of redefining equivalent structures locally.

---

## Refactoring Guidelines

Before refactoring shared code:

1. use Graphify to understand dependencies and package relationships
2. use Serena to find references and implementations
3. identify affected applications/packages
4. preserve existing behavior unless behavior changes are explicitly requested
5. update consumers consistently
6. remove obsolete code only after confirming it has no remaining semantic references
7. run relevant typecheck/lint/build validation

Do not combine unrelated refactors with bug fixes.

Do not move code between packages solely because another location appears aesthetically cleaner.

---

## Git & Scope Discipline

Keep changes focused on the requested task.

Do not modify unrelated files.

Do not:

* perform unrelated formatting
* update dependencies incidentally
* rewrite working components without need
* rename unrelated symbols
* change package structure without a concrete requirement
* alter CI/deployment configuration without explicit instruction

If unrelated issues are discovered, report them separately instead of automatically fixing them.

---

## Graphify

This project has a knowledge graph under:

```text
graphify-out/
```

containing important nodes, community structure, architectural relationships, and cross-file relationships.

When the user types `/graphify`, use the installed Graphify skill or instructions before doing anything else.

### Rules

For non-trivial codebase questions, first run:

```bash
graphify query "<question>"
```

when:

```text
graphify-out/graph.json
```

exists.

For relationships between concepts or components:

```bash
graphify path "<A>" "<B>"
```

For focused concept analysis:

```bash
graphify explain "<concept>"
```

Prefer these scoped queries over reading the entire graph or broadly searching source files.

Dirty `graphify-out/` files are expected after hooks or incremental updates.

Dirty graph files are not a reason to skip Graphify.

Skip Graphify only when:

* the graph does not exist
* the task concerns stale or incorrect graph output
* the user explicitly asks not to use Graphify
* the edit is trivial and the exact file/symbol is already known

If:

```text
graphify-out/wiki/index.md
```

exists, prefer it for broad architectural navigation.

Read:

```text
graphify-out/GRAPH_REPORT.md
```

only for broad architecture reviews or when `query`, `path`, and `explain` do not provide sufficient context.

After modifying code, run:

```bash
graphify update .
```

to keep the AST-derived graph current.

---

## Serena

Use Serena for semantic TypeScript/JavaScript navigation and symbol-level operations.

Prefer Serena when:

* locating functions
* locating components
* locating hooks
* locating types/interfaces
* locating exports
* finding declarations
* finding implementations
* finding references
* understanding symbol relationships
* checking diagnostics
* renaming symbols
* determining the impact of a shared-code change

Before changing a shared:

* component
* hook
* utility
* type
* interface
* package export
* API-facing model
* public function

use Serena to inspect semantic references and determine the blast radius.

Do not substitute broad text searching for semantic reference analysis when Serena can answer the question directly.

Use text search instead when searching for literal content rather than semantic relationships.

---

## Definition of Done

Before considering a code-change task complete:

1. The requested behavior is implemented.
2. Existing application and package boundaries are preserved.
3. Existing UI/UX patterns are followed.
4. Relevant Graphify analysis was performed for non-trivial changes.
5. Serena reference/implementation analysis was performed for shared-symbol changes.
6. shadcn skill instructions were followed when shadcn/ui was involved.
7. Impeccable guidance was followed for frontend interface changes.
8. Vercel React best-practice guidance was followed for React and Next.js changes.
9. A focused Web Interface Guidelines review was completed after user-facing UI changes.
10. Relevant package-level validation passes.
11. `pnpm typecheck` passes for changes requiring repository-wide verification.
12. `pnpm lint` passes for changes requiring repository-wide verification.
13. `pnpm build` passes when the change can affect production build behavior.
14. Relevant existing tests pass when tests cover the affected functionality.
15. The affected route and real user flow were checked at runtime in a browser when the change is user-facing.
16. Loading, empty, and error states were considered where applicable.
17. Accessibility was considered for user-facing changes.
18. No unnecessary Client Component boundary was introduced.
19. No unrelated dependencies were added or updated.
20. No secrets or sensitive information were exposed.
21. No unrelated refactors or formatting changes were introduced.
22. `graphify update .` was run after source-code changes.
23. Any remaining failures, assumptions, risks, or unverified behavior are clearly reported.
