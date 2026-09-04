# Component Classification

This inventory classifies every TSX surface present in `apps/web` at the start of the Calm Instrument migration. A route entry is classified even when it only adapts data into a client component. New files added by the migration are listed in the reusable application patterns section.

## Shared primitives

No shared primitive is implemented inside `apps/web`. The application consumes primitives from `packages/ui` through `@workspace/ui/<component>`. The migration adds `StatusBadge` and `IconAction` there and extends `DialogContent` and `Table` compatibly.

## Reusable application patterns

- `components/active-breadcrumbs.tsx`
- `components/app-sidebar/app-sidebar.tsx`
- `components/app-sidebar/sidebar-user-profile.tsx`
- `components/data-pagination.tsx`
- `components/patterns/confirm-action-dialog.tsx`
- `components/patterns/data-table-frame.tsx`
- `components/patterns/form-dialog.tsx`
- `components/patterns/page-header.tsx`
- `components/providers/current-home-provider.tsx`
- `components/providers/current-user-initializer.tsx`
- `components/providers/live-updates-provider.tsx`
- `app/(protected)/layout.tsx`
- `app/(public)/layout.tsx`

## Domain components

### Route boundaries and route clients

- `app/(protected)/page.tsx`
- `app/(protected)/dashboard-client.tsx`
- `app/(protected)/homes/page.tsx`
- `app/(protected)/homes/client.tsx`
- `app/(protected)/homes/[id]/page.tsx`
- `app/(protected)/homes/[id]/client.tsx`
- `app/(protected)/devices/page.tsx`
- `app/(protected)/devices/client.tsx`
- `app/(protected)/devices/[id]/page.tsx`
- `app/(protected)/devices/[id]/client.tsx`
- `app/(protected)/devices/[id]/dashboards/page.tsx`
- `app/(protected)/devices/[id]/dashboards/client.tsx`
- `app/(protected)/devices/[id]/dashboards/[dashboardId]/page.tsx`
- `app/(protected)/devices/[id]/dashboards/[dashboardId]/client.tsx`
- `app/(protected)/data-sources/page.tsx`
- `app/(protected)/data-sources/client.tsx`
- `app/(protected)/data-sources/[id]/page.tsx`
- `app/(protected)/data-sources/[id]/client.tsx`
- `app/(protected)/settings/page.tsx`
- `app/(public)/sign-in/page.tsx`
- `app/(public)/sign-up/page.tsx`
- `app/(public)/confirm-email/page.tsx`

### Authentication, consent, and confirmation

- `components/sign-in/sign-in-form.tsx`
- `components/sign-up/sign-up-form.tsx`
- `components/confirm-email/confirm-email-content.tsx`
- `components/consents/consents-modal.tsx`

### Homes and rooms

- `components/homes/add-home-dialog.tsx`
- `components/homes/delete-home-dialog.tsx`
- `components/homes/edit-home-dialog.tsx`
- `components/homes/home-sharing-card.tsx`
- `components/homes/homes-table.tsx`
- `components/homes/invite-user-dialog.tsx`
- `components/homes/join-home-dialog.tsx`
- `components/homes/leave-home-dialog.tsx`
- `components/homes/location-picker.tsx`
- `components/homes/readonly-map.tsx`
- `components/rooms/delete-room-dialog.tsx`
- `components/rooms/room-form-dialog.tsx`
- `components/rooms/rooms-card.tsx`
- `components/rooms/rooms-table.tsx`

### Devices and live dashboard

- `components/devices/delete-device-dialog.tsx`
- `components/devices/device-form-dialog.tsx`
- `components/devices/device-sharing-card.tsx`
- `components/devices/devices-table.tsx`
- `components/dashboard/devices/default-device-card.tsx`
- `components/dashboard/devices/device-card-header.tsx`
- `components/dashboard/devices/device-card.tsx`
- `components/dashboard/devices/display-device-card.tsx`
- `components/dashboard/devices/live-status-indicator.tsx`
- `components/dashboard/devices/presence-badge.tsx`
- `components/dashboard/devices/switch-device-card.tsx`
- `components/dashboard/devices/unsupported-device-card.tsx`

### Data sources and operations

- `components/data-sources/add-data-source-dialog.tsx`
- `components/data-sources/add-subscription-dialog.tsx`
- `components/data-sources/client-status-badge.tsx`
- `components/data-sources/data-sources-combobox.tsx`
- `components/data-sources/data-sources-table.tsx`
- `components/data-sources/delete-data-source-dialog.tsx`
- `components/data-sources/edit-data-source-dialog.tsx`
- `components/data-sources/session-logs-dialog.tsx`
- `components/data-sources/sessions-table.tsx`
- `components/data-sources/start-client-dialog.tsx`
- `components/data-sources/subscriptions-card.tsx`
- `components/data-sources/subscriptions-table.tsx`
- `components/operations/create-operation-dialog.tsx`
- `components/operations/delete-operation-dialog.tsx`
- `components/operations/operation-details-dialog.tsx`
- `components/operations/operation-form.tsx`
- `components/operations/operations-section.tsx`

### Dashboards and widgets

- `components/dashboards/dashboard-list.tsx`
- `components/dashboards/grid-dashboard.tsx`
- `components/dashboards/grid-editor.tsx`
- `components/widgets/runtime/widget-runtime.tsx`
- `components/widgets/widgets-section.tsx`

### Domain UI utility

- `components/ui/icon-picker.tsx`

## Removal candidates

No complete component file is currently safe to remove without changing behavior. The migration removes these embedded legacy patterns from their owners instead:

- the inline spinner in `app/(public)/confirm-email/page.tsx`;
- raw-color status styling in live, presence, client, session, and widget status displays;
- direct `@workspace/ui/components/*` import paths;
- local dialog width/height recipes now represented by `DialogContent.size`;
- repeated hand-built card header action rows now represented by `CardAction`;
- repeated page title/action rows now represented by `PageHeader`.

## Completion rule

New TSX files must be added to this inventory in the same change. A file may move categories only when its responsibility changes, not merely because its visual styling changes.

