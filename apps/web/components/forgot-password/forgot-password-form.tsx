'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Button, buttonVariants } from '@workspace/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@workspace/ui/card';
import { Field, FieldError, FieldGroup, FieldLabel } from '@workspace/ui/field';
import { Input } from '@workspace/ui/input';
import { Spinner } from '@workspace/ui/spinner';
import Link from 'next/link';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useForgotPassword } from '@/hooks/api/use-auth';
import { handleApiError } from '@/lib/api/handle-api-error';
import { ForgotPasswordRequest, forgotPasswordRequestSchema } from '@/lib/schemas/auth';

export function ForgotPasswordForm() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const { requestReset, isRequesting } = useForgotPassword();

  const form = useForm<ForgotPasswordRequest>({
    resolver: zodResolver(forgotPasswordRequestSchema),
    defaultValues: { email: '' },
  });

  async function onSubmit(values: ForgotPasswordRequest) {
    try {
      await requestReset(values);
      setSentTo(values.email);
    } catch (err) {
      handleApiError(err, 'Could not send the reset email. Please try again.');
    }
  }

  if (sentTo) {
    return (
      <Card
        className="w-full max-w-md mx-auto"
        role="status"
      >
        <CardHeader>
          <CardTitle>Check Your Email</CardTitle>
          <CardDescription>
            If <strong className="break-all">{sentTo}</strong> has a confirmed account, we sent a link to set a new
            password. The link expires in 5 minutes.
          </CardDescription>
        </CardHeader>
        <CardFooter className="flex flex-col gap-3">
          <Link
            href="/sign-in"
            className={buttonVariants({ variant: 'default', className: 'w-full' })}
          >
            Go to Sign In
          </Link>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => setSentTo(null)}
          >
            Send Again
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle>Forgot Password</CardTitle>
        <CardDescription>Enter your email and we will send you a link to set a new password.</CardDescription>
      </CardHeader>

      <CardContent>
        <form
          id="forgot-password-form"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <FieldGroup>
            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="forgot-password-form-email">Email</FieldLabel>
                  <Input
                    {...field}
                    id="forgot-password-form-email"
                    type="email"
                    aria-invalid={fieldState.invalid}
                    placeholder="name@example.com"
                    autoComplete="email"
                    spellCheck={false}
                    disabled={isRequesting}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter className="flex flex-col gap-3">
        <Button
          type="submit"
          form="forgot-password-form"
          className="w-full"
          disabled={isRequesting}
        >
          {isRequesting && <Spinner />}
          Send Reset Link
        </Button>
        <Link
          href="/sign-in"
          className={buttonVariants({ variant: 'outline', className: 'w-full' })}
        >
          Back to Sign In
        </Link>
      </CardFooter>
    </Card>
  );
}
