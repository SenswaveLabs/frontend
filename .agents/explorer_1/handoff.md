# Handoff Report: Home Selection and LiveUpdate Analysis

## 1. Observation

### 1.1 Mobile Repository (`Mobile`)
* `src/types/HomeTypes.tsx:30-40`: `Home` interface contains `id`, `name`, `icon`, `isOwner`, `dataSource: HomeDataSource`, `location: Location`, `rooms: Room[]`.
* `src/contexts/domain/HomeProvider.tsx:103-134`: `initializeCurrentHome()` invokes `httpClient.get("v1/homes/current?latitude=...&longitude=...")`, then `httpClient.get("v1/homes/${currentHome.id}")` to fetch complete details into state.
* `src/contexts/domain/HomeProvider.tsx:48-61`: `setCurrent(homeId: string)` executes `httpClient.get("v1/homes/${homeId}")` and sets `currentHome`.
* `src/contexts/SignalRProvider.tsx:36-43`: SignalR connection established to `signalr/liveupdates/live` using `accessTokenFactory: () => accessTokenRef.current`.
* `src/contexts/domain/LiveUpdateProvider.tsx:104-110`: `useEffect` watches `home.current` and calls `signalR.data.connection.invoke("Initialize", home.current.id)`.
* `src/contexts/domain/LiveUpdateProvider.tsx:65-90`: Listens to hub event `"Update"` with `updateType` values: `"deviceTileActionUpdate"`, `"widgetsActionUpdate"`, `"dataSourceStateUpdate"`, `"devicePresenceUpdate"`. Also listens to `"AccessNotGrantedToHome"`.

### 1.2 Web-Poc Repository (`Web-Poc`)
* `src/Senswave.Web/Services/HomeService.cs:37-118`: `Initialize()` fetches `GetCurrentHome()` (`v1/homes/current`) and `GetHome(currentHomeId)`. Updates in-memory `_currentHome` property and triggers `OnChange` event.
* `src/Senswave.Web/Services/HomeService.cs:153-208`: `ChangeHome(newHomeId)` fetches `GetHome(newHomeId)`, updates `CurrentHome`, and triggers `OnChange`.
* `src/Modules/Senswave.Web.LiveUpdate/Services/LiveUpdateService.cs:26-81`: Builds SignalR `HubConnection` to `signalr/liveupdates/live`, listens to `"Update"` (type parsed via `ToUpdateType()`), and invokes `SendAsync("Initialize", homeId)`.

### 1.3 Backend Repository (`senswave-backend`)
* `src/Modules/LiveUpdate/Senswave.LiveUpdates.Api/Hubs/LiveUpdatesHub.cs:50`: Hub method `Initialize(string homeReferenceId)`. Checks permissions and adds connection to mass-transit / SignalR groups. Responds with `Clients.Caller.Initialized()` or `Clients.Caller.FailedToInitialize("No access to home.")`.
* `src/Modules/LiveUpdate/Senswave.LiveUpdates.Api/Hubs/ILiveUpdatesHub.cs:10-12`: Defines client contract: `Initialized()`, `FailedToInitialize(string reason)`, `Update(string updateType, JsonNode data)`.

### 1.4 Frontend Repository (`senswave-frontend`)
* `apps/web/app/(protected)/layout.tsx:16-61`: Protected layout uses `@workspace/ui/sidebar` (`SidebarProvider`, `AppSidebar`, `SidebarInset`, `SidebarTrigger`), `ActiveBreadcrumbs`, `ThemeToggle`, `Toaster`, `CurrentUserInitializer`, and `ConsentsModal`.
* `packages/ui/src/components/dropdown-menu.tsx:8-284`: `@workspace/ui/dropdown-menu` wrapping `@base-ui/react/menu`.
* `packages/ui/src/components/button.tsx:41-54`: `@workspace/ui/button` wrapping `@base-ui/react/button`.
* `@microsoft/signalr` package is **not present** in `apps/web/package.json` or root `package.json`.

---

## 2. Logic Chain

1. **Backend Hub Protocol:** The SignalR hub endpoint `signalr/liveupdates/live` requires Bearer token authentication. Clients MUST call `Initialize(homeId)` whenever active home selection changes to join the corresponding live updates push groups.
2. **Event Payload Handling:** Server pushes real-time updates through `Update(updateType, data)`. Handled event types across Mobile and Web-Poc are `deviceTileActionUpdate`, `widgetsActionUpdate`, `dataSourceStateUpdate`, and `devicePresenceUpdate`.
3. **Active Home Discovery:** Both reference clients initialize current home state via `GET v1/homes/current`, followed by fetching full home details with `GET v1/homes/{homeId}`. Neither client relies on local storage to persist active home selection across sessions.
4. **Integration Gap in `senswave-frontend`:** `senswave-frontend` has `useHomes` (SWR-based API fetcher) but lacks:
   - Global active home state management (store or provider).
   - SignalR hub connection manager and `@microsoft/signalr` package.
   - LiveUpdate event listener hook/context to trigger component state revalidations.

---

## 3. Caveats

* **Geolocated Default Home:** Mobile passes `latitude` and `longitude` query params to `v1/homes/current`. Web-Poc does not pass geolocation. In `senswave-frontend`, browser geolocation can be optional.
* **Package Installation:** Adding `@microsoft/signalr` to `apps/web` will require running `pnpm add @microsoft/signalr` inside `apps/web`.

---

## 4. Conclusion

The inspection of Mobile, Web-Poc, backend, and `senswave-frontend` provides a complete blueprint for implementing Home Selection and SignalR LiveUpdate in `senswave-frontend`:
1. Create a Zustand store or React Context (`useHomeStore` or `HomeProvider`) to hold `currentHome` and `homesList`.
2. Add `@microsoft/signalr` dependency to `apps/web`.
3. Implement `SignalRProvider` / `useLiveUpdates` hook connecting to `signalr/liveupdates/live` using `useAuthStore` bearer token.
4. Invoke hub method `Initialize(currentHome.id)` upon home selection change.
5. Listen to `"Update"` events (`deviceTileActionUpdate`, `widgetsActionUpdate`, `dataSourceStateUpdate`, `devicePresenceUpdate`) to trigger SWR revalidations or local state updates.
6. Integrate active home switcher component into `AppSidebar` using `@workspace/ui/dropdown-menu` and `@workspace/ui/button`.

---

## 5. Verification Method

* **Files to Inspect:**
  - `y:\home\kamil\repos\senswave-frontend\.agents\explorer_1\analysis.md`
  - `y:\home\kamil\repos\senswave-frontend\.agents\explorer_1\handoff.md`
  - `y:\home\kamil\repos\Mobile\src\contexts\domain\HomeProvider.tsx`
  - `y:\home\kamil\repos\Web-Poc\src\Modules\Senswave.Web.LiveUpdate\Services\LiveUpdateService.cs`
  - `y:\home\kamil\repos\senswave-backend\src\Modules\LiveUpdate\Senswave.LiveUpdates.Api\Hubs\LiveUpdatesHub.cs`

* **Verification Commands:**
  - Verify `analysis.md` and `handoff.md` exist in `y:\home\kamil\repos\senswave-frontend\.agents\explorer_1\`.
