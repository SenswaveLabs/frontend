'use client';

import { Badge } from '@workspace/ui/badge';
import { Button, buttonVariants } from '@workspace/ui/button';
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@workspace/ui/card';
import { Skeleton } from '@workspace/ui/skeleton';
import { Spinner } from '@workspace/ui/spinner';
import { StatusBadge } from '@workspace/ui/status-badge';
import { CheckCircle2, ExternalLink, LogOut, MapPin, Pencil, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { ClientStatusBadge } from '@/components/data-sources/client-status-badge';
import { DeleteHomeDialog } from '@/components/homes/delete-home-dialog';
import { EditHomeDialog } from '@/components/homes/edit-home-dialog';
import { HomeSharingCard } from '@/components/homes/home-sharing-card';
import { LeaveHomeDialog } from '@/components/homes/leave-home-dialog';
import { ReadOnlyMap } from '@/components/homes/readonly-map';
import { PageHeader } from '@/components/patterns/page-header';
import { useCurrentHome } from '@/components/providers/current-home-provider';
import { RoomsCard } from '@/components/rooms/rooms-card';
import { useHome, useHomeDataSourceState } from '@/hooks/api/use-homes';
import { handleApiError } from '@/lib/api/handle-api-error';
import { getHomeIconComponent } from '@/lib/icons';

export function HomeDetailsClient() {
  const router = useRouter();
  const params = useParams();
  const id = (params?.id as string) ?? '';
  const { currentHome, currentHomeId, selectCurrentHome, switchingHomeId } = useCurrentHome();

  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isLeaveDialogOpen, setIsLeaveDialogOpen] = useState(false);

  const { home, isLoading, refresh } = useHome(id);
  const { status: dataSourceStatus, isLoading: isDataSourceStateLoading } = useHomeDataSourceState(
    home?.id,
    home?.dataSource?.id,
  );
  const HomeIcon = getHomeIconComponent(home?.icon);

  const isCurrentHomeMatch = id === currentHome?.id;
  const isOwner = home?.isOwner ?? (isCurrentHomeMatch ? currentHome?.isOwner : undefined);
  const shouldShowSharing = isLoading ? (isOwner ?? true) : Boolean(home?.isOwner);

  const handleSetCurrent = async () => {
    try {
      await selectCurrentHome(id);
      toast.success(`Set "${home?.name ?? 'home'}" as current home`);
    } catch (err) {
      handleApiError(err, 'Failed to set home as current');
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={
          <span className="flex min-w-0 items-center gap-3">
            {isLoading ? (
              <Skeleton className="h-8 w-48" />
            ) : (
              <>
                <HomeIcon className="size-8 text-foreground" />
                <span className="truncate">{home?.name ?? 'Home Details'}</span>
              </>
            )}
          </span>
        }
        description="Home configuration, connection state, rooms, and member access."
        status={id === currentHomeId ? <Badge variant="default">Current</Badge> : undefined}
        actions={
          <>
            {id !== currentHomeId && (
              <Button
                size="sm"
                variant="outline"
                disabled={isLoading || !home || switchingHomeId === id}
                onClick={() => void handleSetCurrent()}
              >
                {switchingHomeId === id ? (
                  <Spinner data-icon="inline-start" />
                ) : (
                  <CheckCircle2 data-icon="inline-start" />
                )}
                Set as current
              </Button>
            )}
            {home?.canManage && (
              <Button
                size="sm"
                variant="outline"
                disabled={isLoading || !home}
                onClick={() => setIsEditDialogOpen(true)}
              >
                <Pencil data-icon="inline-start" />
                Edit
              </Button>
            )}
            {home?.isOwner ? (
              <Button
                size="sm"
                variant="destructive"
                disabled={isLoading || !home}
                onClick={() => setIsDeleteDialogOpen(true)}
              >
                <Trash2 data-icon="inline-start" />
                Delete
              </Button>
            ) : (
              <Button
                size="sm"
                variant="outline"
                className="text-destructive border-destructive/30 hover:bg-destructive/10 hover:text-destructive"
                disabled={isLoading || !home}
                onClick={() => setIsLeaveDialogOpen(true)}
              >
                <LogOut data-icon="inline-start" />
                Leave Home
              </Button>
            )}
          </>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="flex flex-col h-full">
          <CardHeader>
            <CardTitle>General Information</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-6 text-sm flex-1">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Name</span>
              {isLoading ? <Skeleton className="h-5 w-32" /> : <span className="font-medium">{home?.name}</span>}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Role</span>
              {isLoading ? (
                <Skeleton className="h-5 w-16 rounded-full" />
              ) : home?.isOwner ? (
                <Badge variant="default">Owner</Badge>
              ) : home?.canManage ? (
                <Badge variant="secondary">Manager</Badge>
              ) : (
                <Badge variant="outline">Member</Badge>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="flex flex-col h-full">
          <CardHeader>
            <CardTitle>Bound Data Source</CardTitle>
            <CardAction>
              {home?.dataSource?.id ? (
                <Link
                  href={`/data-sources/${home.dataSource.id}`}
                  className={buttonVariants({ size: 'xs', variant: 'link' })}
                >
                  <ExternalLink />
                  View
                </Link>
              ) : null}
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-6 text-sm flex-1">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Name</span>
              {isLoading ? (
                <Skeleton className="h-5 w-36" />
              ) : home?.dataSource?.name ? (
                <span className="font-medium flex items-center gap-1.5">{home.dataSource.name}</span>
              ) : (
                <span className="text-muted-foreground text-xs">No Data Source bound</span>
              )}
            </div>

            {isLoading || home?.dataSource?.id ? (
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Status</span>
                {isLoading || isDataSourceStateLoading ? (
                  <Skeleton className="h-5 w-24" />
                ) : dataSourceStatus ? (
                  <ClientStatusBadge status={dataSourceStatus} />
                ) : (
                  <StatusBadge label="Status unavailable" />
                )}
              </div>
            ) : null}
          </CardContent>
        </Card>

        {shouldShowSharing && (
          <div className="md:col-span-2">
            <HomeSharingCard
              homeId={id}
              isOwner={home?.isOwner ?? isOwner}
              isLoading={isLoading}
            />
          </div>
        )}

        <Card className="flex flex-col h-full">
          <CardHeader>
            <CardTitle>Location</CardTitle>
            <CardAction>
              {isLoading ? (
                <Skeleton className="h-6 w-32" />
              ) : home?.location?.latitude != null && home?.location?.longitude != null ? (
                <div className="flex items-center gap-1 rounded bg-muted px-2 py-1 font-mono text-muted-foreground text-xs">
                  <MapPin className="size-3" />
                  {home.location.latitude}, {home.location.longitude}
                </div>
              ) : null}
            </CardAction>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-center">
            {isLoading ? (
              <Skeleton className="h-96 w-full rounded-md" />
            ) : home?.location?.latitude != null && home?.location?.longitude != null ? (
              <ReadOnlyMap
                latitude={home.location.latitude}
                longitude={home.location.longitude}
              />
            ) : (
              <div className="flex h-96 flex-col items-center justify-center gap-2 rounded-md border border-dashed text-muted-foreground bg-muted/10">
                <MapPin className="size-8 text-muted-foreground/60" />
                <p className="text-sm font-medium">No location data available</p>
              </div>
            )}
          </CardContent>
        </Card>

        <RoomsCard
          homeId={id}
          rooms={home?.rooms}
          canManage={home?.canManage}
          isLoading={isLoading}
          onRefresh={refresh}
        />
      </div>

      <EditHomeDialog
        home={home ?? null}
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        onSuccess={refresh}
      />

      <DeleteHomeDialog
        homeId={id}
        homeName={home?.name}
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onSuccess={() => {
          router.push('/homes');
        }}
      />

      <LeaveHomeDialog
        homeId={id}
        homeName={home?.name}
        open={isLeaveDialogOpen}
        onOpenChange={setIsLeaveDialogOpen}
        onSuccess={() => {
          router.push('/homes');
        }}
      />
    </div>
  );
}
