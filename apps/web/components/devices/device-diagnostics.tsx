'use client';

import { Alert, AlertAction, AlertTitle } from '@workspace/ui/alert';
import { Button, buttonVariants } from '@workspace/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@workspace/ui/card';
import { Skeleton } from '@workspace/ui/skeleton';
import { StatusBadge } from '@workspace/ui/status-badge';
import { AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { useEffect } from 'react';
import { PresenceBadge } from '@/components/dashboard/devices/presence-badge';
import { ClientStatusBadge } from '@/components/data-sources/client-status-badge';
import { useCurrentHome } from '@/components/providers/current-home-provider';
import { useDataSource, useDataSourceClientState } from '@/hooks/api/use-data-sources';
import { useDevicePresence } from '@/hooks/api/use-device-presence';
import { useHome } from '@/hooks/api/use-homes';
import type { DeviceDetails } from '@/lib/schemas/devices';
import { formatDate } from '@/lib/utils/date';

function DataSourceDiagnostics({ id }: { id: string }) {
  const { dataSource, error, isLoading, refresh } = useDataSource(id);
  const {
    clientState,
    error: stateError,
    isLoading: stateLoading,
    refresh: refreshState,
  } = useDataSourceClientState(id);
  const accessDenied = error?.status === 403 || stateError?.status === 403;
  return (
    <Card>
      <CardHeader>
        <CardTitle>MQTT connection</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {isLoading ? (
            <Skeleton className="h-5 w-36" />
          ) : (
            <span className="font-medium break-all">{dataSource?.name ?? 'Data Source'}</span>
          )}
          {stateLoading ? (
            <Skeleton className="h-5 w-24" />
          ) : clientState && !stateError ? (
            <ClientStatusBadge status={clientState.status} />
          ) : (
            <StatusBadge
              tone="neutral"
              label="Unknown"
            />
          )}
        </div>
        {error || stateError ? (
          <Alert variant="destructive">
            <AlertCircle aria-hidden="true" />
            <AlertTitle>{accessDenied ? 'Data Source access restricted' : 'MQTT connection unavailable'}</AlertTitle>
            {!accessDenied && (
              <AlertAction>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    void refresh();
                    void refreshState();
                  }}
                >
                  Retry
                </Button>
              </AlertAction>
            )}
          </Alert>
        ) : null}
        {dataSource && !error && (
          <div className="flex flex-wrap gap-2">
            <Link
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
              href={`/data-sources/${id}`}
              aria-label="Data Source settings"
            >
              Settings
            </Link>
            <Link
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
              href={`/data-sources/${id}#subscriptions`}
            >
              Subscriptions
            </Link>
            <Link
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
              href={`/data-sources/${id}#sessions`}
            >
              Sessions & logs
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function DeviceDiagnostics({ device }: { device: DeviceDetails }) {
  const { home, error: homeError, isLoading: homeLoading, refresh: refreshHome } = useHome(device.home.id);
  const { presence, error, isLoading, refresh } = useDevicePresence(device.id);
  const { currentHomeId, selectCurrentHome } = useCurrentHome();
  useEffect(() => {
    if (currentHomeId === device.home.id) return;
    void selectCurrentHome(device.home.id).catch(() => undefined);
  }, [currentHomeId, device.home.id, selectCurrentHome]);
  const knownPresence = error ? undefined : presence;
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Device availability</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 text-sm">
            {isLoading ? (
              <Skeleton className="h-5 w-24" />
            ) : (
              <div className="flex items-center justify-between gap-3">
                <span>Status</span>
                <PresenceBadge presence={knownPresence} />
              </div>
            )}
            {error && (
              <Alert variant="destructive">
                <AlertCircle aria-hidden="true" />
                <AlertTitle>Presence unavailable</AlertTitle>
                <AlertAction>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => void refresh()}
                  >
                    Retry
                  </Button>
                </AlertAction>
              </Alert>
            )}
            {knownPresence?.lastSeenAtUtc && (
              <div className="flex flex-wrap justify-between gap-2">
                <span className="text-muted-foreground">Last seen</span>
                <time dateTime={knownPresence.lastSeenAtUtc}>{formatDate(knownPresence.lastSeenAtUtc)}</time>
              </div>
            )}
          </CardContent>
        </Card>
        {homeLoading ? (
          <Skeleton className="h-48 w-full" />
        ) : homeError ? (
          <Alert variant="destructive">
            <AlertCircle aria-hidden="true" />
            <AlertTitle>Home connection unavailable</AlertTitle>
            <AlertAction>
              <Button
                size="sm"
                variant="outline"
                onClick={() => void refreshHome()}
              >
                Retry
              </Button>
            </AlertAction>
          </Alert>
        ) : home?.dataSource?.id ? (
          <DataSourceDiagnostics
            key={home.dataSource.id}
            id={home.dataSource.id}
          />
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>No Data Source assigned</CardTitle>
            </CardHeader>
            <CardContent>
              <Link
                href={`/homes/${device.home.id}`}
                className={buttonVariants({ variant: 'outline', size: 'sm' })}
              >
                Home settings
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
      <Link
        className={buttonVariants({ variant: 'outline', size: 'sm', className: 'self-start' })}
        href={`/devices/${device.id}?tab=overview#operations`}
      >
        Operations configuration
      </Link>
    </div>
  );
}
