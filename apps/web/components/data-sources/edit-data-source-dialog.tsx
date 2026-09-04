'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@workspace/ui/button';
import { Checkbox } from '@workspace/ui/checkbox';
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
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@workspace/ui/select';
import { Spinner } from '@workspace/ui/spinner';
import { Eye, EyeOff } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { useDataSource, useUpdateDataSource } from '@/hooks/api/use-data-sources';
import { handleApiError } from '@/lib/api/handle-api-error';
import { formatProtocolVersion, UpdateBrokerRequest, updateBrokerRequestSchema } from '@/lib/schemas/data-sources';
import { parseUrlHostPort } from '@/lib/utils/url';

interface EditDataSourceDialogProps {
  brokerId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

type UpdateBrokerFormInput = z.input<typeof updateBrokerRequestSchema>;

export function EditDataSourceDialog({ brokerId, open, onOpenChange, onSuccess }: EditDataSourceDialogProps) {
  const { dataSource, isLoading: isDataSourceLoading } = useDataSource(open && brokerId ? brokerId : '');
  const { updateDataSource, isUpdating } = useUpdateDataSource(brokerId ?? '');
  const [showPassword, setShowPassword] = useState(false);

  const originalValues = useMemo<UpdateBrokerFormInput>(() => {
    if (!dataSource) {
      return {
        name: '',
        url: '',
        port: 1883,
        clientName: '',
        protocolVersion: 'MqttV5',
        useTls: false,
        username: '',
        password: '',
      };
    }
    return {
      name: dataSource.name ?? '',
      url: dataSource.url ?? '',
      port: dataSource.port ?? 1883,
      clientName: dataSource.clientName ?? '',
      protocolVersion: (dataSource.protocolVersion as 'MqttV5' | 'MqttV311' | 'MqttV310') ?? 'MqttV5',
      useTls: dataSource.useTls ?? false,
      username: dataSource.username ?? '',
      password: '',
    };
  }, [dataSource]);

  const formSchema = useMemo(() => {
    return updateBrokerRequestSchema.superRefine((data, ctx) => {
      const isConnectionChanged =
        data.url !== originalValues.url ||
        data.port !== originalValues.port ||
        data.clientName !== originalValues.clientName ||
        data.protocolVersion !== originalValues.protocolVersion ||
        data.useTls !== originalValues.useTls;

      if (isConnectionChanged) {
        if (!data.username) {
          ctx.addIssue({
            code: 'custom',
            path: ['username'],
            message: 'Username is required when connection settings change.',
          });
        }
        if (!data.password) {
          ctx.addIssue({
            code: 'custom',
            path: ['password'],
            message: 'Password is required when connection settings change.',
          });
        }
      }
    });
  }, [originalValues]);

  const form = useForm<UpdateBrokerFormInput>({
    resolver: zodResolver(formSchema),
    defaultValues: originalValues,
  });

  useEffect(() => {
    if (open && dataSource) {
      form.reset(originalValues);
    }
  }, [open, dataSource, form, originalValues]);

  const watchedValues = form.watch();
  const isConnectionChanged =
    watchedValues.url !== originalValues.url ||
    watchedValues.port !== originalValues.port ||
    watchedValues.clientName !== originalValues.clientName ||
    watchedValues.protocolVersion !== originalValues.protocolVersion ||
    watchedValues.useTls !== originalValues.useTls;

  const isAuthRequired = isConnectionChanged;

  const isDisabled = isUpdating || isDataSourceLoading;

  async function onSubmit(values: UpdateBrokerFormInput) {
    if (!brokerId || !dataSource) return;

    const payload = (Object.keys(values) as Array<keyof UpdateBrokerFormInput>).reduce<UpdateBrokerRequest>(
      (acc, key) => {
        const newValue = values[key];

        if (key === 'password') {
          if (newValue) acc.password = newValue as string;
        } else if (newValue !== originalValues[key]) {
          Object.assign(acc, { [key]: newValue });
        }

        return acc;
      },
      {},
    );

    if (isConnectionChanged && values.username) {
      payload.username = values.username;
    }

    if (Object.keys(payload).length === 0) {
      toast.info('No changes were made.');
      onOpenChange(false);
      return;
    }

    try {
      await updateDataSource(payload);
      toast.success('Data source updated successfully!');
      onOpenChange(false);
      onSuccess?.();
    } catch (err) {
      handleApiError(err, 'Failed to update data source. Please try again.');
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!isUpdating) {
          onOpenChange(nextOpen);
        }
      }}
    >
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>Edit Data Source</DialogTitle>
          <DialogDescription>Update connection parameters for this MQTT Broker data source.</DialogDescription>
        </DialogHeader>

        {isDataSourceLoading && !dataSource ? (
          <div className="flex h-48 items-center justify-center">
            <Spinner className="size-6 text-muted-foreground" />
          </div>
        ) : (
          <form
            id="edit-data-source-form"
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
                    <FieldLabel htmlFor="edit-ds-name">Data Source Name</FieldLabel>
                    <Input
                      {...field}
                      id="edit-ds-name"
                      aria-invalid={fieldState.invalid}
                      placeholder="e.g. HiveMQ Public Broker"
                      disabled={isDisabled}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Controller
                name="port"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field
                    className="sm:col-span-2"
                    data-invalid={fieldState.invalid}
                  >
                    <FieldLabel htmlFor="edit-ds-port">Port</FieldLabel>
                    <Input
                      {...field}
                      value={(field.value as number | string | undefined) ?? ''}
                      id="edit-ds-port"
                      type="number"
                      aria-invalid={fieldState.invalid}
                      placeholder="1883"
                      disabled={isDisabled}
                      onChange={(e) => field.onChange(e.target.valueAsNumber || e.target.value)}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Controller
                name="url"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field
                    className="sm:col-span-6"
                    data-invalid={fieldState.invalid}
                  >
                    <FieldLabel htmlFor="edit-ds-url">Host URL / Domain</FieldLabel>
                    <Input
                      {...field}
                      id="edit-ds-url"
                      aria-invalid={fieldState.invalid}
                      placeholder="e.g. broker.hivemq.com"
                      disabled={isDisabled}
                      onChange={(e) => {
                        const val = e.target.value;
                        const parsed = parseUrlHostPort(val);
                        if (parsed) {
                          form.setValue('url', parsed.url, { shouldValidate: true, shouldDirty: true });
                          form.setValue('port', parsed.port, { shouldValidate: true, shouldDirty: true });
                        } else {
                          field.onChange(val);
                        }
                      }}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Controller
                name="clientName"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field
                    className="sm:col-span-3"
                    data-invalid={fieldState.invalid}
                  >
                    <FieldLabel htmlFor="edit-ds-client-name">Client Name</FieldLabel>
                    <Input
                      {...field}
                      id="edit-ds-client-name"
                      aria-invalid={fieldState.invalid}
                      placeholder="e.g. senswave-client-01"
                      disabled={isDisabled}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Controller
                name="protocolVersion"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field
                    className="sm:col-span-3"
                    data-invalid={fieldState.invalid}
                  >
                    <FieldLabel htmlFor="edit-ds-protocol-version">Protocol Version</FieldLabel>
                    <Select
                      value={field.value as string}
                      onValueChange={field.onChange}
                      disabled={isDisabled}
                    >
                      <SelectTrigger
                        id="edit-ds-protocol-version"
                        aria-invalid={fieldState.invalid}
                        className="w-full"
                      >
                        <SelectValue placeholder="Select protocol version">
                          {(val) => (val ? formatProtocolVersion(val as string) : undefined)}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value="MqttV5">MQTT v5.0.0</SelectItem>
                          <SelectItem value="MqttV311">MQTT v3.1.1</SelectItem>
                          <SelectItem value="MqttV310">MQTT v3.1.0</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Controller
                name="useTls"
                control={form.control}
                render={({ field }) => (
                  <Field
                    orientation="horizontal"
                    className="sm:col-span-6"
                  >
                    <Checkbox
                      id="edit-ds-use-tls"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      disabled={isDisabled}
                    />
                    <FieldLabel
                      htmlFor="edit-ds-use-tls"
                      className="cursor-pointer font-normal"
                    >
                      Use TLS / SSL Encryption
                    </FieldLabel>
                  </Field>
                )}
              />

              <Controller
                name="username"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field
                    className="sm:col-span-3"
                    data-invalid={fieldState.invalid}
                  >
                    <FieldLabel htmlFor="edit-ds-username">
                      Username {isAuthRequired && <span className="text-destructive">*</span>}
                    </FieldLabel>
                    <Input
                      {...field}
                      id="edit-ds-username"
                      aria-invalid={fieldState.invalid}
                      placeholder={isAuthRequired ? 'Required for connection test' : 'Leave blank to keep unchanged'}
                      disabled={isDisabled}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Controller
                name="password"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field
                    className="sm:col-span-3"
                    data-invalid={fieldState.invalid}
                  >
                    <FieldLabel htmlFor="edit-ds-password">
                      Password {isAuthRequired && <span className="text-destructive">*</span>}
                    </FieldLabel>
                    <InputGroup>
                      <InputGroupInput
                        {...field}
                        id="edit-ds-password"
                        type={showPassword ? 'text' : 'password'}
                        aria-invalid={fieldState.invalid}
                        placeholder={isAuthRequired ? 'Required for connection test' : '•••••••• (Leave blank to keep)'}
                        disabled={isDisabled}
                      />
                      <InputGroupAddon align="inline-end">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          aria-pressed={showPassword}
                          onClick={() => setShowPassword((isVisible) => !isVisible)}
                          disabled={isDisabled}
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
        )}

        <DialogFooter className="mt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isDisabled}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="edit-data-source-form"
            disabled={isDisabled}
          >
            {isUpdating && <Spinner />}
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
