# Senswave Landing Design System

## Direction contract

**THESIS:** A maker's bench becomes a working home in one legible journey; the page refuses the generic SaaS hero followed by interchangeable feature cards.  
**OWN-WORLD:** Senswave's warm neutral canvas, precise hairlines, raised instrument surfaces, yellow primary actions, teal connection signals, Geist interface type, and product screenshots treated as real equipment.  
**STORY:** See the finished control surface, understand the five steps from hardware through MQTT to shared daily use, inspect real Android screens, then download the app.  
**FIRST VIEWPORT:** A large left-aligned promise and two actions occupy the left half; a structured workbench of two real phone screens occupies the right and exposes dashboard and device control immediately.  
**FORM:** Workshop to working home, selected surface direction, seed `85c4b4fb`; the journey and screenshot sequence provide a single visual signal path without decorative looping motion.  
**FINISH:** unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Scope

This system applies to `apps/landing`. Shared brand color and browser-surface tokens live in `@workspace/ui/brand.css` and are also consumed by `apps/web`. The landing composition and marketing hierarchy remain application-specific.

## Principles

- Persuade through a clear product journey and real interface evidence.
- Keep the Android download as the single dominant conversion; web sign-in remains secondary.
- Describe only repository-confirmed capabilities and avoid unsupported pricing or performance claims.
- Use cards for coherent product surfaces, not as wrappers for every feature.
- Keep navigation, controls, focus behavior, and responsive structure consistent with the web application.

## Visual language

The canvas is a warm neutral surface. Raised areas use the shared `surface-raised` token and precise one-pixel borders. Yellow identifies the primary action; teal signals live or connected state. Shadows are restrained and reserved for physical separation. Decorative glows, gradient typography, and continuous motion are not part of the system.

## Typography

Geist is used for headings and body text. Geist Mono is reserved for step numbers and compact technical sequences. The landing page uses larger, persuasive headings while retaining the web application's direct language and tight tracking.

## Structure

The homepage follows five blocks: product promise, capability contract, maker journey, product proof, and closing conversion. At desktop widths, the hero and explanatory sections use a twelve-column grid. At mobile widths, content follows a single reading order, calls to action become full-width, and navigation moves into a sheet.

## Product imagery

The four existing Android screenshots in `public/screen-1.webp` through `public/screen-4.webp` are the approved product evidence supplied by the repository. They are not generated marketing art and remain unmodified. The phone frame (`components/landing/phone-mockup.tsx`) follows the Google Play graphics: a thin warm frame, moderate corners, and the whole screenshot including the status bar. The hero prioritizes the two first-viewport images; the full product sequence loads responsively below the fold.

## Accessibility and motion

Target WCAG 2.2 AA. The shell provides a skip link and one main landmark, the page keeps a single `h1`, mobile navigation has an accessible dialog title and description, and icon-bearing controls retain accessible names. Motion is limited to component state transitions and collapses under `prefers-reduced-motion`.
