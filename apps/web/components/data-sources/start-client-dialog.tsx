'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@workspace/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@workspace/ui/dialog';
import { Field, FieldError, FieldGroup, FieldLabel } from '@workspace/ui/field';
import { Input } from '@workspace/ui/input';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@workspace/ui/input-group';
import { Spinner } from '@workspace/ui/spinner';
import { Eye, EyeOff, Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StartClientRequest, startClientRequestSchema } from '@/lib/schemas/data-sources';

interface StartClientDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (credentials: StartClientRequest) => Promise<void>;
  isStarting: boolean;
}

export function StartClientDialog({ open, onOpenChange, onSubmit, isStarting }: StartClientDialogProps) {
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<StartClientRequest>({
    resolver: zodResolver(startClientRequestSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        username: '',
        password: '',
      });
      setShowPassword(false);
    }
  }, [open, form]);

  const handleSubmit = async (values: StartClientRequest) => {
    await onSubmit(values);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <DialogContent size="md">
        <DialogHeader>
          <DialogTitle>Start Broker Client</DialogTitle>
          <DialogDescription>Enter client credentials to initiate the broker connection.</DialogDescription>
        </DialogHeader>

        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          className="flex flex-col gap-4"
        >
          <FieldGroup>
            <Controller
              name="username"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="start-client-username">Username</FieldLabel>
                  <Input
                    {...field}
                    id="start-client-username"
                    aria-invalid={fieldState.invalid}
                    placeholder="Enter username"
                    disabled={isStarting}
                    autoComplete="username"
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
                  <FieldLabel htmlFor="start-client-password">Password</FieldLabel>
                  <InputGroup>
                    <InputGroupInput
                      {...field}
                      id="start-client-password"
                      type={showPassword ? 'text' : 'password'}
                      aria-invalid={fieldState.invalid}
                      placeholder="••••••••"
                      disabled={isStarting}
                      autoComplete="current-password"
                    />
                    <InputGroupAddon align="inline-end">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        aria-pressed={showPassword}
                        onClick={() => setShowPassword((isVisible) => !isVisible)}
                        disabled={isStarting}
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

          <DialogFooter className="mt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isStarting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isStarting}
            >
              {isStarting ? <Spinner /> : <Play data-icon="inline-start" />}
              Start
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
