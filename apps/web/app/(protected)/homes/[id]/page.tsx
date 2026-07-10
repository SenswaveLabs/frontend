import { Metadata } from 'next';
import { HomeDetailsClient } from './client';

export const metadata: Metadata = {
  title: 'Home Details',
};

export default function HomeDetailsPage() {
  return <HomeDetailsClient />;
}
