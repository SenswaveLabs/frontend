'use client';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@workspace/ui/breadcrumb';
import { Skeleton } from '@workspace/ui/skeleton';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React from 'react';
import { useDashboards } from '@/hooks/api/use-dashboards';
import { useDataSource } from '@/hooks/api/use-data-sources';
import { useDevice } from '@/hooks/api/use-devices';
import { useHome } from '@/hooks/api/use-homes';

const pathMap = {
  devices: 'Devices',
  homes: 'Homes',
  'data-sources': 'Data Sources',
  settings: 'Settings',
  dashboards: 'Dashboards',
} as const;

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function DataSourceTitle({ id }: { id: string }) {
  const { dataSource, isLoading, error } = useDataSource(id);

  if (isLoading) {
    return <Skeleton className="h-4 w-24 inline-block align-middle" />;
  }

  if (error || !dataSource?.name) {
    return <>Data Source</>;
  }

  return <>{dataSource.name}</>;
}

function HomeTitle({ id }: { id: string }) {
  const { home, isLoading, error } = useHome(id);

  if (isLoading) {
    return <Skeleton className="h-4 w-24 inline-block align-middle" />;
  }

  if (error || !home?.name) {
    return <>Home</>;
  }

  return <>{home.name}</>;
}

function DeviceTitle({ id }: { id: string }) {
  const { device, isLoading, error } = useDevice(id);

  if (isLoading) {
    return <Skeleton className="h-4 w-24 inline-block align-middle" />;
  }

  if (error || !device?.name) {
    return <>Device</>;
  }

  return <>{device.name}</>;
}

function DashboardTitle({ id, deviceId }: { id: string; deviceId: string }) {
  const { dashboards, isLoading } = useDashboards(deviceId);
  if (isLoading) return <Skeleton className="h-4 w-24 inline-block align-middle" />;
  return <>{dashboards.find((dashboard) => dashboard.id === id)?.name ?? 'Dashboard'}</>;
}

function BreadcrumbSegmentTitle({
  segment,
  parentSegment,
  deviceId,
}: {
  segment: string;
  parentSegment?: string;
  deviceId?: string;
}) {
  const isUuid = uuidRegex.test(segment);

  if (isUuid && parentSegment) {
    switch (parentSegment) {
      case 'data-sources':
        return <DataSourceTitle id={segment} />;
      case 'devices':
        return <DeviceTitle id={segment} />;
      case 'homes':
        return <HomeTitle id={segment} />;
      case 'dashboards':
        return deviceId ? (
          <DashboardTitle
            id={segment}
            deviceId={deviceId}
          />
        ) : (
          <>Dashboard</>
        );
      default:
        return <>{segment}</>;
    }
  }

  const title = pathMap[segment as keyof typeof pathMap] || segment;
  return <>{title}</>;
}

export function ActiveBreadcrumbs() {
  const pathname = usePathname();

  const segments = pathname.split('/').filter(Boolean);
  const isDeviceDashboard = segments[0] === 'devices' && segments[2] === 'dashboards';
  const crumbs = segments
    .map((segment, index) => ({
      href:
        isDeviceDashboard && index === 1
          ? `/devices/${segment}/dashboards`
          : `/${segments.slice(0, index + 1).join('/')}`,
      title: (
        <BreadcrumbSegmentTitle
          segment={segment}
          parentSegment={segments[index - 1]}
          deviceId={isDeviceDashboard ? segments[1] : undefined}
        />
      ),
    }))
    .filter((_, index) => !isDeviceDashboard || (index !== 0 && index !== 2));

  if (segments.length === 0) {
    return (
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbPage className="text-xs">Dashboard</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    );
  }

  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem className={isDeviceDashboard ? 'hidden sm:inline-flex' : undefined}>
          <BreadcrumbLink
            className="text-xs"
            render={<Link href="/" />}
          >
            Dashboard
          </BreadcrumbLink>
        </BreadcrumbItem>
        {crumbs.map(({ href, title }, index) => {
          const isLast = index === crumbs.length - 1;
          return (
            <React.Fragment key={href}>
              <BreadcrumbSeparator className={isDeviceDashboard && index === 0 ? 'hidden sm:block' : undefined} />
              <BreadcrumbItem className="min-w-0">
                {isLast ? (
                  <BreadcrumbPage className="text-xs break-words">{title}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink
                    className="text-xs"
                    render={<Link href={href} />}
                  >
                    {title}
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </React.Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
