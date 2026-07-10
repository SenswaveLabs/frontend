import type { Metadata } from 'next';
import { DeviceDashboardsClient } from './client';

export const metadata: Metadata = { title: 'Device Dashboards' };

export default function DeviceDashboardsPage() {
  return <DeviceDashboardsClient />;
}
