# Code navigation and refactoring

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
