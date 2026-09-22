# Technical Analysis: Home Selection, State Management, and SignalR Live Updates

## 1. Architecture Overview & SignalR Hub Contract

### 1.1 SignalR Hub Connection & Endpoints
* **Hub Endpoint URL:** `signalr/liveupdates/live` (relative to API Base URL)
* **Authentication:** Bearer token passed via `accessTokenFactory` / `AccessTokenProvider`. On the backend, `LiveUpdatesHub` is decorated with `[Authorize(AuthenticationSchemes = "Identity.Bearer")]`.

### 1.2 Hub Invocation Signatures (Client → Server)
* `Initialize(string homeReferenceId)`
  * **Parameters:** `homeReferenceId` (Guid as string).
  * **Behavior:** Backend checks rate limits, verifies home ownership/membership permissions, joins SignalR connection groups for the home's devices and `dataSourceId`, and responds with `Initialized()` or `FailedToInitialize(reason)`. Must be invoked whenever the active home changes.

### 1.3 Hub Client Events (Server → Client)
* **`Initialized()`**
  * Void parameter event broadcasted to caller upon successful home subscription.
* **`FailedToInitialize(string reason)`**
  * Called when rate limited or user lacks access to the requested home.
* **`Update(string updateType, JsonNode data)`**
  * Primary event channel carrying live state changes. The payload `data` is a JSON object with properties specific to `updateType`:
    1. `deviceTileActionUpdate`: Payload contains `{ deviceId }`. Used to trigger single device tile update.
    2. `widgetsActionUpdate`: Payload contains `{ deviceId }`. Used to refresh widgets bound to device.
    3. `dataSourceStateUpdate`: Payload contains `{ dataSourceId, state }`. Used to update active home's MQTT broker status.
    4. `devicePresenceUpdate`: Payload contains `{ deviceId }`. Used to refresh device online/offline status in lists.
* **`AccessNotGrantedToHome(string homeId, string message)`**
  * Handled by legacy client listeners for unauthorized home access notifications.

---

## 2. Reference Implementation: Mobile (`SenswaveLabs/Mobile`)

### 2.1 State Structures & Storage
* **State Types (`src/types/HomeTypes.tsx`):**
  ```ts
  export interface HomeDataSource { id: string; name: string; state: string; }
  export interface Room { id: string; name: string; }
  export interface Location { latitude: number; longitude: number; }
  export interface Home {
    id: string;
    name: string;
    icon: string;
    isOwner: boolean;
    dataSource: HomeDataSource;
    location: Location;
    rooms: Room[];
  }
  ```
* **Local Storage Behavior:**
  * Mobile **does not store** the active `homeId` in persistent storage (`AsyncStorage` / `SecureStore`).
  * On initial app launch, `initializeCurrentHome()` retrieves device GPS coordinates via `getCurrentLocation()` and sends `GET v1/homes/current?latitude=...&longitude=...`.
  * If the API returns a summary, Mobile follows up with `GET v1/homes/{homeId}` to fetch the complete home object into context state.

### 2.2 Context Architecture & API Flow (`HomeProvider.tsx`)
* Provider `HomeProvider` maintains `currentHome` (`Home | undefined`) and `loading` (`boolean`).
* **API Calls:**
  * `initializeCurrentHome()`: `GET v1/homes/current?latitude=...&longitude=...` followed by `GET v1/homes/{id}`.
  * `setCurrent(homeId)`: `GET v1/homes/{homeId}`. Sets `currentHome`.
  * `refreshCurrent()`: Re-fetches `GET v1/homes/{currentHome.id}`.
  * `refreshRooms()`: Fetches `GET v1/homes/{currentHome.id}/rooms/display`.
  * `updateHomeDataSourceState(dataSourceId, state)`: Directly updates `currentHome.dataSource.state` in local state if `dataSourceId` matches `currentHome.dataSource.id`.

### 2.3 SignalR Integration (`SignalRProvider.tsx` & `LiveUpdateProvider.tsx`)
* `SignalRProvider`: Initializes `@microsoft/signalr` `HubConnectionBuilder` using current session access token. Automatic reconnect logic with 15s retry timer.
* `LiveUpdateProvider`:
  * Subscribes to `home.current` changes. Whenever `home.current.id` changes, invokes `signalR.data.connection.invoke("Initialize", home.current.id)`.
  * Registers `connection.on("Update", (updateType, data) => ...)`:
    * Delegates `deviceTileActionUpdate` to per-device registered callbacks.
    * Delegates `widgetsActionUpdate` to `device.smartRefresh(data.deviceId)`.
    * Delegates `dataSourceStateUpdate` to `home.updateHomeDataSourceState(data.dataSourceId, data.state)`.
    * Delegates `devicePresenceUpdate` to `deviceList.refreshDevice(data.deviceId)`.

---

## 3. Reference Implementation: Web-Poc (`SenswaveLabs/Web-Poc`)

### 3.1 Services Architecture
* **`HomeService` (`Senswave.Web/Services/HomeService.cs`):**
  * Holds in-memory `HomeDetails? CurrentHome` protected by `SemaphoreSlim _initLock`.
  * `Initialize()`: If `_currentHome` is null, calls `integrationService.GetCurrentHome()` (`GET v1/homes/current`), followed by `integrationService.GetHome(id)` (`GET v1/homes/{id}`).
  * `ChangeHome(newHomeId)`: Fetches `GetHome(newHomeId)`, updates `CurrentHome` property, fires `OnChange` event for UI re-rendering.
  * `GetHomes()`: `GET v1/homes`.

* **`LiveUpdateService` (`Modules/Senswave.Web.LiveUpdate/Services/LiveUpdateService.cs`):**
  * Encapsulates `Microsoft.AspNetCore.SignalR.Client.HubConnection`.
  * `Initialize(string homeId)`: Connects to `{Api:BaseUrl}/signalr/liveupdates/live` with JWT token. On connection, sends `_connection.SendAsync("Initialize", homeId)`.
  * Maps string `updateType` via `UpdateTypesExtension` enum parser to `UpdateType` enum (`DeviceTileActionUpdate`, `WidgetsActionUpdate`, `DataSourceStateUpdate`).
  * Fires event `OnUpdate?.Invoke(new UpdateEvent { Type, Payload })`.
  * Pages like `Pages/Devices/List.razor` subscribe to `LiveUpdateService.OnUpdate` to trigger data refresh.

---

## 4. Front-End Target Architecture: `senswave-frontend` (`dredziasty/senswave-frontend`)

### 4.1 Layout & Component Conventions
* Monorepo managed by Turborepo and pnpm. Next.js App Router under `apps/web`.
* App shell layout: `apps/web/app/(protected)/layout.tsx` wraps protected routes with:
  ```tsx
  <TooltipProvider>
    <SidebarProvider className="h-svh overflow-hidden">
      <AppSidebar />
      <SidebarInset className="min-h-0 overflow-hidden">
        <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b px-6 bg-background/50">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <ActiveBreadcrumbs />
          </div>
          <ThemeToggle />
        </header>
        <ScrollArea className="min-h-0">
          <div className="p-6">{children}</div>
        </ScrollArea>
      </SidebarInset>
    </SidebarProvider>
  </TooltipProvider>
  ```
* UI Components imported exclusively from `@workspace/ui/*` package (e.g. `@workspace/ui/dropdown-menu`, `@workspace/ui/button`, `@workspace/ui/sidebar`).

### 4.2 Current State & Dependencies
* `apps/web/stores/auth.ts`: Zustand store managing auth state (`user`, `token`, `isAuthenticated`). Token stored in cookies (`accessToken`).
* `apps/web/hooks/api/use-homes.ts`: SWR hooks (`useHomes`, `useHome`, `useCreateHome`, `useUpdateHome`, `useDeleteHome`).
* **Missing Components:**
  * Active home selection store/context (persisting active home ID or hydrating default home).
  * `@microsoft/signalr` package is not currently installed in `apps/web` or root.
  * LiveUpdate provider / hook subscribing to `signalr/liveupdates/live` hub.
