'use client';

import { Alert, AlertDescription, AlertTitle } from '@workspace/ui/alert';
import { buttonVariants } from '@workspace/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@workspace/ui/tabs';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect } from 'react';
import { LiveStatusIndicator } from '@/components/dashboard/devices/live-status-indicator';
import { GridDashboard } from '@/components/dashboards/grid-dashboard';
import { GridEditor } from '@/components/dashboards/grid-editor';
import { useCurrentHome } from '@/components/providers/current-home-provider';
import { useLiveUpdates } from '@/components/providers/live-updates-provider';
import { useDashboards, useDisplayedDashboard } from '@/hooks/api/use-dashboards';
import { useDevice } from '@/hooks/api/use-devices';
import { useWidgets } from '@/hooks/api/use-widgets';

export function DashboardDetailsClient() {
  const params = useParams();
  const deviceId = (params?.id as string) ?? '';
  const dashboardId = (params?.dashboardId as string) ?? '';
  const { device, error: deviceError } = useDevice(deviceId);
  const { dashboard, isLoading, error, refresh } = useDisplayedDashboard(dashboardId, deviceId);
  const { groups } = useWidgets(deviceId);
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
      <div className="flex items-center gap-3">
        <Link
          href={`/devices/${deviceId}/dashboards`}
          className={buttonVariants({ variant: 'outline', size: 'icon' })}
        >
          <ArrowLeft />
          <span className="sr-only">Back to dashboards</span>
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          <p className="text-sm text-muted-foreground">{device?.name}</p>
        </div>
        <LiveStatusIndicator className="ml-auto" />
      </div>
      <Tabs defaultValue="view">
        <TabsList>
          <TabsTrigger value="view">Dashboard</TabsTrigger>
          {device?.canManage && <TabsTrigger value="manage">Manage grid</TabsTrigger>}
        </TabsList>
        <TabsContent
          value="view"
          className="mt-4"
        >
          <GridDashboard
            dashboard={dashboard}
            deviceId={deviceId}
            canAct={canAct}
            dataSourceAvailable={dataSourceAvailable}
            isLoading={isLoading}
            error={error}
          />
        </TabsContent>
        {device?.canManage && dashboard && (
          <TabsContent
            value="manage"
            className="mt-4"
          >
            <GridEditor
              dashboardId={dashboardId}
              deviceId={deviceId}
              dashboard={dashboard}
              groups={groups}
              onChanged={() => void refresh()}
            />
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}
