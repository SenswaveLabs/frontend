'use client';

import { Alert, AlertAction, AlertDescription, AlertTitle } from '@workspace/ui/alert';
import { Button, buttonVariants } from '@workspace/ui/button';
import { Skeleton } from '@workspace/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/table';
import { Tooltip, TooltipContent, TooltipTrigger } from '@workspace/ui/tooltip';
import { AlertCircle, Eye, LayoutDashboard } from 'lucide-react';
import Link from 'next/link';
import { DataTableFrame } from '@/components/patterns/data-table-frame';
import { useDashboards } from '@/hooks/api/use-dashboards';

export function DashboardList({ deviceId }: { deviceId: string }) {
  const { dashboards, error, isLoading, refresh } = useDashboards(deviceId);
  if (error)
    return (
      <Alert variant="destructive">
        <AlertCircle aria-hidden="true" />
        <AlertTitle>Could not load dashboards</AlertTitle>
        <AlertDescription>Try loading this device’s dashboards again.</AlertDescription>
        <AlertAction>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void refresh()}
          >
            Retry
          </Button>
        </AlertAction>
      </Alert>
    );
  return (
    <DataTableFrame label="Device dashboards">
      <Table
        density="comfortable"
        className="w-full table-fixed"
      >
        <TableHeader>
          <TableRow>
            <TableHead className="w-[60%]">Name</TableHead>
            <TableHead className="w-[20%] text-right">Widgets</TableHead>
            <TableHead className="w-[20%] text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            Array.from({ length: 3 }, (_, index) => (
              <TableRow
                key={index}
                className="h-12"
              >
                <TableCell>
                  <Skeleton className="h-4 w-3/4 max-w-36" />
                </TableCell>
                <TableCell>
                  <Skeleton className="ml-auto h-4 w-8" />
                </TableCell>
                <TableCell>
                  <Skeleton className="ml-auto size-8" />
                </TableCell>
              </TableRow>
            ))
          ) : dashboards.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={3}
                className="h-40 text-center whitespace-normal"
              >
                <p className="font-medium">No dashboards available.</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Create a dashboard for this device in the Senswave mobile app.
                </p>
              </TableCell>
            </TableRow>
          ) : (
            dashboards.map((dashboard) => (
              <TableRow
                key={dashboard.id}
                className="h-12"
              >
                <TableCell className="font-medium">
                  <div className="flex min-w-0 items-center gap-2">
                    <LayoutDashboard
                      className="size-4 shrink-0"
                      aria-hidden="true"
                    />
                    <Link
                      href={`/devices/${deviceId}/dashboards/${dashboard.id}`}
                      title={dashboard.name}
                      className="truncate hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring rounded-sm"
                    >
                      {dashboard.name}
                    </Link>
                  </div>
                </TableCell>
                <TableCell className="text-right tabular-nums">{dashboard.calculatedWidgets.length}</TableCell>
                <TableCell className="text-right">
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <Link
                          href={`/devices/${deviceId}/dashboards/${dashboard.id}`}
                          aria-label={`Open ${dashboard.name}`}
                          className={buttonVariants({ variant: 'ghost', size: 'icon' })}
                        >
                          <Eye aria-hidden="true" />
                        </Link>
                      }
                    />
                    <TooltipContent>Open dashboard</TooltipContent>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </DataTableFrame>
  );
}
