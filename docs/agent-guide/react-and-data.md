# React and data contracts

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
