# Interface work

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

### Product consistency and copy

* Inspect the closest existing view before editing. Match its table frame, density, column alignment, row actions, loading and empty states; reuse `DataTableFrame` and shared primitives.
* Do not add explanatory subtitles to every card, paragraphs under statuses, permission tutorials, repeated descriptions or implementation details. Labels, values and actions are usually sufficient.
* Keep empty and error copy short. Include a next action only when it helps recovery; preserve accessible names and essential validation guidance.
* One resource list per flow. Diagnostics shows status, observations and read-only inspection; create/edit/delete belongs in the established configuration view. Link to it instead of duplicating its table or forms.
* Use resource names and consistent capitalization in breadcrumbs. Missing or inaccessible names use a neutral resource label, never a UUID. Navigation should reflect the user's task, not expose technical URL segments.
* Home/Room is the entry point for everyday device controls. Management views may keep secondary links.

### `apps/landing` — Marketing / Persuade UI

`apps/landing` is the marketing website. Optimize it for communication, hierarchy, trust, and conversion.

* Clearly communicate what Senswave is, who it is for, and why it matters.
* Use a clear narrative and make the next action obvious.
* Keep primary and secondary CTA hierarchy unambiguous.
* Allow stronger visual expression than in the product application while preserving accessibility, performance, and responsiveness.
* Do not copy product-dashboard density or interaction patterns into marketing surfaces without a concrete reason.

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
pnpm dlx shadcn@latest add <component>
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
