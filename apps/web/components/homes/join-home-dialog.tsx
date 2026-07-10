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
import { Field, FieldError, FieldGroup } from '@workspace/ui/field';
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from '@workspace/ui/input-otp';
import { Spinner } from '@workspace/ui/spinner';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { useCurrentHome } from '@/components/providers/current-home-provider';
import { useAcceptHomeSharing } from '@/hooks/api/use-home-sharings';
import { handleApiError } from '@/lib/api/handle-api-error';
import { acceptHomeSharingRequestSchema } from '@/lib/schemas/home-sharings';

interface JoinHomeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

type JoinHomeFormInput = z.input<typeof acceptHomeSharingRequestSchema>;

export function JoinHomeDialog({ open, onOpenChange, onSuccess }: JoinHomeDialogProps) {
  const { acceptSharing, isAccepting } = useAcceptHomeSharing();
  const { notifyHomeCreatedOrJoined } = useCurrentHome();

  const form = useForm<JoinHomeFormInput>({
    resolver: zodResolver(acceptHomeSharingRequestSchema),
    defaultValues: {
      password: '',
    },
  });

  async function onSubmit(values: JoinHomeFormInput) {
    try {
      const parsed = acceptHomeSharingRequestSchema.parse(values);
      await acceptSharing(parsed.password);
      void notifyHomeCreatedOrJoined();
      toast.success('Successfully joined home!');
      form.reset();
      onOpenChange(false);
      onSuccess?.();
    } catch (err) {
      handleApiError(err, 'Failed to join home. Please verify the invitation code.');
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!isAccepting) {
          if (!nextOpen) {
            form.reset();
          }
          onOpenChange(nextOpen);
        }
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Join Home</DialogTitle>
          <DialogDescription>
            Enter the 8-character invitation code provided by the home owner. Invitation codes are valid for 15 minutes.
          </DialogDescription>
        </DialogHeader>

        <form
          id="join-home-form"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <FieldGroup>
            <Controller
              name="password"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field
                  className="flex flex-col items-center justify-center gap-2 py-4"
                  data-invalid={fieldState.invalid}
                >
                  <InputOTP
                    id="join-home-code"
                    containerClassName="justify-center"
                    maxLength={8}
                    value={field.value}
                    onChange={(val) => field.onChange(val.toUpperCase())}
                    disabled={isAccepting}
                  >
                    <InputOTPGroup>
                      <InputOTPSlot index={0} />
                      <InputOTPSlot index={1} />
                      <InputOTPSlot index={2} />
                      <InputOTPSlot index={3} />
                    </InputOTPGroup>
                    <InputOTPSeparator />
                    <InputOTPGroup>
                      <InputOTPSlot index={4} />
                      <InputOTPSlot index={5} />
                      <InputOTPSlot index={6} />
                      <InputOTPSlot index={7} />
                    </InputOTPGroup>
                  </InputOTP>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </FieldGroup>
        </form>

        <DialogFooter className="mt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isAccepting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="join-home-form"
            disabled={isAccepting}
          >
            {isAccepting && <Spinner data-icon="inline-start" />}
            Join Home
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
