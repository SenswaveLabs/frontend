import { Metadata } from 'next';
import { Suspense } from 'react';
import ConfirmationClient from '@/components/account/confirmation-client';

export const metadata: Metadata = {
  title: 'Account Confirmation',
  robots: {
    index: false,
    follow: false,
  },
};

export default function ConfirmationPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 items-center justify-center min-h-[70vh]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      }
    >
      <ConfirmationClient />
    </Suspense>
  );
}
