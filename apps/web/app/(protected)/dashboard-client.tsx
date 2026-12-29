'use client';

import { Alert, AlertDescription, AlertTitle } from '@workspace/ui/alert';
import { Button, buttonVariants } from '@workspace/ui/button';
import { Card } from '@workspace/ui/card';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@workspace/ui/empty';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@workspace/ui/select';
import { Skeleton } from '@workspace/ui/skeleton';
import { Spinner } from '@workspace/ui/spinner';
import { StatusBadge } from '@workspace/ui/status-badge';
import { AlertCircle, Cpu, ExternalLink, FilterX, Home as HomeIcon, Plus } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DeviceCard } from '@/components/dashboard/devices/device-card';
import { LiveStatusIndicator } from '@/components/dashboard/devices/live-status-indicator';
import { DataPagination } from '@/components/data-pagination';
import { MissingDataSourceAlert } from '@/components/patterns/missing-data-source-alert';
import { PageHeader } from '@/components/patterns/page-header';
import { useCurrentHome } from '@/components/providers/current-home-provider';
import { useLiveUpdates } from '@/components/providers/live-updates-provider';
import { useDashboardDevices } from '@/hooks/api/use-dashboard-devices';
import { useDeviceTileAction } from '@/hooks/api/use-device-tile-action';
import { useHomeDataSourceState } from '@/hooks/api/use-homes';
import { ClientStatus } from '@/lib/schemas/data-sources';

const pageSize = 24;

export function DashboardClient() {
  const {
    currentHome,
    currentHomeId,
    isLoading: isHomeLoading,
    error: homeError,
    refreshCurrentHome,
  } = useCurrentHome();
  const { subscribeToLiveUpdates, initializedHomeId } = useLiveUpdates();
  const { executeAction, isDevicePending } = useDeviceTileAction();

  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [page, setPage] = useState<number>(1);

  const prevHomeIdRef = useRef<string | null>(currentHomeId);

  // Reset filters and page when Home context changes
  useEffect(() => {
    if (prevHomeIdRef.current !== currentHomeId) {
      prevHomeIdRef.current = currentHomeId;
      setSelectedRoomId(null);
      setPage(1);
    }
  }, [currentHomeId]);

  const handleRoomChange = useCallback((roomId: string | null) => {
    setSelectedRoomId(roomId);
    setPage(1);
  }, []);

  const isHomeReady = Boolean(currentHomeId && currentHome && !isHomeLoading && !homeError);

  const rooms = currentHome?.rooms ?? [];
  const roomMap = useMemo(() => new Map(rooms.map((r) => [r.id, r.name])), [rooms]);

  // Sanitize selectedRoomId against the current home's rooms
  const isSelectedRoomValid = selectedRoomId === null || rooms.some((r) => r.id === selectedRoomId);
  const activeRoomId = isSelectedRoomValid ? selectedRoomId : null;

  const {
    devices,
    isLoading: isDevicesLoading,
    error,
    refresh,
  } = useDashboardDevices({
    homeId: currentHomeId,
    roomId: activeRoomId,
    page,
    size: pageSize,
    enabled: isHomeReady,
  });

  const items = devices?.items ?? [];
  const totalCount = devices?.totalCount ?? 0;

  // Protect against page overflow when devices list shrinks
  useEffect(() => {
    if (totalCount > 0 && (page - 1) * pageSize >= totalCount) {
      const maxPage = Math.max(1, Math.ceil(totalCount / pageSize));
      setPage(maxPage);
    }
  }, [totalCount, page]);

  // Live updates invalidation listener
  const refreshTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const visibleItemsRef = useRef(items);
  visibleItemsRef.current = items;

  useEffect(() => {
    const unsubscribe = subscribeToLiveUpdates((event) => {
      if (!('deviceId' in event)) return;
      const { deviceId } = event;
      // Guard: only invalidate if the event belongs to currently initialized home
      // and target device is visible on the current page
      if (initializedHomeId !== currentHomeId) return;
      const isVisible = visibleItemsRef.current.some((item) => item.id === deviceId);
      if (!isVisible) return;

      // Coalesce / debounce rapid events
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
      }
      refreshTimeoutRef.current = setTimeout(() => {
        void refresh();
      }, 300);
    });

    return () => {
      unsubscribe();
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
      }
    };
  }, [subscribeToLiveUpdates, initializedHomeId, currentHomeId, refresh]);

  const hasDataSource = Boolean(currentHome?.dataSource?.id);
  const {
    status: dataSourceStatus,
    isLoading: isDataSourceStateLoading,
    isRefreshing: isDataSourceStateRefreshing,
    refresh: refreshDataSourceState,
  } = useHomeDataSourceState(currentHome?.id, currentHome?.dataSource?.id);
  // Only a known state blocks the controls. They stay usable while it is loading or unavailable.
  const isDataSourceDisconnected =
    !hasDataSource || (dataSourceStatus !== null && dataSourceStatus !== ClientStatus.Connected);
  const isDataSourceStateUnavailable = hasDataSource && !isDataSourceStateLoading && dataSourceStatus === null;
  const canManageHome = Boolean(currentHome?.canManage || currentHome?.isOwner);

  const handleToggleAction = useCallback(
    (deviceId: string, targetValue: boolean) => {
      void executeAction(deviceId, targetValue, { onRefresh: refresh });
    },
    [executeAction, refresh],
  );

  const handleDataRefresh = useCallback(async () => {
    try {
      await refresh();
    } catch {
      // SWR exposes the fetch failure through the dashboard alert.
    }
  }, [refresh]);

  // 1. Home Loading State (initialization + full details fetch)
  if (isHomeLoading) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center justify-between">
          <div className="flex items-center gap-3">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-6 w-16 rounded-full" />
          </div>
          <Skeleton className="h-8 w-36" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Card
              key={`skel-card-${i}`}
              className="p-4 h-32 flex flex-col justify-between"
            >
              <div className="flex items-start gap-3">
                <Skeleton className="size-9 rounded-lg shrink-0" />
                <div className="flex flex-col gap-1.5 flex-1">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
                <Skeleton className="h-5 w-14 rounded-full" />
              </div>
              <div className="flex items-center justify-between pt-2">
                <Skeleton className="h-3 w-12" />
                <Skeleton className="h-4 w-8 rounded-full" />
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // 2. Home Error State
  if (homeError) {
    return (
      <div className="flex flex-col gap-4">
        <PageHeader
          title="Dashboard"
          description="Live device state and controls for the current home."
        />

        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertTitle>Could not load home details</AlertTitle>
          <AlertDescription className="flex items-center justify-between gap-3 mt-1">
            <span>{homeError.message || 'An error occurred while loading home details.'}</span>
            <Button
              size="sm"
              variant="outline"
              onClick={() => void refreshCurrentHome()}
            >
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  // 3. No Home Available State
  if (!currentHomeId) {
    return (
      <div className="flex flex-col gap-4">
        <PageHeader
          title="Dashboard"
          description="Live device state and controls for the current home."
        />

        <Empty className="py-16 border border-dashed rounded-xl bg-card">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <HomeIcon />
            </EmptyMedia>
            <EmptyTitle>No Home Available</EmptyTitle>
            <EmptyDescription>
              You don&apos;t have any active home zones yet. Create a home or accept an invitation to start controlling
              devices.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Link
              href="/homes"
              className={buttonVariants()}
            >
              <Plus data-icon="inline-start" />
              Go to Homes
            </Link>
          </EmptyContent>
        </Empty>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={currentHome?.name ?? 'Dashboard'}
        description="Live device state and controls for the current home."
        status={
          <>
            <LiveStatusIndicator onRefreshData={handleDataRefresh} />
            {isDataSourceStateLoading && (
              <StatusBadge
                label="Checking Data Source..."
                indicator
                pulse
              />
            )}
          </>
        }
        actions={
          rooms.length > 0 && (
            <Select
              value={selectedRoomId ?? 'all'}
              onValueChange={(val) => handleRoomChange(val === 'all' ? null : val)}
            >
              <SelectTrigger
                size="sm"
                className="w-40"
              >
                <SelectValue placeholder="All Rooms">
                  {(val) => {
                    if (!val || val === 'all') return 'All Rooms';
                    const found = rooms.find((r) => r.id === val);
                    return found ? found.name : 'All Rooms';
                  }}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="all">All Rooms</SelectItem>
                  {rooms.map((room) => (
                    <SelectItem
                      key={room.id}
                      value={room.id}
                    >
                      {room.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          )
        }
      />

      {currentHome && !hasDataSource && (
        <MissingDataSourceAlert
          homeId={currentHome.id}
          homeName={currentHome.name}
          canManageHome={canManageHome}
        />
      )}

      {currentHome && hasDataSource && isDataSourceDisconnected && (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertTitle>Data Source Disconnected</AlertTitle>
          <AlertDescription className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span>
              {`The Data Source "${currentHome.dataSource?.name}" is currently in state "${dataSourceStatus}". Device actions are temporarily disabled.`}
            </span>
            {canManageHome ? (
              <Link
                href={`/homes/${currentHome.id}`}
                className={buttonVariants({
                  size: 'xs',
                  variant: 'outline',
                  className: 'min-h-11 text-foreground sm:min-h-0',
                })}
              >
                <ExternalLink data-icon="inline-start" />
                Configure Home
              </Link>
            ) : (
              <span className="text-xs opacity-80 shrink-0">Please contact a home administrator.</span>
            )}
          </AlertDescription>
        </Alert>
      )}

      {currentHome && isDataSourceStateUnavailable && (
        <Alert>
          <AlertCircle />
          <AlertTitle>Data Source Status Unavailable</AlertTitle>
          <AlertDescription className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span>
              {`The connection status of the Data Source "${currentHome.dataSource?.name}" is unavailable. You can still use device actions, but devices may not respond.`}
            </span>
            <Button
              size="xs"
              variant="outline"
              className="min-h-11 text-foreground sm:min-h-0"
              disabled={isDataSourceStateRefreshing}
              onClick={() => void refreshDataSourceState()}
            >
              {isDataSourceStateRefreshing && <Spinner data-icon="inline-start" />}
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* API Query Error */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertTitle>Could not load devices</AlertTitle>
          <AlertDescription className="flex items-center justify-between gap-3 mt-1">
            <span>{error.message || 'An error occurred while fetching device statuses.'}</span>
            <Button
              size="sm"
              variant="outline"
              onClick={() => void refresh()}
            >
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Loading state for devices query */}
      {!error && isDevicesLoading && items.length === 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Card
              key={`skel-load-card-${i}`}
              className="p-4 h-32 flex flex-col justify-between"
            >
              <div className="flex items-start gap-3">
                <Skeleton className="size-9 rounded-lg shrink-0" />
                <div className="flex flex-col gap-1.5 flex-1">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
                <Skeleton className="h-5 w-14 rounded-full" />
              </div>
              <div className="flex items-center justify-between pt-2">
                <Skeleton className="h-3 w-12" />
                <Skeleton className="h-4 w-8 rounded-full" />
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Empty States */}
      {!error &&
        !isDevicesLoading &&
        items.length === 0 &&
        (selectedRoomId ? (
          <Empty className="py-14 border border-dashed rounded-xl bg-card">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <FilterX />
              </EmptyMedia>
              <EmptyTitle>No devices in this room</EmptyTitle>
              <EmptyDescription>
                There are no devices assigned to the selected room. Try clearing the room filter.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedRoomId(null)}
              >
                Clear Room Filter
              </Button>
            </EmptyContent>
          </Empty>
        ) : (
          <Empty className="py-14 border border-dashed rounded-xl bg-card">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Cpu />
              </EmptyMedia>
              <EmptyTitle>No devices found</EmptyTitle>
              <EmptyDescription>
                This home does not have any devices yet. Add your first device to start monitoring and controlling it.
              </EmptyDescription>
            </EmptyHeader>
            {canManageHome && (
              <EmptyContent>
                <Link
                  href="/devices"
                  className={buttonVariants({ size: 'sm' })}
                >
                  <Plus data-icon="inline-start" />
                  Manage Devices
                </Link>
              </EmptyContent>
            )}
          </Empty>
        ))}

      {/* Device Cards Grid */}
      {!error && items.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {items.map((device) => {
            const roomName = device.roomId ? roomMap.get(device.roomId) : null;
            const isPending = isDevicePending(device.id);

            return (
              <DeviceCard
                key={device.id}
                device={device}
                roomName={roomName}
                isDataSourceDisconnected={isDataSourceDisconnected}
                isActionPending={isPending}
                onToggle={handleToggleAction}
              />
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {!error && (totalCount > pageSize || items.length > 0) && (
        <DataPagination
          page={page}
          pageSize={pageSize}
          itemCount={items.length}
          totalCount={totalCount}
          isLoading={isDevicesLoading}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
