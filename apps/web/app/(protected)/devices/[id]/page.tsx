import { Skeleton } from '@workspace/ui/skeleton';
import { Metadata } from 'next';
import { Suspense } from 'react';
import { DeviceDetailsClient } from './client';

export const metadata: Metadata = {
  title: 'Device Details',
};

export default function DeviceDetailsPage() {
  return (
    <Suspense fallback={<Skeleton className="h-72 w-full" />}>
      <DeviceDetailsClient />
    </Suspense>
  );
}
