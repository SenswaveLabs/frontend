import { z } from 'zod';

export const operationTypeSchema = z.enum(['Boolean', 'Number', 'Integer', 'Text', 'HexColor', 'Options']);

export const operationNameSchema = z
  .string()
  .trim()
  .min(3, 'Operation name must be at least 3 characters long.')
  .max(64, 'Operation name must be at most 64 characters long.');

export const mqttTopicSchema = z.string().trim().min(1, 'MQTT topic is required.');

export const operationMappingValueSchema = z.union([z.boolean(), z.number().finite(), z.string().min(1).max(64)]);

const commonConfigurationShape = {
  isJson: z.boolean(),
  jsonNames: z.array(z.string().min(1).max(64)).max(5),
  saveOnUserAction: z.boolean(),
};

const commonConfigurationSchema = z.object(commonConfigurationShape).superRefine((configuration, context) => {
  if (configuration.isJson && configuration.jsonNames.length === 0) {
    context.addIssue({ code: 'custom', path: ['jsonNames'], message: 'JSON path must contain at least one segment.' });
  }
  if (!configuration.isJson && configuration.jsonNames.length > 0) {
    context.addIssue({ code: 'custom', path: ['jsonNames'], message: 'Plain payload cannot define a JSON path.' });
  }
});

export const booleanOperationConfigurationSchema = z
  .object({
    ...commonConfigurationShape,
    trueValue: operationMappingValueSchema.optional(),
    falseValue: operationMappingValueSchema.optional(),
  })
  .superRefine((configuration, context) => {
    const commonResult = commonConfigurationSchema.safeParse(configuration);
    for (const issue of commonResult.error?.issues ?? []) {
      context.addIssue({ code: 'custom', path: issue.path, message: issue.message });
    }

    const hasTrue = configuration.trueValue !== undefined;
    const hasFalse = configuration.falseValue !== undefined;
    if (hasTrue !== hasFalse) {
      context.addIssue({
        code: 'custom',
        path: ['trueValue'],
        message: 'Both true and false mappings must be provided.',
      });
    }
    if (hasTrue && hasFalse && JSON.stringify(configuration.trueValue) === JSON.stringify(configuration.falseValue)) {
      context.addIssue({ code: 'custom', path: ['falseValue'], message: 'True and false mappings must be different.' });
    }
  });

export const numberOperationConfigurationSchema = z
  .object({
    ...commonConfigurationShape,
    decimalSeparator: z.enum(['.', ',']).default('.'),
    min: z.number().finite().optional(),
    max: z.number().finite().optional(),
  })
  .superRefine((configuration, context) => {
    const commonResult = commonConfigurationSchema.safeParse(configuration);
    for (const issue of commonResult.error?.issues ?? []) {
      context.addIssue({ code: 'custom', path: issue.path, message: issue.message });
    }

    if (configuration.isJson && configuration.decimalSeparator !== '.') {
      context.addIssue({
        code: 'custom',
        path: ['decimalSeparator'],
        message: 'JSON numbers must use a dot separator.',
      });
    }
    if ((configuration.min === undefined) !== (configuration.max === undefined)) {
      context.addIssue({ code: 'custom', path: ['min'], message: 'Provide both range limits or neither.' });
    }
    if (configuration.min !== undefined && configuration.max !== undefined && configuration.min >= configuration.max) {
      context.addIssue({ code: 'custom', path: ['max'], message: 'Maximum must be greater than minimum.' });
    }
  });

export const integerOperationConfigurationSchema = z
  .object({
    ...commonConfigurationShape,
    min: z.number().int().optional(),
    max: z.number().int().optional(),
  })
  .superRefine((configuration, context) => {
    const commonResult = commonConfigurationSchema.safeParse(configuration);
    for (const issue of commonResult.error?.issues ?? []) {
      context.addIssue({ code: 'custom', path: issue.path, message: issue.message });
    }

    if ((configuration.min === undefined) !== (configuration.max === undefined)) {
      context.addIssue({ code: 'custom', path: ['min'], message: 'Provide both range limits or neither.' });
    }
    if (configuration.min !== undefined && configuration.max !== undefined && configuration.min > configuration.max) {
      context.addIssue({ code: 'custom', path: ['max'], message: 'Maximum must be greater than or equal to minimum.' });
    }
  });

const optionTextValueSchema = z
  .string()
  .min(1)
  .max(64)
  .regex(/^[\p{L}\p{N}\p{M}]+$/u, 'Text values must be alphanumeric.');

export const operationOptionSchema = z.object({
  name: z
    .string()
    .min(1)
    .max(12)
    .regex(/^[\p{L}\p{N}\p{M} ]+$/u, 'Names may contain only letters, numbers, and spaces.'),
  value: z.union([z.boolean(), z.number().finite(), optionTextValueSchema]),
});

export const optionsOperationConfigurationSchema = z
  .object({
    ...commonConfigurationShape,
    options: z.array(operationOptionSchema).min(2).max(10),
  })
  .superRefine((configuration, context) => {
    const commonResult = commonConfigurationSchema.safeParse(configuration);
    for (const issue of commonResult.error?.issues ?? []) {
      context.addIssue({ code: 'custom', path: issue.path, message: issue.message });
    }

    if (new Set(configuration.options.map((option) => option.name)).size !== configuration.options.length) {
      context.addIssue({ code: 'custom', path: ['options'], message: 'Option names must be unique.' });
    }
    const values = configuration.options.map((option) => `${typeof option.value}:${String(option.value)}`);
    if (new Set(values).size !== values.length) {
      context.addIssue({ code: 'custom', path: ['options'], message: 'Option values must be unique.' });
    }
  });

export const textOperationConfigurationSchema = commonConfigurationSchema;
export const hexColorOperationConfigurationSchema = commonConfigurationSchema;

const operationDefinitionSchemas = [
  z.object({ type: z.literal('Boolean'), configuration: booleanOperationConfigurationSchema }),
  z.object({ type: z.literal('Number'), configuration: numberOperationConfigurationSchema }),
  z.object({ type: z.literal('Integer'), configuration: integerOperationConfigurationSchema }),
  z.object({ type: z.literal('Text'), configuration: textOperationConfigurationSchema }),
  z.object({ type: z.literal('HexColor'), configuration: hexColorOperationConfigurationSchema }),
  z.object({ type: z.literal('Options'), configuration: optionsOperationConfigurationSchema }),
] as const;

export const operationDefinitionSchema = z.discriminatedUnion('type', operationDefinitionSchemas);

export const createOperationRequestSchema = z.intersection(
  z.object({ deviceId: z.string().uuid(), name: operationNameSchema, topic: mqttTopicSchema }),
  operationDefinitionSchema,
);

export const operationCreatedResponseSchema = z.object({ id: z.string().uuid() });

export const operationListItemSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  type: operationTypeSchema,
});

export const operationsListResponseSchema = z.object({
  items: z.array(operationListItemSchema),
  page: z.number(),
  pageSize: z.number(),
  totalCount: z.number(),
});

export const operationDetailsSchema = z.intersection(
  z.object({ id: z.string().uuid(), name: z.string(), topic: z.string() }),
  operationDefinitionSchema,
);

export type OperationType = z.infer<typeof operationTypeSchema>;
export type OperationMappingValue = z.infer<typeof operationMappingValueSchema>;
export type OperationOption = z.infer<typeof operationOptionSchema>;
export type OperationDefinition = z.infer<typeof operationDefinitionSchema>;
export type CreateOperationRequest = z.infer<typeof createOperationRequestSchema>;
export type OperationCreatedResponse = z.infer<typeof operationCreatedResponseSchema>;
export type OperationListItem = z.infer<typeof operationListItemSchema>;
export type OperationsListResponse = z.infer<typeof operationsListResponseSchema>;
export type OperationDetails = z.infer<typeof operationDetailsSchema>;
