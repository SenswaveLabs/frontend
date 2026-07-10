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
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { useCreateRoom, useUpdateRoom } from '@/hooks/api/use-rooms';
import { handleApiError } from '@/lib/api/handle-api-error';
import {
  CreateRoomRequest,
  createRoomRequestSchema,
  RoomDto,
  UpdateRoomRequest,
  updateRoomRequestSchema,
} from '@/lib/schemas/rooms';

interface RoomFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  homeId: string;
  room?: RoomDto | null;
  onSuccess?: () => void;
}

type RoomFormInput = z.input<typeof createRoomRequestSchema>;

export function RoomFormDialog({ open, onOpenChange, homeId, room, onSuccess }: RoomFormDialogProps) {
  const isEditing = Boolean(room);
  const schema = isEditing ? updateRoomRequestSchema : createRoomRequestSchema;

  const { createRoom, isCreating } = useCreateRoom(homeId);
  const { updateRoom, isUpdating } = useUpdateRoom(homeId);
  const isSubmitting = isCreating || isUpdating;

  const form = useForm<RoomFormInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: room?.name ?? '',
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        name: room?.name ?? '',
      });
    }
  }, [open, room, form]);

  async function onSubmit(values: RoomFormInput) {
    try {
      if (isEditing && room) {
        await updateRoom(room.id, values as UpdateRoomRequest);
        toast.success('Room updated successfully');
      } else {
        await createRoom(values as CreateRoomRequest);
        toast.success('Room created successfully');
      }
      form.reset();
      onOpenChange(false);
      onSuccess?.();
    } catch (err) {
      handleApiError(err, isEditing ? 'Failed to update room.' : 'Failed to create room.');
    }
  }

  const isSaveDisabled = isSubmitting || (isEditing && !form.formState.isDirty);

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!isSubmitting) {
          if (!nextOpen) {
            form.reset();
          }
          onOpenChange(nextOpen);
        }
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Room' : 'Add Room'}</DialogTitle>
          <DialogDescription>
            {isEditing ? 'Update the details for this room.' : 'Add a new room to organize your devices.'}
          </DialogDescription>
        </DialogHeader>

        <form
          id="room-form"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <FieldGroup>
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="room-name">Name</FieldLabel>
                  <Input
                    {...field}
                    id="room-name"
                    aria-invalid={fieldState.invalid}
                    placeholder="e.g. Living Room"
                    disabled={isSubmitting}
                    autoFocus
                  />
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
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="room-form"
            disabled={isSaveDisabled}
          >
            {isSubmitting && <Spinner data-icon="inline-start" />}
            {isEditing ? 'Save Changes' : 'Create Room'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
