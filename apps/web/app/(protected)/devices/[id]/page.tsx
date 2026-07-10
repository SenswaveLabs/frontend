import { Metadata } from 'next';
import { DeviceDetailsClient } from './client';

export const metadata: Metadata = {
  title: 'Device Details',
};

export default function DeviceDetailsPage() {
  return <DeviceDetailsClient />;
}
