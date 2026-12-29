# Repository and boundaries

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

## Issue and pull request templates

`.github/ISSUE_TEMPLATE` has forms for a bug, a feature and a task. `.github/pull_request_template.md` fills the description of a new pull request. The backend and mobile repositories have the same set, so make shared changes in all three.

`gh issue create --body` and `gh pr create --body` skip the templates. Read the matching file first and use its headings. Report vulnerabilities as described in the [security policy](../../.github/SECURITY.md), never in an issue.
