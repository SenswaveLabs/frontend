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
import { Spinner } from '@workspace/ui/spinner';
import { Plus } from 'lucide-react';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { useCreateSubscription } from '@/hooks/api/use-data-sources';
import { handleApiError } from '@/lib/api/handle-api-error';
import { CreateSubscriptionRequest, createSubscriptionRequestSchema } from '@/lib/schemas/data-sources';

interface AddSubscriptionDialogProps {
  brokerId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function AddSubscriptionDialog({ brokerId, open, onOpenChange, onSuccess }: AddSubscriptionDialogProps) {
  const { createSubscription, isCreating } = useCreateSubscription(brokerId);

  const form = useForm<CreateSubscriptionRequest>({
    resolver: zodResolver(createSubscriptionRequestSchema),
    defaultValues: {
      topic: '',
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        topic: '',
      });
    }
  }, [open, form]);

  const handleSubmit = async (values: CreateSubscriptionRequest) => {
    try {
      await createSubscription(values);
      toast.success('Subscription added successfully');
      onOpenChange(false);
      onSuccess?.();
    } catch (err) {
      handleApiError(err, 'Failed to add subscription');
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Subscription</DialogTitle>
          <DialogDescription>
            Specify an MQTT topic filter to subscribe to on this broker (e.g. <code>home/sensors/#</code>).
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          className="flex flex-col gap-4"
        >
          <FieldGroup>
            <Controller
              name="topic"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="subscription-topic">Topic Filter</FieldLabel>
                  <Input
                    {...field}
                    id="subscription-topic"
                    aria-invalid={fieldState.invalid}
                    placeholder="e.g. home/sensors/temperature"
                    disabled={isCreating}
                  />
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
              disabled={isCreating}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isCreating}
            >
              {isCreating ? <Spinner /> : <Plus data-icon="inline-start" />}
              Add Topic
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
