'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@workspace/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@workspace/ui/card';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@workspace/ui/field';
import { Input } from '@workspace/ui/input';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@workspace/ui/select';
import { Spinner } from '@workspace/ui/spinner';
import { Switch } from '@workspace/ui/switch';
import { Plus, Trash2 } from 'lucide-react';
import { useEffect } from 'react';
import { Controller, useFieldArray, useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { useCreateOperation } from '@/hooks/api/use-operations';
import { handleApiError } from '@/lib/api/handle-api-error';
import {
  type CreateOperationRequest,
  createOperationRequestSchema,
  operationNameSchema,
  operationTypeSchema,
} from '@/lib/schemas/operations';

const primitiveKindSchema = z.enum(['boolean', 'number', 'text']);
const optionNameRegex = /^[\p{L}\p{N}\p{M} ]{1,12}$/u;
const alphanumericRegex = /^[\p{L}\p{N}\p{M}]+$/u;

const operationFormSchema = z
  .object({
    name: operationNameSchema,
    topic: z.string().trim().min(1, 'MQTT topic is required.'),
    type: operationTypeSchema,
    saveOnUserAction: z.boolean(),
    isJson: z.boolean(),
    jsonNames: z.array(z.object({ value: z.string() })).max(5),
    booleanMode: z.enum(['default', 'inverse', 'custom']),
    trueKind: primitiveKindSchema,
    trueValue: z.string(),
    falseKind: primitiveKindSchema,
    falseValue: z.string(),
    useRange: z.boolean(),
    min: z.string(),
    max: z.string(),
    decimalSeparator: z.enum(['.', ',']),
    options: z
      .array(z.object({ name: z.string(), kind: primitiveKindSchema, value: z.string() }))
      .min(2)
      .max(10),
  })
  .superRefine((values, context) => {
    if (values.isJson) {
      if (values.jsonNames.length < 1) {
        context.addIssue({ code: 'custom', path: ['jsonNames'], message: 'Add at least one JSON path segment.' });
      }
      values.jsonNames.forEach((segment, index) => {
        if (segment.value.length < 1 || segment.value.length > 64) {
          context.addIssue({
            code: 'custom',
            path: ['jsonNames', index, 'value'],
            message: 'Each JSON path segment must contain 1–64 characters.',
          });
        }
      });
    }

    if (values.type === 'Number' && values.isJson && values.decimalSeparator !== '.') {
      context.addIssue({ code: 'custom', path: ['decimalSeparator'], message: 'JSON numbers must use a dot.' });
    }

    if ((values.type === 'Number' || values.type === 'Integer') && values.useRange) {
      if (values.min.trim() === '')
        context.addIssue({ code: 'custom', path: ['min'], message: 'Minimum is required.' });
      if (values.max.trim() === '')
        context.addIssue({ code: 'custom', path: ['max'], message: 'Maximum is required.' });
      const min = Number(values.min);
      const max = Number(values.max);
      if (!Number.isFinite(min)) context.addIssue({ code: 'custom', path: ['min'], message: 'Enter a valid minimum.' });
      if (!Number.isFinite(max)) context.addIssue({ code: 'custom', path: ['max'], message: 'Enter a valid maximum.' });
      if (values.type === 'Integer' && (!Number.isInteger(min) || !Number.isInteger(max))) {
        context.addIssue({ code: 'custom', path: ['min'], message: 'Integer limits must be whole numbers.' });
      }
      if (Number.isFinite(min) && Number.isFinite(max)) {
        const invalid = values.type === 'Number' ? min >= max : min > max;
        if (invalid) {
          context.addIssue({
            code: 'custom',
            path: ['max'],
            message:
              values.type === 'Number' ? 'Maximum must be greater than minimum.' : 'Maximum cannot be below minimum.',
          });
        }
      }
    }

    if (values.type === 'Boolean' && values.booleanMode === 'custom') {
      try {
        const trueValue = parsePrimitive(values.trueKind, values.trueValue);
        const falseValue = parsePrimitive(values.falseKind, values.falseValue);
        if (JSON.stringify(trueValue) === JSON.stringify(falseValue)) {
          context.addIssue({ code: 'custom', path: ['falseValue'], message: 'Mappings must be different.' });
        }
      } catch (error) {
        context.addIssue({ code: 'custom', path: ['trueValue'], message: (error as Error).message });
      }
    }

    if (values.type === 'Options') {
      const names = new Set<string>();
      const optionValues = new Set<string>();
      values.options.forEach((option, index) => {
        if (!optionNameRegex.test(option.name)) {
          context.addIssue({
            code: 'custom',
            path: ['options', index, 'name'],
            message: 'Use 1–12 letters, numbers, or spaces.',
          });
        }
        if (names.has(option.name)) {
          context.addIssue({
            code: 'custom',
            path: ['options', index, 'name'],
            message: 'Option names must be unique.',
          });
        }
        names.add(option.name);
        try {
          const value = parsePrimitive(option.kind, option.value, true);
          const comparable = `${typeof value}:${String(value)}`;
          if (optionValues.has(comparable)) {
            context.addIssue({
              code: 'custom',
              path: ['options', index, 'value'],
              message: 'Option values must be unique.',
            });
          }
          optionValues.add(comparable);
        } catch (error) {
          context.addIssue({ code: 'custom', path: ['options', index, 'value'], message: (error as Error).message });
        }
      });
    }
  });

type OperationFormValues = z.infer<typeof operationFormSchema>;
type PrimitiveKind = z.infer<typeof primitiveKindSchema>;

function parsePrimitive(kind: PrimitiveKind, rawValue: string, alphanumericOnly = false): boolean | number | string {
  if (kind === 'boolean') {
    if (rawValue !== 'true' && rawValue !== 'false') throw new Error('Choose true or false.');
    return rawValue === 'true';
  }
  if (kind === 'number') {
    if (rawValue.trim() === '') throw new Error('Enter a valid number.');
    const value = Number(rawValue);
    if (!Number.isFinite(value)) throw new Error('Enter a valid number.');
    return value;
  }
  if (rawValue.length < 1 || rawValue.length > 64) throw new Error('Text values must contain 1–64 characters.');
  if (alphanumericOnly && !alphanumericRegex.test(rawValue)) {
    throw new Error('Text values must be alphanumeric.');
  }
  return rawValue;
}

function toRequest(deviceId: string, values: OperationFormValues): CreateOperationRequest {
  const common = {
    isJson: values.isJson,
    jsonNames: values.isJson ? values.jsonNames.map((segment) => segment.value) : [],
    saveOnUserAction: values.saveOnUserAction,
  };
  let request: unknown;

  switch (values.type) {
    case 'Boolean': {
      const mappings =
        values.booleanMode === 'custom'
          ? {
              trueValue: parsePrimitive(values.trueKind, values.trueValue),
              falseValue: parsePrimitive(values.falseKind, values.falseValue),
            }
          : values.booleanMode === 'inverse'
            ? { trueValue: false, falseValue: true }
            : {};
      request = {
        deviceId,
        name: values.name,
        topic: values.topic,
        type: values.type,
        configuration: { ...common, ...mappings },
      };
      break;
    }
    case 'Number':
      request = {
        deviceId,
        name: values.name,
        topic: values.topic,
        type: values.type,
        configuration: {
          ...common,
          decimalSeparator: values.isJson ? '.' : values.decimalSeparator,
          ...(values.useRange ? { min: Number(values.min), max: Number(values.max) } : {}),
        },
      };
      break;
    case 'Integer':
      request = {
        deviceId,
        name: values.name,
        topic: values.topic,
        type: values.type,
        configuration: { ...common, ...(values.useRange ? { min: Number(values.min), max: Number(values.max) } : {}) },
      };
      break;
    case 'Options':
      request = {
        deviceId,
        name: values.name,
        topic: values.topic,
        type: values.type,
        configuration: {
          ...common,
          options: values.options.map((option) => ({
            name: option.name,
            value: parsePrimitive(option.kind, option.value, true),
          })),
        },
      };
      break;
    case 'Text':
    case 'HexColor':
      request = { deviceId, name: values.name, topic: values.topic, type: values.type, configuration: common };
  }

  return createOperationRequestSchema.parse(request);
}

function PrimitiveInput({
  kind,
  value,
  disabled,
  onKindChange,
  onValueChange,
}: {
  kind: PrimitiveKind;
  value: string;
  disabled: boolean;
  onKindChange: (kind: PrimitiveKind) => void;
  onValueChange: (value: string) => void;
}) {
  return (
    <div className="grid grid-cols-[8rem_1fr] gap-2">
      <Select
        value={kind}
        onValueChange={(nextKind) => {
          onKindChange(nextKind as PrimitiveKind);
          onValueChange(nextKind === 'boolean' ? 'true' : '');
        }}
        disabled={disabled}
      >
        <SelectTrigger aria-label="Value type">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectItem value="boolean">Boolean</SelectItem>
            <SelectItem value="number">Number</SelectItem>
            <SelectItem value="text">Text</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
      {kind === 'boolean' ? (
        <Select
          value={value || 'true'}
          onValueChange={(nextValue) => onValueChange(String(nextValue))}
          disabled={disabled}
        >
          <SelectTrigger aria-label="Boolean value">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="true">true</SelectItem>
              <SelectItem value="false">false</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      ) : (
        <Input
          type={kind === 'number' ? 'number' : 'text'}
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          disabled={disabled}
          placeholder={kind === 'number' ? '0' : 'Value'}
        />
      )}
    </div>
  );
}

export function OperationForm({
  deviceId,
  onSuccess,
  onCancel,
  onPendingChange,
  showHeader = true,
}: {
  deviceId: string;
  onSuccess: (operationId: string) => void;
  onCancel: () => void;
  onPendingChange?: (isPending: boolean) => void;
  showHeader?: boolean;
}) {
  const { createOperation, isCreating } = useCreateOperation();
  const form = useForm<OperationFormValues>({
    resolver: zodResolver(operationFormSchema),
    defaultValues: {
      name: '',
      topic: '',
      type: 'Boolean',
      saveOnUserAction: true,
      isJson: false,
      jsonNames: [{ value: '' }],
      booleanMode: 'default',
      trueKind: 'boolean',
      trueValue: 'true',
      falseKind: 'boolean',
      falseValue: 'false',
      useRange: false,
      min: '',
      max: '',
      decimalSeparator: '.',
      options: [
        { name: '', kind: 'text', value: '' },
        { name: '', kind: 'text', value: '' },
      ],
    },
  });
  const jsonPathFields = useFieldArray({ control: form.control, name: 'jsonNames' });
  const optionFields = useFieldArray({ control: form.control, name: 'options' });
  const type = useWatch({ control: form.control, name: 'type' });
  const isJson = useWatch({ control: form.control, name: 'isJson' });
  const booleanMode = useWatch({ control: form.control, name: 'booleanMode' });
  const useRange = useWatch({ control: form.control, name: 'useRange' });

  useEffect(() => {
    onPendingChange?.(isCreating);

    return () => onPendingChange?.(false);
  }, [isCreating, onPendingChange]);

  const submit = async (values: OperationFormValues) => {
    try {
      const result = await createOperation(toRequest(deviceId, values));
      toast.success(`Operation "${values.name}" created successfully`);
      onSuccess(result.id);
    } catch (error) {
      handleApiError(error, 'Failed to create operation');
    }
  };

  return (
    <Card className={showHeader ? undefined : 'gap-4 border-0 py-0 shadow-none ring-0'}>
      {showHeader && (
        <CardHeader>
          <CardTitle>Operation configuration</CardTitle>
          <CardDescription>Define how MQTT payloads are read and written for this device function.</CardDescription>
        </CardHeader>
      )}
      <CardContent className={showHeader ? undefined : 'px-0'}>
        <form
          id="operation-form"
          onSubmit={form.handleSubmit(submit)}
        >
          <FieldSet disabled={isCreating}>
            <FieldGroup>
              <div className="grid gap-4 md:grid-cols-2">
                <Controller
                  name="name"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="operation-name">Name</FieldLabel>
                      <Input
                        {...field}
                        id="operation-name"
                        aria-invalid={fieldState.invalid}
                        disabled={isCreating}
                        placeholder="e.g. Set brightness"
                      />
                      <FieldError errors={[fieldState.error]} />
                    </Field>
                  )}
                />
                <Controller
                  name="topic"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="operation-topic">MQTT topic</FieldLabel>
                      <Input
                        {...field}
                        id="operation-topic"
                        aria-invalid={fieldState.invalid}
                        disabled={isCreating}
                        placeholder="home/device/action"
                      />
                      <FieldError errors={[fieldState.error]} />
                    </Field>
                  )}
                />
              </div>

              <Controller
                name="type"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="operation-type">Type</FieldLabel>
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={isCreating}
                    >
                      <SelectTrigger
                        id="operation-type"
                        className="w-full"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {operationTypeSchema.options.map((operationType) => (
                            <SelectItem
                              key={operationType}
                              value={operationType}
                            >
                              {operationType}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />

              <FieldSet>
                <FieldLegend>Common configuration</FieldLegend>
                <FieldGroup>
                  <Controller
                    name="saveOnUserAction"
                    control={form.control}
                    render={({ field }) => (
                      <Field
                        orientation="horizontal"
                        data-disabled={isCreating}
                      >
                        <div className="flex flex-1 flex-col gap-1">
                          <FieldLabel htmlFor="save-on-action">Save on user action</FieldLabel>
                          <FieldDescription>
                            Persist the value immediately when a user invokes the operation.
                          </FieldDescription>
                        </div>
                        <Switch
                          id="save-on-action"
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          disabled={isCreating}
                        />
                      </Field>
                    )}
                  />
                  <Controller
                    name="isJson"
                    control={form.control}
                    render={({ field }) => (
                      <Field
                        orientation="horizontal"
                        data-disabled={isCreating}
                      >
                        <div className="flex flex-1 flex-col gap-1">
                          <FieldLabel htmlFor="json-payload">JSON payload</FieldLabel>
                          <FieldDescription>Read or write the value at a nested JSON path.</FieldDescription>
                        </div>
                        <Switch
                          id="json-payload"
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          disabled={isCreating}
                        />
                      </Field>
                    )}
                  />
                  {isJson && (
                    <Field data-invalid={Boolean(form.formState.errors.jsonNames)}>
                      <FieldLabel>JSON path</FieldLabel>
                      <FieldDescription>Provide 1–5 segments, from the outermost key to the value.</FieldDescription>
                      <div className="flex flex-col gap-2">
                        {jsonPathFields.fields.map((pathField, index) => (
                          <div
                            key={pathField.id}
                            className="flex gap-2"
                          >
                            <Input
                              {...form.register(`jsonNames.${index}.value`)}
                              aria-invalid={Boolean(form.formState.errors.jsonNames?.[index]?.value)}
                              disabled={isCreating}
                              placeholder={`Segment ${index + 1}`}
                            />
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              disabled={isCreating || jsonPathFields.fields.length === 1}
                              onClick={() => jsonPathFields.remove(index)}
                            >
                              <Trash2 />
                              <span className="sr-only">Remove segment</span>
                            </Button>
                          </div>
                        ))}
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isCreating || jsonPathFields.fields.length >= 5}
                        onClick={() => jsonPathFields.append({ value: '' })}
                      >
                        <Plus data-icon="inline-start" /> Add segment
                      </Button>
                      <FieldError errors={[form.formState.errors.jsonNames]} />
                    </Field>
                  )}
                </FieldGroup>
              </FieldSet>

              {type === 'Boolean' && (
                <FieldSet>
                  <FieldLegend>Boolean mapping</FieldLegend>
                  <Controller
                    name="booleanMode"
                    control={form.control}
                    render={({ field }) => (
                      <Field>
                        <FieldLabel htmlFor="boolean-mode">Mapping</FieldLabel>
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                          disabled={isCreating}
                        >
                          <SelectTrigger
                            id="boolean-mode"
                            className="w-full"
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              <SelectItem value="default">Default (true / false)</SelectItem>
                              <SelectItem value="inverse">Inverse (false / true)</SelectItem>
                              <SelectItem value="custom">Custom values</SelectItem>
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      </Field>
                    )}
                  />
                  {booleanMode === 'custom' && (
                    <div className="grid gap-4 md:grid-cols-2">
                      <Field data-invalid={Boolean(form.formState.errors.trueValue)}>
                        <FieldLabel>Value representing true</FieldLabel>
                        <PrimitiveInput
                          kind={form.watch('trueKind')}
                          value={form.watch('trueValue')}
                          disabled={isCreating}
                          onKindChange={(kind) => form.setValue('trueKind', kind)}
                          onValueChange={(value) => form.setValue('trueValue', value)}
                        />
                        <FieldError errors={[form.formState.errors.trueValue]} />
                      </Field>
                      <Field data-invalid={Boolean(form.formState.errors.falseValue)}>
                        <FieldLabel>Value representing false</FieldLabel>
                        <PrimitiveInput
                          kind={form.watch('falseKind')}
                          value={form.watch('falseValue')}
                          disabled={isCreating}
                          onKindChange={(kind) => form.setValue('falseKind', kind)}
                          onValueChange={(value) => form.setValue('falseValue', value)}
                        />
                        <FieldError errors={[form.formState.errors.falseValue]} />
                      </Field>
                    </div>
                  )}
                </FieldSet>
              )}

              {(type === 'Number' || type === 'Integer') && (
                <FieldSet>
                  <FieldLegend>{type} configuration</FieldLegend>
                  <FieldGroup>
                    {type === 'Number' && !isJson && (
                      <Controller
                        name="decimalSeparator"
                        control={form.control}
                        render={({ field }) => (
                          <Field>
                            <FieldLabel htmlFor="decimal-separator">Decimal separator</FieldLabel>
                            <Select
                              value={field.value}
                              onValueChange={field.onChange}
                              disabled={isCreating}
                            >
                              <SelectTrigger
                                id="decimal-separator"
                                className="w-full"
                              >
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectGroup>
                                  <SelectItem value=".">Dot (.)</SelectItem>
                                  <SelectItem value=",">Comma (,)</SelectItem>
                                </SelectGroup>
                              </SelectContent>
                            </Select>
                          </Field>
                        )}
                      />
                    )}
                    <Controller
                      name="useRange"
                      control={form.control}
                      render={({ field }) => (
                        <Field
                          orientation="horizontal"
                          data-disabled={isCreating}
                        >
                          <div className="flex flex-1 flex-col gap-1">
                            <FieldLabel htmlFor="use-range">Restrict range</FieldLabel>
                            <FieldDescription>Validate values against minimum and maximum limits.</FieldDescription>
                          </div>
                          <Switch
                            id="use-range"
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            disabled={isCreating}
                          />
                        </Field>
                      )}
                    />
                    {useRange && (
                      <div className="grid gap-4 md:grid-cols-2">
                        {(['min', 'max'] as const).map((limit) => (
                          <Controller
                            key={limit}
                            name={limit}
                            control={form.control}
                            render={({ field, fieldState }) => (
                              <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={`operation-${limit}`}>
                                  {limit === 'min' ? 'Minimum' : 'Maximum'}
                                </FieldLabel>
                                <Input
                                  {...field}
                                  id={`operation-${limit}`}
                                  type="number"
                                  step={type === 'Integer' ? 1 : 'any'}
                                  aria-invalid={fieldState.invalid}
                                  disabled={isCreating}
                                />
                                <FieldError errors={[fieldState.error]} />
                              </Field>
                            )}
                          />
                        ))}
                      </div>
                    )}
                  </FieldGroup>
                </FieldSet>
              )}

              {type === 'Options' && (
                <FieldSet>
                  <FieldLegend>Options</FieldLegend>
                  <FieldDescription>Add 2–10 uniquely named options with unique primitive values.</FieldDescription>
                  <FieldGroup>
                    {optionFields.fields.map((optionField, index) => (
                      <Field
                        key={optionField.id}
                        data-invalid={Boolean(form.formState.errors.options?.[index])}
                      >
                        <div className="grid gap-2 md:grid-cols-[12rem_1fr_auto]">
                          <Input
                            {...form.register(`options.${index}.name`)}
                            aria-invalid={Boolean(form.formState.errors.options?.[index]?.name)}
                            disabled={isCreating}
                            placeholder="Option name"
                          />
                          <PrimitiveInput
                            kind={form.watch(`options.${index}.kind`)}
                            value={form.watch(`options.${index}.value`)}
                            disabled={isCreating}
                            onKindChange={(kind) => form.setValue(`options.${index}.kind`, kind)}
                            onValueChange={(value) => form.setValue(`options.${index}.value`, value)}
                          />
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            disabled={isCreating || optionFields.fields.length <= 2}
                            onClick={() => optionFields.remove(index)}
                          >
                            <Trash2 />
                            <span className="sr-only">Remove option</span>
                          </Button>
                        </div>
                        <FieldError
                          errors={[
                            form.formState.errors.options?.[index]?.name,
                            form.formState.errors.options?.[index]?.value,
                          ]}
                        />
                      </Field>
                    ))}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isCreating || optionFields.fields.length >= 10}
                      onClick={() => optionFields.append({ name: '', kind: 'text', value: '' })}
                    >
                      <Plus data-icon="inline-start" /> Add option
                    </Button>
                    <FieldError errors={[form.formState.errors.options]} />
                  </FieldGroup>
                </FieldSet>
              )}
            </FieldGroup>
          </FieldSet>
        </form>
      </CardContent>
      <CardFooter className={showHeader ? 'justify-end gap-2' : 'justify-end gap-2 px-0'}>
        <Button
          type="button"
          variant="outline"
          disabled={isCreating}
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          form="operation-form"
          disabled={isCreating}
        >
          {isCreating && <Spinner data-icon="inline-start" />} Create Operation
        </Button>
      </CardFooter>
    </Card>
  );
}
