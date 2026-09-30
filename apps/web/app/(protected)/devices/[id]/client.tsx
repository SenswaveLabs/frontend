'use client';

import { Badge } from '@workspace/ui/badge';
import { Button, buttonVariants } from '@workspace/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@workspace/ui/card';
import { Skeleton } from '@workspace/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@workspace/ui/tabs';
import { AlertCircle, ExternalLink, Pencil, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { DeleteDeviceDialog } from '@/components/devices/delete-device-dialog';
import { DeviceDiagnostics } from '@/components/devices/device-diagnostics';
import { DeviceFormDialog } from '@/components/devices/device-form-dialog';
import { DeviceSharingCard } from '@/components/devices/device-sharing-card';
import { OperationsSection } from '@/components/operations/operations-section';
import { PageHeader } from '@/components/patterns/page-header';
import { getDeviceIconComponent, getHomeIconComponent } from '@/components/ui/icon-picker';
import { WidgetsSection } from '@/components/widgets/widgets-section';
import { useDevice } from '@/hooks/api/use-devices';
import { formatDate } from '@/lib/utils/date';

export function DeviceDetailsClient() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const tab = searchParams.get('tab') === 'diagnostics' ? 'diagnostics' : 'overview';
  const id = (params?.id as string) ?? '';

  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const { device, isLoading, error, refresh } = useDevice(id);
  const DeviceIcon = getDeviceIconComponent(device?.icon);
  const HomeIcon = getHomeIconComponent(device?.home.icon);

  if (!isLoading && (error || !device)) {
    return (
      <div className="flex min-h-100 flex-col items-center justify-center p-6 text-center">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive mb-2">
              <AlertCircle className="size-6" />
            </div>
            <CardTitle>Device Not Found</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 text-sm text-muted-foreground text-center">
            <p>The requested device could not be found or you do not have permission to view it.</p>
            <div className="flex items-center justify-center gap-2 mt-2">
              <Button
                variant="outline"
                onClick={() => router.push('/devices')}
              >
                Back to Devices
              </Button>
              <Button onClick={() => refresh()}>Retry</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={
          <span className="flex min-w-0 items-center gap-3">
            {isLoading ? (
              <Skeleton className="h-8 w-48" />
            ) : (
              <>
                <DeviceIcon className="size-8 text-foreground shrink-0" />
                <span className="truncate">{device?.name}</span>
              </>
            )}
          </span>
        }
        status={
          !isLoading && device ? (
            device.room ? (
              <Badge variant="secondary">{device.room.name}</Badge>
            ) : (
              <Badge variant="outline">Unassigned</Badge>
            )
          ) : undefined
        }
        actions={
          <>
            {device && (
              <Link
                href={`/devices/${device.id}/dashboards`}
                className={buttonVariants({ size: 'sm', variant: 'outline' })}
              >
                Dashboards
              </Link>
            )}
            {tab === 'overview' && device?.canManage && (
              <Button
                size="sm"
                variant="outline"
                disabled={isLoading}
                onClick={() => setIsEditDialogOpen(true)}
              >
                <Pencil data-icon="inline-start" />
                Edit
              </Button>
            )}
            {tab === 'overview' && device?.isOwner && (
              <Button
                size="sm"
                variant="destructive"
                disabled={isLoading}
                onClick={() => setIsDeleteDialogOpen(true)}
              >
                <Trash2 data-icon="inline-start" />
                Delete
              </Button>
            )}
          </>
        }
      />

      <Tabs
        value={tab}
        onValueChange={(value) => {
          const query = new URLSearchParams(searchParams.toString());
          if (value === 'diagnostics') query.set('tab', 'diagnostics');
          else query.delete('tab');
          router.replace(`/devices/${id}${query.size ? `?${query}` : ''}`, { scroll: false });
        }}
      >
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="diagnostics">Diagnostics</TabsTrigger>
        </TabsList>
        <TabsContent
          value="overview"
          className="mt-6 flex flex-col gap-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="flex flex-col h-full">
              <CardHeader>
                <CardTitle>General Information</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-6 text-sm flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Name</span>
                  {isLoading ? <Skeleton className="h-5 w-32" /> : <span className="font-medium">{device?.name}</span>}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Role</span>
                  {isLoading ? (
                    <Skeleton className="h-5 w-16 rounded-full" />
                  ) : device?.isOwner ? (
                    <Badge variant="default">Owner</Badge>
                  ) : device?.canManage ? (
                    <Badge variant="secondary">Manager</Badge>
                  ) : (
                    <Badge variant="outline">Member</Badge>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Created At</span>
                  {isLoading ? <Skeleton className="h-5 w-32" /> : <span>{formatDate(device?.createdAtUtc)}</span>}
                </div>
              </CardContent>
            </Card>

            <Card className="flex flex-col h-full">
              <CardHeader>
                <CardTitle>Location & Assignment</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-6 text-sm flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Home</span>
                  {isLoading ? (
                    <Skeleton className="h-5 w-36" />
                  ) : device ? (
                    <div className="flex min-w-0 items-center">
                      <HomeIcon className="mr-2 size-4 shrink-0 text-foreground" />
                      <span className="truncate font-medium">{device.home.name}</span>
                      <Link
                        href={`/homes/${device.home.id}`}
                        className={buttonVariants({ size: 'xs', variant: 'link' })}
                      >
                        <ExternalLink />
                        View
                      </Link>
                    </div>
                  ) : null}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Room</span>
                  {isLoading ? (
                    <Skeleton className="h-5 w-24" />
                  ) : device?.room ? (
                    <Badge variant="secondary">{device.room.name}</Badge>
                  ) : (
                    <Badge variant="outline">Unassigned</Badge>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Home Role</span>
                  {isLoading ? (
                    <Skeleton className="h-5 w-16 rounded-full" />
                  ) : device?.home.isOwner ? (
                    <Badge variant="default">Owner</Badge>
                  ) : device?.home.canManage ? (
                    <Badge variant="secondary">Manager</Badge>
                  ) : (
                    <Badge variant="outline">Member</Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {device && (
            <OperationsSection
              deviceId={device.id}
              canManage={device.canManage}
            />
          )}

          {device && <WidgetsSection deviceId={device.id} />}

          {device && (
            <DeviceSharingCard
              deviceId={device.id}
              homeId={device.home.id}
              isOwner={device.isOwner}
              canInviteHomeMembers={device.home.isOwner}
            />
          )}
        </TabsContent>
        <TabsContent
          value="diagnostics"
          className="mt-6"
        >
          {device && (
            <DeviceDiagnostics
              key={device.id}
              device={device}
            />
          )}
        </TabsContent>
      </Tabs>

      {device && (
        <DeviceFormDialog
          mode="edit"
          device={device}
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          onSuccess={refresh}
        />
      )}

      {device && (
        <DeleteDeviceDialog
          deviceId={device.id}
          deviceName={device.name}
          open={isDeleteDialogOpen}
          onOpenChange={setIsDeleteDialogOpen}
          onSuccess={() => {
            router.push('/devices');
          }}
        />
      )}
    </div>
  );
}
