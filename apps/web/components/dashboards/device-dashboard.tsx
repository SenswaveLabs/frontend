'use client';

import { Alert, AlertAction, AlertDescription, AlertTitle } from '@workspace/ui/alert';
import { Button } from '@workspace/ui/button';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@workspace/ui/empty';
import { Skeleton } from '@workspace/ui/skeleton';
import { AlertCircle, LayoutDashboard } from 'lucide-react';
import { WidgetRuntime } from '@/components/widgets/runtime/widget-runtime';
import type { DisplayDashboard } from '@/lib/schemas/dashboards';

export function DeviceDashboard({
  dashboard,
  deviceId,
  canAct,
  dataSourceAvailable,
  isLoading,
  error,
  onRetry,
}: {
  dashboard?: DisplayDashboard;
  deviceId: string;
  canAct: boolean;
  dataSourceAvailable: boolean;
  isLoading: boolean;
  error?: Error;
  onRetry: () => void;
}) {
  if (error)
    return (
      <Alert variant="destructive">
        <AlertCircle />
        <AlertTitle>Could not load dashboard</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
        <AlertAction>
          <Button
            variant="outline"
            size="sm"
            onClick={onRetry}
          >
            Retry
          </Button>
        </AlertAction>
      </Alert>
    );
  if (isLoading || !dashboard)
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton
            key={index}
            className="h-40 w-full"
          />
        ))}
      </div>
    );
  if (dashboard.type.toLowerCase() !== 'grid')
    return (
      <Alert variant="destructive">
        <AlertCircle />
        <AlertTitle>Unsupported dashboard type</AlertTitle>
        <AlertDescription>This dashboard type is not supported by the web client.</AlertDescription>
      </Alert>
    );
  const { calculatedWidgets } = dashboard.configuration;
  if (calculatedWidgets.length === 0)
    return (
      <Empty className="py-14 border border-dashed rounded-xl bg-card">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <LayoutDashboard aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle>This dashboard is empty</EmptyTitle>
          <EmptyDescription>Add widgets to this dashboard in the Senswave mobile app.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {calculatedWidgets.map((widget) => (
        <div
          key={widget.id}
          className="min-w-0"
        >
          <WidgetRuntime
            widget={widget}
            deviceId={deviceId}
            canAct={canAct}
            dataSourceAvailable={dataSourceAvailable}
          />
        </div>
      ))}
    </div>
  );
}
