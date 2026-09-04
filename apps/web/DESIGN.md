# Senswave Web Design System

## Direction contract

**THESIS:** A calm instrument panel makes device state and the next permitted action obvious; it refuses both marketing spectacle and anonymous gray admin UI.  
**OWN-WORLD:** Warm paper-like neutral surfaces, precise hairlines, yellow primary controls, teal connected/selected states, compact status marks, Geist for interface language, and Geist Mono only for identifiers and measured data.  
**STORY:** Select a home, read its state, locate the relevant device or infrastructure record, act with confidence, and see the result without losing context.  
**FIRST VIEWPORT:** A restrained shell frames one dense work surface: breadcrumb rail above a compact page header, status adjacent to identity, and one yellow primary action aligned right; operational content begins immediately below.  
**FORM:** Calm Instrument, fourth grounded direction, seed `edc73199`; state changes keep stable positions, dense data preserves a map-like scan path, and detail unfolds adaptively.  
**FINISH:** unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Scope

This operational system applies only to `apps/web`. The warm surface palette, yellow primary action, teal connection language, focus treatment, and browser-surface rules are shared with `apps/landing` through `@workspace/ui/brand.css`. Web-only status, sidebar, density, and operational patterns remain scoped by the `senswave-web` identifier.

## Principles

- Operate, do not persuade: prioritize task completion, state clarity, and comparison.
- One visually dominant primary action per surface; secondary and destructive actions remain quieter until needed.
- Keep identifiers, measurements, statuses, and actions in stable positions when data changes.
- Reveal advanced configuration progressively, but never hide current state, errors, permissions, or recovery actions.
- Use semantic tokens exclusively. Raw color values belong only in theme token definitions.

## Color tokens

The web theme defines canvas, raised and subtle surfaces; strong and quiet borders; focus; and the status tones `positive`, `warning`, `critical`, `info`, and `neutral`, each with foreground, surface, and border tokens. Yellow is reserved for the primary action and its focus relationship. Teal is reserved for active selection, connection, and live state. Every status also carries a text label and may carry an indicator; color alone is never the message.

## Typography

- Interface and headings: Geist via `--font-sans`.
- Identifiers, MQTT topics, session ids, payloads, timestamps that benefit from alignment, and measured values: Geist Mono via `--font-mono`.
- Page title: `text-2xl`, semibold, tight but not below `-0.04em` tracking.
- Section title: `text-base`, medium.
- Body: `text-sm` for operational surfaces, `text-base` for auth and legal reading.
- Supporting text: `text-sm text-muted-foreground`, normally capped near 70 characters.
- Tabular numbers use `tabular-nums`.

## Density and spacing

The default rhythm uses `gap` rather than margin-driven `space-x`/`space-y`. Page sections are separated by 24–32 px; related controls by 8–12 px. `Table` defaults to `comfortable`; `compact` is used for infrastructure, administrative, log, subscription, operation, and widget lists. Touch-oriented device and simple home/room lists remain comfortable at narrow viewports. Controls preserve at least a 44 px target on touch layouts even when the visual table density is compact.

## Surfaces and hierarchy

- Canvas: the application background.
- Raised surface: cards, dialogs, menus, and sticky shell chrome.
- Subtle surface: grouped secondary information and selected rows.
- Cards represent a coherent object or work area, not every paragraph. Use the full `CardHeader`, `CardTitle`, optional `CardDescription`, `CardAction`, and `CardContent` composition.
- `PageHeader` owns page identity, optional context/status, description, and actions. Only one action may use the primary button treatment.
- Tables and list frames should expose loading, empty, error, and populated states without changing the surrounding geometry.

## Component contracts

- `StatusBadge`: `tone` is semantic, `label` is required, and `indicator` is optional. Backend-to-tone mapping stays in the domain component.
- `IconAction`: requires `label` and an icon component; it supplies the accessible name and tooltip. Use it only where the icon meaning is familiar and the label remains available to assistive technology.
- `DialogContent`: `size="sm" | "md" | "lg"`; scrolling is bounded to the viewport by the primitive rather than local `max-w`/`max-h` combinations.
- `Table`: `density="comfortable" | "compact"`; the default is compatible with existing consumers.
- `PageHeader`: title, optional description/status, and actions with a single dominant primary action.
- `FormDialog`: standard title, description, responsive content width, pending close protection, and footer placement; domain forms own schemas and mutations.
- `ConfirmActionDialog`: standard destructive confirmation, pending close protection, and one in-place spinner.
- `DataTableFrame`: stable border, accessible region label, optional supporting text and toolbar; domain tables own columns and behavior.

## Forms and asynchronous actions

Forms use `FieldGroup` and `Field`, associated labels, `data-invalid` on the field, and `aria-invalid` on the control. While a mutation is pending, relevant controls and dialog dismissal are disabled. A single submit button remains mounted and displays `Spinner` inside it. Errors explain the problem and the recovery without exposing raw backend internals.

## States

- Loading: preserve layout with `Skeleton`; use `Spinner` only for an immediate action or indeterminate compact wait.
- Empty: use `Empty` with a plain explanation and the one appropriate next action.
- Error: use `Alert` with a recovery action when one exists.
- Success: confirm with existing `sonner` notifications and refresh the affected data in place.
- Read-only/no permission: retain useful state and suppress or disable unavailable actions with explanatory copy.
- Live/connection: use `StatusBadge` with text and optional indicator; transient connection states use `warning`, healthy live state uses `positive`, and unavailable/error uses `critical` or `neutral` according to severity.

## Responsive behavior

At 1440 px, favor comparison and compact infrastructure tables. At 390 px, page actions stack to full width where needed, dialogs use the available viewport, tables scroll horizontally without clipping actions, and cards avoid fixed heights. The shell preserves the current route context. Long names truncate only when the complete value remains available through context, detail, or accessible labeling.

## Motion and browser surfaces

State transitions are short and stable: values update in place rather than sliding the layout. The single authored motion language is a restrained opacity/blur settle for overlays and live-state changes, disabled under `prefers-reduced-motion`. Selection, caret, scrollbars, focus rings, underlines, and tabular numerals are themed within the web scope.

## Accessibility

Target WCAG 2.2 AA. Preserve semantic headings, buttons for actions, links for navigation, visible `:focus-visible`, dialog titles/descriptions, keyboard operation, screen-reader labels, non-color status labels, reduced motion, and adequate touch targets.
