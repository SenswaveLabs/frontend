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
import { useDataSource } from '@/hooks/api/use-data-sources';
import { useDevice } from '@/hooks/api/use-devices';
import { useHome } from '@/hooks/api/use-homes';

const pathMap = {
  devices: 'Devices',
  homes: 'Homes',
  'data-sources': 'Data Sources',
  settings: 'Settings',
} as const;

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function DataSourceTitle({ id }: { id: string }) {
  const { dataSource, isLoading, error } = useDataSource(id);

  if (isLoading) {
    return <Skeleton className="h-4 w-24 inline-block align-middle" />;
  }

  if (error || !dataSource?.name) {
    return <>{id}</>;
  }

  return <>{dataSource.name}</>;
}

function HomeTitle({ id }: { id: string }) {
  const { home, isLoading, error } = useHome(id);

  if (isLoading) {
    return <Skeleton className="h-4 w-24 inline-block align-middle" />;
  }

  if (error || !home?.name) {
    return <>{id}</>;
  }

  return <>{home.name}</>;
}

function DeviceTitle({ id }: { id: string }) {
  const { device, isLoading, error } = useDevice(id);

  if (isLoading) {
    return <Skeleton className="h-4 w-24 inline-block align-middle" />;
  }

  if (error || !device?.name) {
    return <>{id}</>;
  }

  return <>{device.name}</>;
}

function BreadcrumbSegmentTitle({ segment, parentSegment }: { segment: string; parentSegment?: string }) {
  const isUuid = uuidRegex.test(segment);

  if (isUuid && parentSegment) {
    switch (parentSegment) {
      case 'data-sources':
        return <DataSourceTitle id={segment} />;
      case 'devices':
        return <DeviceTitle id={segment} />;
      case 'homes':
        return <HomeTitle id={segment} />;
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
        <BreadcrumbItem>
          <BreadcrumbLink
            className="text-xs"
            render={<Link href="/" />}
          >
            Home
          </BreadcrumbLink>
        </BreadcrumbItem>
        {segments.map((segment, index) => {
          const isLast = index === segments.length - 1;
          const href = `/${segments.slice(0, index + 1).join('/')}`;
          const parentSegment = index > 0 ? segments[index - 1] : undefined;

          return (
            <React.Fragment key={href}>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                {isLast ? (
                  <BreadcrumbPage className="text-xs">
                    <BreadcrumbSegmentTitle
                      segment={segment}
                      parentSegment={parentSegment}
                    />
                  </BreadcrumbPage>
                ) : (
                  <BreadcrumbLink
                    className="text-xs"
                    render={<Link href={href} />}
                  >
                    <BreadcrumbSegmentTitle
                      segment={segment}
                      parentSegment={parentSegment}
                    />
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
