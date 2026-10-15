'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@workspace/ui/button';
import { Field, FieldError, FieldGroup, FieldLabel } from '@workspace/ui/field';
import { Input } from '@workspace/ui/input';
import { Spinner } from '@workspace/ui/spinner';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { DataSourcesCombobox } from '@/components/data-sources/data-sources-combobox';
import { LocationPicker } from '@/components/homes/location-picker';
import { FormDialog } from '@/components/patterns/form-dialog';
import { useCurrentHome } from '@/components/providers/current-home-provider';
import { IconPicker } from '@/components/ui/icon-picker';
import { useCreateHome } from '@/hooks/api/use-homes';
import { useIconCatalog } from '@/hooks/api/use-icon-catalog';
import { handleApiError } from '@/lib/api/handle-api-error';
import { CreateHomeRequest, createHomeRequestSchema } from '@/lib/schemas/homes';
import { createIconSelectionSchema } from '@/lib/schemas/icons';

interface AddHomeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

type CreateHomeFormInput = z.input<typeof createHomeRequestSchema>;

export function AddHomeDialog({ open, onOpenChange, onSuccess }: AddHomeDialogProps) {
  const { createHome, isCreating } = useCreateHome();
  const { notifyHomeCreatedOrJoined } = useCurrentHome();
  const catalog = useIconCatalog('homes', open);
  const iconSchema = createIconSelectionSchema(catalog.icons);

  const form = useForm<CreateHomeFormInput>({
    resolver: zodResolver(createHomeRequestSchema.extend({ icon: iconSchema })),
    defaultValues: {
      name: '',
      icon: 'home',
      dataSourceId: null,
      latitude: undefined,
      longitude: undefined,
    },
  });

  async function onSubmit(values: CreateHomeFormInput) {
    try {
      await createHome(values as CreateHomeRequest);
      void notifyHomeCreatedOrJoined();
      toast.success('Home created successfully!');
      form.reset();
      onOpenChange(false);
      onSuccess?.();
    } catch (err) {
      handleApiError(err, 'Failed to create home. Please try again.');
    }
  }

  return (
    <FormDialog
      open={open}
      pending={isCreating}
      size="lg"
      title="Add Home"
      description="Create a new physical or logical smart home zone."
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          form.reset();
        }
        onOpenChange(nextOpen);
      }}
      footer={
        <>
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
            form="add-home-form"
            disabled={isCreating || !iconSchema.safeParse(form.watch('icon')).success}
          >
            {isCreating && <Spinner data-icon="inline-start" />}
            Save Home
          </Button>
        </>
      }
    >
      <form
        id="add-home-form"
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <FieldGroup className="grid grid-cols-1 sm:grid-cols-6">
          <Controller
            name="name"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field
                className="sm:col-span-4"
                data-invalid={fieldState.invalid}
              >
                <FieldLabel htmlFor="add-home-name">Home Name</FieldLabel>
                <Input
                  {...field}
                  id="add-home-name"
                  aria-invalid={fieldState.invalid}
                  placeholder="e.g. Main Residence"
                  disabled={isCreating}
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
                <FieldLabel htmlFor="add-home-icon">Icon</FieldLabel>
                <IconPicker
                  resource="homes"
                  catalog={catalog}
                  id="add-home-icon"
                  aria-invalid={fieldState.invalid}
                  value={field.value}
                  onChange={field.onChange}
                  disabled={isCreating}
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <Controller
            name="dataSourceId"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field
                className="sm:col-span-6"
                data-invalid={fieldState.invalid}
              >
                <FieldLabel htmlFor="add-home-ds">Data Source</FieldLabel>
                <DataSourcesCombobox
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={isCreating}
                  placeholder="Select Data Source (optional)…"
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <Controller
            name="latitude"
            control={form.control}
            render={({ field: latField, fieldState: latState }) => (
              <Controller
                name="longitude"
                control={form.control}
                render={({ field: lngField, fieldState: lngState }) => (
                  <LocationPicker
                    latitude={(latField.value as number | undefined) ?? undefined}
                    longitude={(lngField.value as number | undefined) ?? undefined}
                    onLatitudeChange={latField.onChange}
                    onLongitudeChange={lngField.onChange}
                    disabled={isCreating}
                    autoDetect
                    latId="add-home-lat"
                    lngId="add-home-lng"
                    latError={latState.error}
                    lngError={lngState.error}
                    latInvalid={latState.invalid}
                    lngInvalid={lngState.invalid}
                  />
                )}
              />
            )}
          />
        </FieldGroup>
      </form>
    </FormDialog>
  );
}
