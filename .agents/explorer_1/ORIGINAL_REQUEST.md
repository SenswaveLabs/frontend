## 2026-07-29T15:14:46Z
<USER_REQUEST>
You are explorer_1 working in working directory y:\home\kamil\repos\senswave-frontend\.agents\explorer_1.

Your task is to inspect the following reference files across three repositories:
1. Mobile (`y:\home\kamil\repos\Mobile`):
   - `src/contexts/domain/HomeProvider.tsx`
   - `src/contexts/SignalRProvider.tsx`
   - `src/contexts/domain/LiveUpdateProvider.tsx`
   - Any related custom contexts or types (`HomeTypes.tsx`, etc.)
2. Web-Poc (`y:\home\kamil\repos\Web-Poc`):
   - `src/Senswave.Web/Services/HomeService.cs`
   - `src/Senswave.Web/Services/LiveUpdateService.cs`
   - Any related controller or service handling SignalR hub connection or home state.
3. senswave-frontend (`y:\home\kamil\repos\senswave-frontend`):
   - `apps/web/app/(protected)/layout.tsx` (or auth/protected layout files)
   - Packages UI components in `packages/ui` (specifically `@workspace/ui/dropdown-menu` and `@workspace/ui/button`)
   - Existing hooks/stores/services structure in `apps/web`.

Write a detailed analysis report to `y:\home\kamil\repos\senswave-frontend\.agents\explorer_1\analysis.md` detailing:
- Exact state structures, functions, hub invocation signatures (e.g. `Initialize`), SignalR update events (`Update`, `deviceTileActionUpdate`, `widgetsActionUpdate`, `dataSourceStateUpdate`, `AccessNotGrantedToHome`).
- How Mobile handles home selection, local storage, API calls, and SignalR live updates.
- How Web-Poc handles home state and LiveUpdate.
- Exact component imports and layout conventions in `senswave-frontend`.

Then write `y:\home\kamil\repos\senswave-frontend\.agents\explorer_1\handoff.md` and send a message back to parent with key findings.
</USER_REQUEST>
