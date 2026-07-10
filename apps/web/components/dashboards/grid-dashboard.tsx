'use client';

import { Alert, AlertDescription, AlertTitle } from '@workspace/ui/alert';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@workspace/ui/empty';
import { Skeleton } from '@workspace/ui/skeleton';
import { AlertCircle } from 'lucide-react';
import { WidgetRuntime } from '@/components/widgets/runtime/widget-runtime';
import type { DisplayDashboard } from '@/lib/schemas/dashboards';

export function GridDashboard({
  dashboard,
  deviceId,
  canAct,
  dataSourceAvailable,
  isLoading,
  error,
}: {
  dashboard?: DisplayDashboard;
  deviceId: string;
  canAct: boolean;
  dataSourceAvailable: boolean;
  isLoading: boolean;
  error?: Error;
}) {
  if (error)
    return (
      <Alert variant="destructive">
        <AlertCircle />
        <AlertTitle>Could not load dashboard</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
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
  const { columns, positionedWidgets, calculatedWidgets } = dashboard.configuration;
  const widgets = new Map(calculatedWidgets.map((widget) => [widget.id, widget]));
  if (positionedWidgets.length === 0)
    return (
      <Empty className="border border-dashed py-12">
        <EmptyHeader>
          <EmptyTitle>This dashboard is empty</EmptyTitle>
          <EmptyDescription>Add widgets in the Manage grid tab to start using this dashboard.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );

  const renderWidget = (position: (typeof positionedWidgets)[number]) => {
    const widget = widgets.get(position.widgetId);
    return widget ? (
      <WidgetRuntime
        widget={widget}
        deviceId={deviceId}
        canAct={canAct}
        dataSourceAvailable={dataSourceAvailable}
      />
    ) : (
      <Alert variant="destructive">
        <AlertCircle />
        <AlertTitle>Invalid widget</AlertTitle>
        <AlertDescription>The configured widget is unavailable.</AlertDescription>
      </Alert>
    );
  };

  return (
    <>
      <div className="flex flex-col gap-4 md:hidden">
        {[...positionedWidgets]
          .sort(
            (left, right) =>
              left.row - right.row || left.column - right.column || left.widgetId.localeCompare(right.widgetId),
          )
          .map((position) => (
            <div key={position.widgetId}>{renderWidget(position)}</div>
          ))}
      </div>
      <div
        className="hidden gap-4 md:grid"
        style={{ gridTemplateColumns: `repeat(${Math.max(1, columns)}, minmax(0, 1fr))` }}
      >
        {positionedWidgets.map((position) => (
          <div
            key={position.widgetId}
            className="min-w-0"
            style={{
              gridColumn: `${position.column + 1} / span ${position.columnSpan}`,
              gridRow: `${position.row + 1} / span ${position.rowSpan}`,
            }}
          >
            {renderWidget(position)}
          </div>
        ))}
      </div>
    </>
  );
}
