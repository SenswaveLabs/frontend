# Tooling and workspace tasks

## Node Environment

The environment provides the Node version defined in `.nvmrc`:

```text
26.15.1
```

Do not run `source ~/.nvm/nvm.sh` or `nvm use` before running `pnpm` and other Node commands. The required Node version and `pnpm` are already available directly in the environment PATH.

Run commands directly:

```bash
pnpm install
pnpm dev
pnpm build
pnpm typecheck
pnpm lint
```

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

Remember to execute commands directly:

```bash
pnpm <command>
```
