'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@workspace/ui/button';
import { Field, FieldError, FieldGroup, FieldLabel } from '@workspace/ui/field';
import { Input } from '@workspace/ui/input';
import { Spinner } from '@workspace/ui/spinner';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { DataSourcesCombobox } from '@/components/data-sources/data-sources-combobox';
import { LocationPicker } from '@/components/homes/location-picker';
import { FormDialog } from '@/components/patterns/form-dialog';
import { IconPicker } from '@/components/ui/icon-picker';
import { useUpdateHome } from '@/hooks/api/use-homes';
import { useIconCatalog } from '@/hooks/api/use-icon-catalog';
import { handleApiError } from '@/lib/api/handle-api-error';
import { HomeDto, UpdateHomeRequest, updateHomeRequestSchema } from '@/lib/schemas/homes';
import { createIconSelectionSchema } from '@/lib/schemas/icons';

interface EditHomeDialogProps {
  home: HomeDto | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

type UpdateHomeFormInput = z.input<typeof updateHomeRequestSchema>;

export function EditHomeDialog({ home, open, onOpenChange, onSuccess }: EditHomeDialogProps) {
  const { updateHome, isUpdating } = useUpdateHome(home?.id ?? '');
  const catalog = useIconCatalog('homes', open);
  const iconSchema = createIconSelectionSchema(catalog.icons, home?.icon ?? '');
  const formSchema = updateHomeRequestSchema.extend({ icon: iconSchema });

  const form = useForm<z.input<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      icon: '',
      dataSourceId: null,
      latitude: undefined,
      longitude: undefined,
    },
  });

  useEffect(() => {
    if (open && home) {
      form.reset({
        name: home.name,
        icon: home.icon ?? '',
        dataSourceId: home.dataSource?.id ?? null,
        latitude: home.location?.latitude ?? undefined,
        longitude: home.location?.longitude ?? undefined,
      });
    }
  }, [home, open, form]);

  async function onSubmit(values: UpdateHomeFormInput) {
    if (!home) return;

    try {
      await updateHome({
        ...values,
        icon: values.icon && values.icon !== home.icon ? values.icon : undefined,
      } as UpdateHomeRequest);
      toast.success('Home updated successfully!');
      onOpenChange(false);
      onSuccess?.();
    } catch (err) {
      handleApiError(err, 'Failed to update home. Please try again.');
    }
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      pending={isUpdating}
      size="lg"
      title="Edit Home"
      description="Update physical home zone settings and data source binding."
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isUpdating}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="edit-home-form"
            disabled={isUpdating || !iconSchema.safeParse(form.watch('icon')).success}
          >
            {isUpdating && <Spinner data-icon="inline-start" />}
            Save Changes
          </Button>
        </>
      }
    >
      <form
        id="edit-home-form"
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
                <FieldLabel htmlFor="edit-home-name">Home Name</FieldLabel>
                <Input
                  {...field}
                  id="edit-home-name"
                  aria-invalid={fieldState.invalid}
                  placeholder="e.g. Main Residence"
                  disabled={isUpdating}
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
                <FieldLabel htmlFor="edit-home-icon">Icon</FieldLabel>
                <IconPicker
                  resource="homes"
                  catalog={catalog}
                  id="edit-home-icon"
                  aria-invalid={fieldState.invalid}
                  value={field.value}
                  onChange={field.onChange}
                  disabled={isUpdating}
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
                <FieldLabel htmlFor="edit-home-ds">Data Source</FieldLabel>
                <DataSourcesCombobox
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={isUpdating}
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
                    disabled={isUpdating}
                    latId="edit-home-lat"
                    lngId="edit-home-lng"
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
