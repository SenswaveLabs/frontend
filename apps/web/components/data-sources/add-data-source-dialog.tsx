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
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { useCreateDataSource } from '@/hooks/api/use-data-sources';
import { handleApiError } from '@/lib/api/handle-api-error';
import { CreateBrokerRequest, createBrokerRequestSchema, formatProtocolVersion } from '@/lib/schemas/data-sources';
import { parseUrlHostPort } from '@/lib/utils/url';

interface AddDataSourceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

type CreateBrokerFormInput = z.input<typeof createBrokerRequestSchema>;

export function AddDataSourceDialog({ open, onOpenChange, onSuccess }: AddDataSourceDialogProps) {
  const { createDataSource, isCreating } = useCreateDataSource();
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<CreateBrokerFormInput>({
    resolver: zodResolver(createBrokerRequestSchema),
    defaultValues: {
      name: '',
      url: '',
      port: 1883,
      clientName: '',
      protocolVersion: 'MqttV5',
      useTls: false,
      username: '',
      password: '',
    },
  });

  async function onSubmit(values: CreateBrokerFormInput) {
    try {
      await createDataSource(values as CreateBrokerRequest);
      toast.success('Data source created successfully!');
      form.reset();
      onOpenChange(false);
      onSuccess?.();
    } catch (err) {
      handleApiError(err, 'Failed to create data source. Please try again.');
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!isCreating) {
          if (!nextOpen) {
            form.reset();
          }
          onOpenChange(nextOpen);
        }
      }}
    >
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>Add Data Source</DialogTitle>
          <DialogDescription>Configure connection parameters for a new MQTT Broker data source.</DialogDescription>
        </DialogHeader>

        <form
          id="add-data-source-form"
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
                  <FieldLabel htmlFor="add-ds-name">Data Source Name</FieldLabel>
                  <Input
                    {...field}
                    id="add-ds-name"
                    aria-invalid={fieldState.invalid}
                    placeholder="e.g. HiveMQ Public Broker"
                    disabled={isCreating}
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
                  <FieldLabel htmlFor="add-ds-port">Port</FieldLabel>
                  <Input
                    {...field}
                    value={(field.value as number | string | undefined) ?? ''}
                    id="add-ds-port"
                    type="number"
                    aria-invalid={fieldState.invalid}
                    placeholder="1883"
                    disabled={isCreating}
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
                  <FieldLabel htmlFor="add-ds-url">Host URL / Domain</FieldLabel>
                  <Input
                    {...field}
                    id="add-ds-url"
                    aria-invalid={fieldState.invalid}
                    placeholder="e.g. broker.hivemq.com"
                    disabled={isCreating}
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
                  <FieldLabel htmlFor="add-ds-client-name">Client Name</FieldLabel>
                  <Input
                    {...field}
                    id="add-ds-client-name"
                    aria-invalid={fieldState.invalid}
                    placeholder="e.g. senswave-client-01"
                    disabled={isCreating}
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
                  <FieldLabel htmlFor="add-ds-protocol-version">Protocol Version</FieldLabel>
                  <Select
                    value={field.value as string}
                    onValueChange={field.onChange}
                    disabled={isCreating}
                  >
                    <SelectTrigger
                      id="add-ds-protocol-version"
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
                    id="add-ds-use-tls"
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    disabled={isCreating}
                  />
                  <FieldLabel
                    htmlFor="add-ds-use-tls"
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
                  <FieldLabel htmlFor="add-ds-username">Username</FieldLabel>
                  <Input
                    {...field}
                    id="add-ds-username"
                    aria-invalid={fieldState.invalid}
                    placeholder="Enter username"
                    disabled={isCreating}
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
                  <FieldLabel htmlFor="add-ds-password">Password</FieldLabel>
                  <InputGroup>
                    <InputGroupInput
                      {...field}
                      id="add-ds-password"
                      type={showPassword ? 'text' : 'password'}
                      aria-invalid={fieldState.invalid}
                      placeholder="••••••••"
                      disabled={isCreating}
                    />
                    <InputGroupAddon align="inline-end">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        aria-pressed={showPassword}
                        onClick={() => setShowPassword((isVisible) => !isVisible)}
                        disabled={isCreating}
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

        <DialogFooter className="mt-4">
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
            form="add-data-source-form"
            disabled={isCreating}
          >
            {isCreating && <Spinner />}
            Save Data Source
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
