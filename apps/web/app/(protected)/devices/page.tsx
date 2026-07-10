import { Metadata } from 'next';
import { DevicesClient } from './client';

export const metadata: Metadata = {
  title: 'Devices',
};

export default function DevicesPage() {
  return <DevicesClient />;
}
