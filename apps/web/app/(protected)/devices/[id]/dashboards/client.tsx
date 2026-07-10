'use client';

import { buttonVariants } from '@workspace/ui/button';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { DashboardList } from '@/components/dashboards/dashboard-list';
import { useDevice } from '@/hooks/api/use-devices';

export function DeviceDashboardsClient() {
  const params = useParams();
  const deviceId = (params?.id as string) ?? '';
  const { device } = useDevice(deviceId);
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <Link
          href={`/devices/${deviceId}`}
          className={buttonVariants({ variant: 'outline', size: 'icon' })}
        >
          <ArrowLeft />
          <span className="sr-only">Back to device</span>
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboards</h1>
          <p className="text-sm text-muted-foreground">{device?.name ?? 'Device dashboards'}</p>
        </div>
      </div>
      {device && <DashboardList deviceId={device.id} />}
    </div>
  );
}
