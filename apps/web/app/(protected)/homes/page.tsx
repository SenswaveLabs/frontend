import { Metadata } from 'next';
import { HomesClient } from './client';

export const metadata: Metadata = {
  title: 'Homes',
};

export default function HomesPage() {
  return <HomesClient />;
}
