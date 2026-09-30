'use client';

import { Alert, AlertDescription, AlertTitle } from '@workspace/ui/alert';
import { Button, buttonVariants } from '@workspace/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@workspace/ui/card';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@workspace/ui/empty';
import { Skeleton } from '@workspace/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/table';
import { AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { useDashboards } from '@/hooks/api/use-dashboards';

export function DashboardList({ deviceId }: { deviceId: string }) {
  const { dashboards, error, isLoading, refresh } = useDashboards(deviceId);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Dashboards</CardTitle>
        <CardDescription>
          Use your device widgets here. Configure dashboards in the Senswave mobile app.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {error ? (
          <Alert variant="destructive">
            <AlertCircle />
            <AlertTitle>Could not load dashboards</AlertTitle>
            <AlertDescription>
              Try loading this device’s dashboards again.
              <Button
                variant="outline"
                size="sm"
                onClick={() => void refresh()}
              >
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        ) : isLoading ? (
          <Skeleton className="h-32 w-full" />
        ) : dashboards.length === 0 ? (
          <Empty className="border border-dashed py-12">
            <EmptyHeader>
              <EmptyTitle>No dashboards yet</EmptyTitle>
              <EmptyDescription>Create a dashboard for this device in the Senswave mobile app.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Widgets</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dashboards.map((dashboard) => (
                <TableRow key={dashboard.id}>
                  <TableCell className="font-medium whitespace-normal break-words">{dashboard.name}</TableCell>
                  <TableCell className="tabular-nums">{dashboard.calculatedWidgets.length}</TableCell>
                  <TableCell className="text-right">
                    <Link
                      href={`/devices/${deviceId}/dashboards/${dashboard.id}`}
                      aria-label={`Open ${dashboard.name}`}
                      className={buttonVariants({ variant: 'outline', size: 'sm' })}
                    >
                      Open
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
