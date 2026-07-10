import type { Metadata } from 'next';
import { DashboardDetailsClient } from './client';

export const metadata: Metadata = { title: 'Dashboard' };

export default function DashboardDetailsPage() {
  return <DashboardDetailsClient />;
}
