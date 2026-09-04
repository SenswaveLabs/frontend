'use client';

import { buttonVariants } from '@workspace/ui/button';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { DashboardList } from '@/components/dashboards/dashboard-list';
import { PageHeader } from '@/components/patterns/page-header';
import { useDevice } from '@/hooks/api/use-devices';

export function DeviceDashboardsClient() {
  const params = useParams();
  const deviceId = (params?.id as string) ?? '';
  const { device } = useDevice(deviceId);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Dashboards"
        description={device?.name ?? 'Device dashboards'}
        actions={
          <Link
            href={`/devices/${deviceId}`}
            aria-label="Back to device"
            className={buttonVariants({ variant: 'outline', size: 'icon' })}
          >
            <ArrowLeft />
          </Link>
        }
      />
      {device && <DashboardList deviceId={device.id} />}
    </div>
  );
}
