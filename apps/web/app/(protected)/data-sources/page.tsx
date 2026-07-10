import { Metadata } from 'next';
import { DataSourcesClient } from './client';

export const metadata: Metadata = {
  title: 'Data Sources',
};

export default function DataSourcesPage() {
  return <DataSourcesClient />;
}
