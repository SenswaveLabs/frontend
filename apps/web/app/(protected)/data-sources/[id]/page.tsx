import { Metadata } from 'next';
import { DataSourceDetailsClient } from './client';

export const metadata: Metadata = {
  title: 'Data Source Details',
};

export default function DataSourceDetailsPage() {
  return <DataSourceDetailsClient />;
}
