'use client';

import { Alert, AlertAction, AlertDescription, AlertTitle } from '@workspace/ui/alert';
import { Button, buttonVariants } from '@workspace/ui/button';
import { Skeleton } from '@workspace/ui/skeleton';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { DashboardList } from '@/components/dashboards/dashboard-list';
import { PageHeader } from '@/components/patterns/page-header';
import { useDevice } from '@/hooks/api/use-devices';

export function DeviceDashboardsClient() {
  const params = useParams();
  const deviceId = (params?.id as string) ?? '';
  const { device, isLoading, error, refresh } = useDevice(deviceId);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Dashboards"
        description={
          device
            ? `Values and controls for ${device.name}. Configure dashboards in the Senswave mobile app.`
            : 'Device values and controls.'
        }
        actions={
          <Link
            href="/"
            aria-label="Back to Home dashboard"
            className={buttonVariants({ variant: 'outline', size: 'icon' })}
          >
            <ArrowLeft aria-hidden="true" />
          </Link>
        }
      />
      {error ? (
        <Alert variant="destructive">
          <AlertCircle aria-hidden="true" />
          <AlertTitle>Could not load device</AlertTitle>
          <AlertDescription>
            The device is unavailable or you no longer have access. Try again or return to your Home dashboard.
          </AlertDescription>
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
      ) : isLoading ? (
        <Skeleton className="h-48 w-full" />
      ) : (
        device && <DashboardList deviceId={device.id} />
      )}
    </div>
  );
}
