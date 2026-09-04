import { Spinner } from '@workspace/ui/spinner';
import { Metadata } from 'next';
import { Suspense } from 'react';
import { ConfirmEmailContent } from '@/components/confirm-email/confirm-email-content';

export const metadata: Metadata = {
  title: 'Confirm Email',
};

export default function ConfirmEmailPage() {
  return (
    <div className="relative overflow-hidden w-full min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 sm:py-16 lg:py-24">
        <h1 className="sr-only">Confirm your Senswave email</h1>
        <Suspense
          fallback={
            <div className="flex flex-col items-center justify-center p-8">
              <Spinner className="size-8 text-primary" />
              <p className="mt-4 text-sm text-muted-foreground">Loading confirmation details…</p>
            </div>
          }
        >
          <ConfirmEmailContent />
        </Suspense>
      </div>
    </div>
  );
}
