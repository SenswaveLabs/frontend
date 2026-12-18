'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Alert, AlertDescription, AlertTitle } from '@workspace/ui/alert';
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
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@workspace/ui/select';
import { Spinner } from '@workspace/ui/spinner';
import { AlertCircle } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { IconPicker } from '@/components/ui/icon-picker';
import { useCreateDevice, useUpdateDevice } from '@/hooks/api/use-devices';
import { useHome, useHomes } from '@/hooks/api/use-homes';
import { useIconCatalog } from '@/hooks/api/use-icon-catalog';
import { handleApiError } from '@/lib/api/handle-api-error';
import { deviceNameSchema } from '@/lib/schemas/devices';
import { createIconSelectionSchema } from '@/lib/schemas/icons';
import type { RoomDto } from '@/lib/schemas/rooms';

interface DeviceFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: 'add' | 'edit';
  homeId?: string | null;
  device?: {
    id: string;
    name: string;
    icon?: string | null;
    home: { id: string };
    room?: { id: string } | null;
  } | null;
  onSuccess?: () => void;
}

const formSchema = z.object({
  homeId: z.string().min(1, 'Home is required.'),
  name: deviceNameSchema,
  icon: z.string().min(1, 'Icon is required.'),
  roomId: z.string().nullable().optional(),
});

type DeviceFormInput = z.infer<typeof formSchema>;

export function DeviceFormDialog({ open, onOpenChange, mode, homeId, device, onSuccess }: DeviceFormDialogProps) {
  const catalog = useIconCatalog('devices', open);
  const iconSchema = createIconSelectionSchema(catalog.icons, mode === 'edit' ? (device?.icon ?? '') : undefined);
  const initialIcon = mode === 'edit' ? (device?.icon ?? '') : 'bulb-outline';
  const { homes } = useHomes({ page: 1, size: 100, enabled: open });
  const allHomes = homes?.items ?? [];
  const manageableHomes = useMemo(() => allHomes.filter((home) => home.canManage), [allHomes]);

  const requestedHome = manageableHomes.find((home) => home.id === homeId);
  const deviceHomeId = device?.home.id;
  const deviceRoomId = device?.room?.id ?? null;
  const defaultHomeId = deviceHomeId ?? requestedHome?.id ?? manageableHomes[0]?.id ?? '';

  const { createDevice, isCreating } = useCreateDevice();
  const { updateDevice, isUpdating } = useUpdateDevice(device?.id ?? '');

  const isSubmitting = isCreating || isUpdating;

  const form = useForm<DeviceFormInput>({
    resolver: zodResolver(formSchema.extend({ icon: iconSchema })),
    defaultValues: {
      homeId: defaultHomeId,
      name: device?.name ?? '',
      icon: initialIcon,
      roomId: deviceRoomId,
    },
  });

  const selectedHomeId = useWatch({
    control: form.control,
    name: 'homeId',
  });

  const activeHomeId = selectedHomeId || deviceHomeId || homeId || defaultHomeId;
  const { home: activeHomeDetails } = useHome(open ? activeHomeId : '');

  const availableRooms: RoomDto[] = open ? (activeHomeDetails?.rooms ?? []) : [];

  useEffect(() => {
    if (open) {
      const initialHomeId = deviceHomeId ?? requestedHome?.id ?? manageableHomes[0]?.id ?? '';
      form.reset({
        homeId: initialHomeId,
        name: device?.name ?? '',
        icon: initialIcon,
        roomId: deviceRoomId,
      });
    }
  }, [open, device, deviceHomeId, deviceRoomId, initialIcon, requestedHome?.id, manageableHomes, form]);

  const selectedHome = allHomes.find((home) => home.id === activeHomeId);
  const hasNoDataSource = mode === 'add' && Boolean(activeHomeId) && !selectedHome?.dataSource?.id;

  async function onSubmit(values: DeviceFormInput) {
    try {
      const cleanRoomId = values.roomId === 'none' || !values.roomId ? null : values.roomId;

      if (mode === 'add') {
        await createDevice({
          homeId: values.homeId,
          name: values.name,
          icon: values.icon,
          roomId: cleanRoomId,
        });
        toast.success(`Device "${values.name}" created successfully!`);
      } else {
        if (!device?.id) return;
        await updateDevice({
          name: values.name,
          icon: values.icon && values.icon !== device.icon ? values.icon : undefined,
          roomId: cleanRoomId,
        });
        toast.success(`Device "${values.name}" updated successfully!`);
      }

      form.reset();
      onOpenChange(false);
      onSuccess?.();
    } catch (err) {
      handleApiError(err, mode === 'add' ? 'Failed to create device' : 'Failed to update device');
    }
  }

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
      <DialogContent size="md">
        <DialogHeader>
          <DialogTitle>{mode === 'add' ? 'Add Device' : 'Edit Device'}</DialogTitle>
          <DialogDescription>
            {mode === 'add'
              ? 'Register a new device under a physical or logical home zone.'
              : 'Modify basic device specifications such as name, icon, or room.'}
          </DialogDescription>
        </DialogHeader>

        <form
          id="device-form"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <FieldGroup className="grid grid-cols-1 sm:grid-cols-6 gap-4">
            {mode === 'add' && (
              <Controller
                name="homeId"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field
                    className="sm:col-span-6"
                    data-invalid={fieldState.invalid}
                  >
                    <FieldLabel htmlFor="device-home">Home Zone</FieldLabel>
                    <Select
                      value={field.value}
                      onValueChange={(val) => {
                        field.onChange(val);
                        form.setValue('roomId', null);
                      }}
                      disabled={isSubmitting || manageableHomes.length === 0}
                    >
                      <SelectTrigger id="device-home">
                        <SelectValue placeholder="Select home zone...">
                          {(val) => {
                            if (!val) return 'Select home zone...';
                            const found = manageableHomes.find((h) => h.id === val);
                            return found ? found.name : String(val);
                          }}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {manageableHomes.map((h) => (
                            <SelectItem
                              key={h.id}
                              value={h.id}
                            >
                              {h.name}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            )}

            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field
                  className="sm:col-span-4"
                  data-invalid={fieldState.invalid}
                >
                  <FieldLabel htmlFor="device-name">Device Name</FieldLabel>
                  <Input
                    {...field}
                    id="device-name"
                    aria-invalid={fieldState.invalid}
                    placeholder="e.g. Living Room Lamp"
                    disabled={isSubmitting}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="icon"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field
                  className="sm:col-span-2"
                  data-invalid={fieldState.invalid}
                >
                  <FieldLabel htmlFor="device-icon">Icon</FieldLabel>
                  <IconPicker
                    resource="devices"
                    catalog={catalog}
                    id="device-icon"
                    aria-invalid={fieldState.invalid}
                    value={field.value}
                    onChange={field.onChange}
                    disabled={isSubmitting}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="roomId"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field
                  className="sm:col-span-6"
                  data-invalid={fieldState.invalid}
                >
                  <FieldLabel htmlFor="device-room">Room (Optional)</FieldLabel>
                  <Select
                    value={field.value ?? 'none'}
                    onValueChange={(val) => field.onChange(val === 'none' ? null : val)}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger id="device-room">
                      <SelectValue placeholder="Select a room...">
                        {(val) => {
                          if (!val || val === 'none') return 'Unassigned / No Room';
                          const found = availableRooms.find((r) => r.id === val);
                          return found ? found.name : String(val);
                        }}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="none">Unassigned / No Room</SelectItem>
                        {availableRooms.map((room) => (
                          <SelectItem
                            key={room.id}
                            value={room.id}
                          >
                            {room.name}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </FieldGroup>

          {hasNoDataSource && selectedHome && (
            <Alert
              variant="destructive"
              className="mt-4"
            >
              <AlertCircle />
              <AlertTitle>No Data Source Configured</AlertTitle>
              <AlertDescription>
                Configure a Data Source for &ldquo;{selectedHome.name}&rdquo; before creating a device.
              </AlertDescription>
            </Alert>
          )}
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
            form="device-form"
            disabled={
              isSubmitting ||
              hasNoDataSource ||
              (mode === 'add' && manageableHomes.length === 0) ||
              !iconSchema.safeParse(form.watch('icon')).success
            }
          >
            {isSubmitting && <Spinner data-icon="inline-start" />}
            {mode === 'add' ? 'Save Device' : 'Save Changes'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
