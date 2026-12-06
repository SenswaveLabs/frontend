'use client';

import { Alert, AlertDescription, AlertTitle } from '@workspace/ui/alert';
import { Button } from '@workspace/ui/button';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@workspace/ui/select';
import { AlertCircle, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DataPagination } from '@/components/data-pagination';
import { DeviceFormDialog } from '@/components/devices/device-form-dialog';
import { DevicesTable } from '@/components/devices/devices-table';
import { MissingDataSourceAlert } from '@/components/patterns/missing-data-source-alert';
import { PageHeader } from '@/components/patterns/page-header';
import { useCurrentHome } from '@/components/providers/current-home-provider';
import { useDevices } from '@/hooks/api/use-devices';
import { useHome, useHomes } from '@/hooks/api/use-homes';

export function DevicesClient() {
  const { currentHomeId } = useCurrentHome();
  const { homes } = useHomes({ page: 1, size: 100 });
  const allHomes = homes?.items ?? [];

  // The devices API lists one home per request, so a home is always selected.
  const [pickedHomeId, setPickedHomeId] = useState<string | null>(null);
  const selectedHomeId = pickedHomeId ?? currentHomeId ?? allHomes[0]?.id ?? null;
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

  const { devices, isLoading, error, refresh } = useDevices({
    homeId: selectedHomeId,
    page,
    size: pageSize,
    roomId: selectedRoomId,
  });

  const hasNoDataSource = activeHome ? !activeHome.dataSource?.id : false;
  const canCreate = devices?.canCreate ?? false;
  const isCreateDisabled = !selectedHomeId || !canCreate || hasNoDataSource;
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
                value={selectedHomeId ?? ''}
                onValueChange={(val) => {
                  setPickedHomeId(val || null);
                  setSelectedRoomId(null);
                  setPage(1);
                }}
              >
                <SelectTrigger
                  size="sm"
                  className="w-36"
                >
                  <SelectValue placeholder="Select home">
                    {(val) => allHomes.find((h) => h.id === val)?.name ?? 'Select home'}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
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

            {activeRooms.length > 0 && (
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
        <MissingDataSourceAlert
          homeId={activeHome.id}
          homeName={activeHome.name}
          canManageHome={Boolean(activeHome.canManage || activeHome.isOwner)}
        />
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
