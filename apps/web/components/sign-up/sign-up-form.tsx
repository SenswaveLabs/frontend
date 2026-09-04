'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Button, buttonVariants } from '@workspace/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@workspace/ui/card';
import { Field, FieldError, FieldGroup, FieldLabel } from '@workspace/ui/field';
import { Input } from '@workspace/ui/input';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@workspace/ui/input-group';
import { Spinner } from '@workspace/ui/spinner';
import { Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import * as z from 'zod';
import { useRegister } from '@/hooks/api/use-auth';
import { handleApiError } from '@/lib/api/handle-api-error';

export function SignUpForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');
  const { register, isRegistering } = useRegister();

  const formSchema = z
    .object({
      email: z.email('Invalid email address'),
      password: z.string().min(10, 'Password must be at least 10 characters long'),
      confirmPassword: z.string(),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: "Passwords don't match",
      path: ['confirmPassword'],
    });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      await register({
        email: values.email,
        password: values.password,
        source: 'web',
      });
      setRegisteredEmail(values.email);
      setIsRegistered(true);
      toast.success('Registration successful! Please check your email.');
    } catch (err) {
      handleApiError(err, 'Registration failed. Please try again.');
    }
  }

  if (isRegistered) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader>
          <CardTitle>Verify Your Email</CardTitle>
          <CardDescription>
            A verification link has been sent to <strong>{registeredEmail}</strong>. Please check your inbox and click
            the link to activate your account.
          </CardDescription>
        </CardHeader>
        <CardFooter className="flex flex-col gap-3">
          <Link
            href="/sign-in"
            className={buttonVariants({ variant: 'default', className: 'w-full' })}
          >
            Go to Sign In
          </Link>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle>Create Account</CardTitle>
        <CardDescription>Create your account to get started.</CardDescription>
      </CardHeader>

      <CardContent>
        <form
          id="sign-up-form"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <FieldGroup>
            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="sign-up-form-email">Email</FieldLabel>
                  <Input
                    {...field}
                    id="sign-up-form-email"
                    type="email"
                    aria-invalid={fieldState.invalid}
                    placeholder="name@example.com"
                    autoComplete="email"
                    spellCheck={false}
                    disabled={isRegistering}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="password"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="sign-up-form-password">Password</FieldLabel>
                  <InputGroup>
                    <InputGroupInput
                      {...field}
                      id="sign-up-form-password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      aria-invalid={fieldState.invalid}
                      autoComplete="new-password"
                      disabled={isRegistering}
                    />
                    <InputGroupAddon align="inline-end">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={showPassword ? 'Hide passwords' : 'Show passwords'}
                        aria-pressed={showPassword}
                        onClick={() => setShowPassword((isVisible) => !isVisible)}
                        disabled={isRegistering}
                      >
                        {showPassword ? <EyeOff /> : <Eye />}
                      </Button>
                    </InputGroupAddon>
                  </InputGroup>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="confirmPassword"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="sign-up-form-confirmPassword">Confirm password</FieldLabel>
                  <InputGroup>
                    <InputGroupInput
                      {...field}
                      id="sign-up-form-confirmPassword"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      aria-invalid={fieldState.invalid}
                      autoComplete="new-password"
                      disabled={isRegistering}
                    />
                    <InputGroupAddon align="inline-end">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={showPassword ? 'Hide passwords' : 'Show passwords'}
                        aria-pressed={showPassword}
                        onClick={() => setShowPassword((isVisible) => !isVisible)}
                        disabled={isRegistering}
                      >
                        {showPassword ? <EyeOff /> : <Eye />}
                      </Button>
                    </InputGroupAddon>
                  </InputGroup>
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
          form="sign-up-form"
          className="w-full"
          disabled={isRegistering}
        >
          {isRegistering && <Spinner />}
          Sign Up
        </Button>
        <Button
          type="button"
          variant="outline"
          className="w-full"
          disabled={true}
        >
          Continue with Google
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link
            className="font-medium text-foreground underline underline-offset-4 hover:text-foreground/80"
            href="/sign-in"
          >
            Sign in
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
