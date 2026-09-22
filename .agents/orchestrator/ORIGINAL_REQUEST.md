# Original User Request

## 2026-07-29T13:14:27Z

<USER_REQUEST>
You are tasked with generating the detailed technical sub-plan file `active_home_plan.md` at:
`C:\Users\kamil\.gemini\antigravity\brain\68c0aa92-2eb4-4123-9de7-19dbe710e1ca\active_home_plan.md`

Use `write_to_file` to write the plan file. Pass `Overwrite: true` and provide `ArtifactMetadata` with `UserFacing: true`, `RequestFeedback: false`, and a summary.

Content Requirements for `active_home_plan.md`:
1. Title: **Active Home Context Architecture & Implementation Sub-Plan**
2. Executive Summary: Overview of Frontend Active Home Context architecture across `senswave-frontend` (`apps/web`), `Web-Poc`, and `Mobile`.
3. HomeProvider & Store Architecture:
   - Create `useActiveHomeStore` Zustand store in `apps/web/stores/use-active-home-store.ts`.
   - Interface `ActiveHomeState`: `activeHomeId: string | null`, `activeHome: HomeDto | null`, `isLoading: boolean`, `error: string | null`, `setActiveHomeId(id: string)`, `setActiveHome(home: HomeDto | null)`, `clearActiveHome()`, `hydrateActiveHome(homes: HomeDto[])`.
   - Persistence using `localStorage` (`senswave_active_home_id`) with fallback auto-selection algorithm (stored ID -> `/api/v1/homes/current` -> first home from `useHomes()` -> null).
   - Provide complete production-grade TypeScript code snippet for `use-active-home-store.ts`.
4. Navigation Header Switcher Component:
   - `apps/web/components/layout/active-home-switcher.tsx`: Dropdown / Selector component integrated into header (`apps/web/app/(protected)/layout.tsx`).
   - Displays active home name & icon, status badge (dataSource state), dropdown list of available homes, "Add New Home" / "Join Home" actions. Uses `@workspace/ui/dropdown-menu` and `@workspace/ui/button`.
   - Provide complete production-grade TypeScript React code snippet for `active-home-switcher.tsx`.
5. Onboarding State Gate (Route Guard):
   - `apps/web/components/auth/active-home-guard.tsx` and layout integration: If user has 0 homes (`homes.length === 0`), enforce onboarding view forcing "Create Home" or "Join with Code".
   - Provide complete production-grade TypeScript React code snippet for `active-home-guard.tsx` and layout integration.
6. SignalR & Device Integration:
   - Package dependency: `@microsoft/signalr`.
   - SignalR hub connection manager (`apps/web/lib/signalr.ts` and `apps/web/hooks/use-signalr.ts`): Connects to `${config.apiUrl}/signalr/liveupdates/live` with Bearer JWT token.
   - Active Home Initialization: Automatically calls `hubConnection.invoke("Initialize", activeHomeId)` whenever `activeHomeId` changes or connection connects.
   - Device listing hook (`apps/web/hooks/api/use-devices.ts`): Accepts `activeHomeId`, updates SWR key (`/api/v1/devices?homeId=${activeHomeId}`).
   - Provide complete production-grade TypeScript code snippets for `lib/signalr.ts`, `hooks/use-signalr.ts`, and `hooks/api/use-devices.ts`.
7. Mobile Parity & Architectural Cross-Reference Matrix:
   - Reference `y:\home\kamil\repos\Mobile\src\contexts\domain\HomeProvider.tsx`, `SignalRProvider.tsx`, `LiveUpdateProvider.tsx`, and `y:\home\kamil\repos\Web-Poc\src\Senswave.Web\Services\HomeService.cs` & `LiveUpdateService.cs`.
   - Detailed comparison matrix matching state management, hub invocations (`Initialize`), API endpoints, and real-time event handlers across Mobile, Web-Poc, and Web.
8. Playwright Verification E2E Test Scenario:
   - File: `apps/web/e2e/active-home-context.spec.ts`.
   - Test cases: Initial auto-selection from localStorage/API, switching active home via header switcher, 0-home onboarding gate redirect, and SignalR hub `Initialize` invocation.
   - Provide complete Playwright TypeScript test script.

Write the file directly using `write_to_file` to `C:\Users\kamil\.gemini\antigravity\brain\68c0aa92-2eb4-4123-9de7-19dbe710e1ca\active_home_plan.md`.
</USER_REQUEST>
