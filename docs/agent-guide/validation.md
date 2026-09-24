# Validation and completion

## Development & Validation

During implementation, run the narrowest relevant validation first.

For a package-specific change, prefer package-scoped commands when available:

```bash
pnpm --filter <package> typecheck
pnpm --filter <package> lint
pnpm --filter <package> build
```

When package-specific scripts are not available, use the repository-level scripts.

Before considering a non-trivial change complete, verify at minimum:

```bash
pnpm typecheck
pnpm lint
```

Run:

```bash
pnpm build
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
