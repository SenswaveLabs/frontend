'use client';

import { CheckCircle2, XCircle } from 'lucide-react';
import { useSearchParams } from 'next/navigation';

export default function ConfirmationClient() {
  const searchParams = useSearchParams();
  const status = searchParams.get('status');
  const success = status === 'success';

  return (
    <div className="relative flex flex-1 items-center justify-center min-h-[70vh] w-full px-6">
      <div className="absolute top-[20%] left-[20%] w-72 h-72 bg-primary/10 rounded-full blur-3xl -z-10 animate-pulse-slow" />
      <div className="absolute bottom-[20%] right-[20%] w-72 h-72 bg-secondary/10 rounded-full blur-3xl -z-10 animate-pulse-slow" />

      <div className="z-10 flex flex-col items-center justify-center text-center max-w-md w-full p-8 rounded-3xl border border-border bg-card/60 backdrop-blur-md shadow-xl">
        {success ? (
          <>
            <div className="p-4 bg-emerald-500/10 rounded-full text-emerald-500 mb-6 animate-bounce-slow">
              <CheckCircle2 className="w-16 h-16" />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-3">Account Confirmed!</h2>
            <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
              Successfully confirmed your account.
              <br />
              You can now log in to the application.
            </p>
          </>
        ) : (
          <>
            <div className="p-4 bg-destructive/10 rounded-full text-destructive mb-6">
              <XCircle className="w-16 h-16" />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-3">Confirmation Failed</h2>
            <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
              Failed to confirm your account.
              <br />
              Please check your link or try again.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
