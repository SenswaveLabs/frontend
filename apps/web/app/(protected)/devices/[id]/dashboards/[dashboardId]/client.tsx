'use client';

import { Alert, AlertDescription, AlertTitle } from '@workspace/ui/alert';
import { buttonVariants } from '@workspace/ui/button';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect } from 'react';
import { LiveStatusIndicator } from '@/components/dashboard/devices/live-status-indicator';
import { DeviceDashboard } from '@/components/dashboards/device-dashboard';
import { PageHeader } from '@/components/patterns/page-header';
import { useCurrentHome } from '@/components/providers/current-home-provider';
import { useLiveUpdates } from '@/components/providers/live-updates-provider';
import { useDashboards, useDisplayedDashboard } from '@/hooks/api/use-dashboards';
import { useDevice } from '@/hooks/api/use-devices';

export function DashboardDetailsClient() {
  const params = useParams();
  const deviceId = (params?.id as string) ?? '';
  const dashboardId = (params?.dashboardId as string) ?? '';
  const { device, error: deviceError } = useDevice(deviceId);
  const { dashboard, isLoading, error, refresh } = useDisplayedDashboard(dashboardId, deviceId);
  const { currentHome, currentHomeId, selectCurrentHome, switchingHomeId } = useCurrentHome();
  const { initializedHomeId, status } = useLiveUpdates();

  useEffect(() => {
    const targetHomeId = device?.home.id;
    if (!targetHomeId || targetHomeId === currentHomeId || switchingHomeId === targetHomeId) return;
    void selectCurrentHome(targetHomeId).catch(() => undefined);
  }, [currentHomeId, device?.home.id, selectCurrentHome, switchingHomeId]);

  const isCorrectHomeInitialized = Boolean(
    device?.home.id &&
      currentHomeId === device.home.id &&
      currentHome?.id === device.home.id &&
      initializedHomeId === device.home.id &&
      status === 'connected',
  );
  const canAct = Boolean(device?.canAct && isCorrectHomeInitialized);
  const currentDataSource = currentHome?.dataSource;
  const dataSourceAvailable = Boolean(
    isCorrectHomeInitialized && currentDataSource?.id && currentDataSource.state === 'Connected',
  );
  const { dashboards } = useDashboards(deviceId);
  const title = dashboards.find((item) => item.id === dashboardId)?.name ?? 'Dashboard';
  if (deviceError)
    return (
      <Alert variant="destructive">
        <AlertCircle />
        <AlertTitle>Could not load device</AlertTitle>
        <AlertDescription>{deviceError.message}</AlertDescription>
      </Alert>
    );
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={title}
        description={device?.name}
        status={<LiveStatusIndicator />}
        actions={
          <Link
            href={`/devices/${deviceId}/dashboards`}
            aria-label="Back to dashboards"
            className={buttonVariants({ variant: 'outline', size: 'icon' })}
          >
            <ArrowLeft />
          </Link>
        }
      />
      <DeviceDashboard
        dashboard={dashboard}
        deviceId={deviceId}
        canAct={canAct}
        dataSourceAvailable={dataSourceAvailable}
        isLoading={isLoading}
        error={error}
        onRetry={() => void refresh()}
      />
    </div>
  );
}
