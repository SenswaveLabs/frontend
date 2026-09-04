'use client';

import { Alert, AlertDescription, AlertTitle } from '@workspace/ui/alert';
import { Button, buttonVariants } from '@workspace/ui/button';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@workspace/ui/select';
import { AlertCircle, ExternalLink, Plus } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { DataPagination } from '@/components/data-pagination';
import { DeviceFormDialog } from '@/components/devices/device-form-dialog';
import { DevicesTable } from '@/components/devices/devices-table';
import { PageHeader } from '@/components/patterns/page-header';
import { useCurrentHome } from '@/components/providers/current-home-provider';
import { useDevices } from '@/hooks/api/use-devices';
import { useHome, useHomes } from '@/hooks/api/use-homes';

export function DevicesClient() {
  const { currentHomeId } = useCurrentHome();
  const { homes } = useHomes({ page: 1, size: 100 });
  const allHomes = homes?.items ?? [];

  const [selectedHomeId, setSelectedHomeId] = useState<string | null>(currentHomeId ?? null);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const pageSize = 10;

  const { home: activeHomeDetails } = useHome(selectedHomeId ?? '');

  const activeHome = useMemo(() => {
    if (!selectedHomeId) return null;
    return activeHomeDetails ?? allHomes.find((h) => h.id === selectedHomeId) ?? null;
  }, [selectedHomeId, activeHomeDetails, allHomes]);

  const activeRooms = activeHomeDetails?.rooms ?? activeHome?.rooms ?? [];
  const isAllHomes = selectedHomeId === null;

  const { devices, isLoading, error, refresh } = useDevices({
    homeId: isAllHomes ? null : selectedHomeId,
    page,
    size: pageSize,
    roomId: isAllHomes ? null : selectedRoomId,
  });

  const hasNoDataSource = activeHome ? !activeHome.dataSource?.id : false;
  const manageableHomes = allHomes.filter((home) => home.canManage);
  const canCreate = devices?.canCreate ?? false;
  const hasCreatableHome = manageableHomes.some((home) => home.dataSource?.id);
  const isCreateDisabled = !canCreate || hasNoDataSource || (isAllHomes && !hasCreatableHome);
  const items = devices?.items ?? [];

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Devices"
        description="Find, organize, and control devices across your accessible homes."
        actions={
          <>
            {allHomes.length > 0 && (
              <Select
                value={selectedHomeId ?? 'all'}
                onValueChange={(val) => {
                  setSelectedHomeId(val === 'all' ? null : val);
                  setSelectedRoomId(null);
                  setPage(1);
                }}
              >
                <SelectTrigger
                  size="sm"
                  className="w-36"
                >
                  <SelectValue placeholder="All Homes">
                    {(val) => {
                      if (!val || val === 'all') return 'All Homes';
                      const found = allHomes.find((h) => h.id === val);
                      return found ? found.name : 'All Homes';
                    }}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="all">All Homes</SelectItem>
                    {allHomes.map((h) => (
                      <SelectItem
                        key={h.id}
                        value={h.id}
                      >
                        {h.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            )}

            {!isAllHomes && activeRooms.length > 0 && (
              <Select
                value={selectedRoomId ?? 'all'}
                onValueChange={(val) => {
                  setSelectedRoomId(val === 'all' ? null : val);
                  setPage(1);
                }}
              >
                <SelectTrigger
                  size="sm"
                  className="w-36"
                >
                  <SelectValue placeholder="All Rooms">
                    {(val) => {
                      if (!val || val === 'all') return 'All Rooms';
                      const found = activeRooms.find((r) => r.id === val);
                      return found ? found.name : 'All Rooms';
                    }}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="all">All Rooms</SelectItem>
                    {activeRooms.map((room) => (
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
            )}

            <Button
              size="sm"
              disabled={isCreateDisabled}
              onClick={() => setIsAddDialogOpen(true)}
            >
              <Plus data-icon="inline-start" />
              Add Device
            </Button>
          </>
        }
      />

      {hasNoDataSource && activeHome && (
        <Alert className="border-warning-border bg-warning-surface text-warning-foreground">
          <AlertCircle className="size-4" />
          <AlertTitle>No Data Source Configured</AlertTitle>
          <AlertDescription className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mt-1">
            <span>
              The home zone &ldquo;{activeHome.name}&rdquo; does not have a connected Data Source. You must configure a
              Data Source before adding or controlling devices.
            </span>
            <Link
              href={`/homes/${activeHome.id}`}
              className={buttonVariants({ size: 'xs', variant: 'outline', className: 'shrink-0 bg-background/80' })}
            >
              <ExternalLink data-icon="inline-start" />
              Configure Home
            </Link>
          </AlertDescription>
        </Alert>
      )}

      {error && (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertTitle>Could not load devices</AlertTitle>
          <AlertDescription className="flex items-center justify-between gap-3">
            <span>{error.message}</span>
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

      {!error && (
        <DevicesTable
          items={items}
          isLoading={isLoading}
          showHomeColumn={isAllHomes}
          onRefresh={refresh}
        />
      )}

      {!error && (
        <DataPagination
          page={page}
          pageSize={pageSize}
          itemCount={items.length}
          totalCount={devices?.totalCount}
          isLoading={isLoading}
          onPageChange={setPage}
        />
      )}

      <DeviceFormDialog
        mode="add"
        homeId={selectedHomeId}
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onSuccess={refresh}
      />
    </div>
  );
}
