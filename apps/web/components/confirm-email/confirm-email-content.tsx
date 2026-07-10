'use client';

import { Alert, AlertDescription, AlertTitle } from '@workspace/ui/alert';
import { Button, buttonVariants } from '@workspace/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@workspace/ui/card';
import { Spinner } from '@workspace/ui/components/spinner';
import { AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { useConfirmEmail } from '@/hooks/api/use-auth';

export function ConfirmEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const userId = searchParams.get('userId');
  const code = searchParams.get('code');

  const isParamsMissing = !userId || !code;

  const { isSuccess, isLoading, error, refresh } = useConfirmEmail(
    isParamsMissing ? null : userId,
    isParamsMissing ? null : code,
  );

  useEffect(() => {
    if (isSuccess) {
      toast.success('Email verified successfully! Please sign in.');
      router.push('/sign-in');
    }
  }, [isSuccess, router]);

  const isError = isParamsMissing || !!error;
  const errorMessage = isParamsMissing
    ? 'Invalid or missing email verification parameters. Please use the complete link provided in your email.'
    : error
      ? error.message || 'An unexpected error occurred while verifying your email.'
      : '';

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle>
          {isLoading && 'Verifying Your Email'}
          {isSuccess && 'Email Verified Successfully'}
          {isError && 'Verification Failed'}
        </CardTitle>
        <CardDescription>
          {isLoading && 'Please wait while we confirm your email and activate your account.'}
          {isSuccess && 'Your email has been verified. You can now access your account and all services.'}
          {isError && 'We encountered an error while trying to verify your email address.'}
        </CardDescription>
      </CardHeader>

      {isError && (
        <CardContent>
          <Alert variant="destructive">
            <AlertCircle />
            <AlertTitle>Error details</AlertTitle>
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        </CardContent>
      )}

      <CardFooter className="flex flex-col gap-3">
        {isError ? (
          <div className="flex flex-col gap-2 w-full">
            <Button
              variant="default"
              onClick={() => refresh()}
              className="w-full"
            >
              Try Again
            </Button>
            <Link
              href="/sign-up"
              className={buttonVariants({ variant: 'outline', className: 'w-full' })}
            >
              Back to Sign Up
            </Link>
          </div>
        ) : isLoading ? (
          <Button
            disabled
            className="w-full"
          >
            <Spinner />
            Go to Sign In
          </Button>
        ) : (
          <Link
            href="/sign-in"
            className={buttonVariants({ variant: 'default', className: 'w-full' })}
          >
            Go to Sign In
          </Link>
        )}
      </CardFooter>
    </Card>
  );
}
