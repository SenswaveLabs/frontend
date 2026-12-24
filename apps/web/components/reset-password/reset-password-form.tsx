'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Alert, AlertDescription, AlertTitle } from '@workspace/ui/alert';
import { Button, buttonVariants } from '@workspace/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@workspace/ui/card';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@workspace/ui/field';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@workspace/ui/input-group';
import { Spinner } from '@workspace/ui/spinner';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useSyncExternalStore } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { useResetPassword } from '@/hooks/api/use-auth';
import { ApiError } from '@/lib/api/errors';
import { handleApiError } from '@/lib/api/handle-api-error';
import { newPasswordSchema, parseResetLink } from '@/lib/schemas/auth';
import { useAuthStore } from '@/stores/auth';

const formSchema = z
  .object({
    password: newPasswordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

type FormValues = z.infer<typeof formSchema>;

const passwordFields = [
  { name: 'password', label: 'New password' },
  { name: 'confirmPassword', label: 'Confirm password' },
] as const;

function subscribeToHash(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

function isInvalidLinkError(err: unknown) {
  if (!(err instanceof ApiError) || !err.data || typeof err.data !== 'object' || !('errors' in err.data)) {
    return false;
  }

  const { errors } = err.data;
  return !!errors && typeof errors === 'object' && 'InvalidToken' in errors;
}

export function ResetPasswordForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [rejectedCode, setRejectedCode] = useState<string | null>(null);
  const { resetPassword, isResetting } = useResetPassword();

  // The server never sees the fragment of the URL, so the link is known only after hydration.
  const hash = useSyncExternalStore<string | null>(
    subscribeToHash,
    () => window.location.hash,
    () => null,
  );

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  if (hash === null) {
    return (
      <div className="flex justify-center p-8">
        <Spinner className="size-8 text-primary" />
      </div>
    );
  }

  const link = parseResetLink(hash);

  if (!link || link.code === rejectedCode) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader>
          <CardTitle>Reset Password</CardTitle>
          <CardDescription>This link cannot be used to set a new password.</CardDescription>
        </CardHeader>
        <CardContent>
          <Alert variant="destructive">
            <AlertCircle />
            <AlertTitle>{link ? 'The link expired or was already used' : 'The link is incomplete'}</AlertTitle>
            <AlertDescription>
              {link
                ? 'A reset link works once and expires after 5 minutes.'
                : 'Open the complete link from your email, or request a new one.'}
            </AlertDescription>
          </Alert>
        </CardContent>
        <CardFooter className="flex flex-col gap-3">
          <Link
            href="/forgot-password"
            className={buttonVariants({ variant: 'default', className: 'w-full' })}
          >
            Request a New Link
          </Link>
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

  const { email, code } = link;

  async function onSubmit(values: FormValues) {
    try {
      await resetPassword({ email, resetCode: code, newPassword: values.password });
      await useAuthStore.getState().logout();
      toast.success('Password changed. Please sign in.');
      router.replace('/sign-in');
    } catch (err) {
      if (isInvalidLinkError(err)) {
        setRejectedCode(code);
        return;
      }

      handleApiError(err, 'Could not change the password. Please try again.');
    }
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle>Reset Password</CardTitle>
        <CardDescription>
          Set a new password for <strong className="break-all">{email}</strong>.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form
          id="reset-password-form"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <input
            type="email"
            name="username"
            autoComplete="username"
            value={email}
            readOnly
            hidden
          />
          <FieldGroup>
            {passwordFields.map(({ name, label }) => (
              <Controller
                key={name}
                name={name}
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={`reset-password-form-${name}`}>{label}</FieldLabel>
                    <InputGroup>
                      <InputGroupInput
                        {...field}
                        id={`reset-password-form-${name}`}
                        type={showPassword ? 'text' : 'password'}
                        placeholder="••••••••"
                        aria-invalid={fieldState.invalid}
                        autoComplete="new-password"
                        disabled={isResetting}
                      />
                      <InputGroupAddon align="inline-end">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={showPassword ? 'Hide passwords' : 'Show passwords'}
                          aria-pressed={showPassword}
                          onClick={() => setShowPassword((isVisible) => !isVisible)}
                          disabled={isResetting}
                        >
                          {showPassword ? <EyeOff /> : <Eye />}
                        </Button>
                      </InputGroupAddon>
                    </InputGroup>
                    {name === 'password' && (
                      <FieldDescription>
                        Use at least 10 characters with uppercase, lowercase, a number and a special character.
                      </FieldDescription>
                    )}
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            ))}
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter>
        <Button
          type="submit"
          form="reset-password-form"
          className="w-full"
          disabled={isResetting}
        >
          {isResetting && <Spinner />}
          Change Password
        </Button>
      </CardFooter>
    </Card>
  );
}
