import { z } from 'zod';
import { resourcePermissionsSchema, toResourceFlags } from '@/lib/schemas/permissions';

export const widgetTypeSchema = z.enum(['Button', 'Display', 'Switch', 'Radio', 'Slider', 'Color', 'TimeSeriesGraph']);
export const widgetNameSchema = z.string().trim().min(3, 'Widget name must be at least 3 characters long.').max(64);
export const widgetValueSchema = z.union([z.boolean(), z.number().finite(), z.string().max(512)]);
export const widgetConfigurationSchema = z.object({}).catchall(z.unknown());
export const widgetUnitSchema = z
  .string()
  .trim()
  .regex(/^[a-zA-Z0-9°µΩ‰%±+\-?℃℉]{0,10}$/, 'Unit must contain at most 10 supported characters.');

export const radioOptionSchema = z.object({
  optionName: z.string().trim().min(1).max(64),
  displayName: z.string().trim().min(1).max(12),
  icon: z
    .string()
    .trim()
    .min(1)
    .max(128)
    .regex(/^[\p{L}\p{N}\p{M}-]+$/u),
});

const widgetRequestBaseSchema = z.object({ operationId: z.string().uuid(), name: widgetNameSchema });
const buttonWidgetRequestSchema = widgetRequestBaseSchema.extend({
  type: z.literal('Button'),
  configuration: z.object({ value: widgetValueSchema }),
});
const displayWidgetRequestSchema = widgetRequestBaseSchema.extend({
  type: z.literal('Display'),
  configuration: z.object({ unit: widgetUnitSchema }),
});
const switchWidgetRequestSchema = widgetRequestBaseSchema.extend({
  type: z.literal('Switch'),
  configuration: z.object({}).strict(),
});
const radioWidgetRequestSchema = widgetRequestBaseSchema.extend({
  type: z.literal('Radio'),
  configuration: z.object({ options: z.array(radioOptionSchema).min(2).max(10) }),
});
const sliderWidgetRequestSchema = widgetRequestBaseSchema.extend({
  type: z.literal('Slider'),
  configuration: z.object({ step: z.number().finite().positive() }),
});
const colorWidgetRequestSchema = widgetRequestBaseSchema.extend({
  type: z.literal('Color'),
  configuration: z.object({}).strict(),
});
const graphWidgetRequestSchema = widgetRequestBaseSchema.extend({
  type: z.literal('TimeSeriesGraph'),
  configuration: z.object({
    displayUnit: widgetUnitSchema,
    displayType: z.enum(['lines', 'points', 'bars']),
    initialNumberOfData: z.number().int().min(1).max(1000),
  }),
});

export const createWidgetRequestSchema = z.discriminatedUnion('type', [
  buttonWidgetRequestSchema,
  displayWidgetRequestSchema,
  switchWidgetRequestSchema,
  radioWidgetRequestSchema,
  sliderWidgetRequestSchema,
  colorWidgetRequestSchema,
  graphWidgetRequestSchema,
]);

export const widgetCreatedResponseSchema = z.object({ id: z.string().uuid() });

export const widgetListItemSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  type: widgetTypeSchema.or(z.string()),
  enabled: z.boolean(),
});

export const widgetOperationGroupSchema = z.object({
  operation: z.object({ id: z.string().uuid(), name: z.string(), type: z.string() }),
  widgets: z.array(widgetListItemSchema),
});

export const widgetsDisplayResponseSchema = z.object({ items: z.array(widgetOperationGroupSchema) });

export const widgetV2Schema = z.object({
  id: z.string().uuid(),
  operationId: z.string().uuid(),
  operationName: z.string(),
  operationType: z.string(),
  name: z.string(),
  type: widgetTypeSchema.or(z.string()),
  enabled: z.boolean(),
  configuration: widgetConfigurationSchema,
});

export const widgetsV2ResponseSchema = z
  .object({
    items: z.array(widgetV2Schema),
    page: z.number().int().min(1),
    pageSize: z.number().int().min(1),
    totalCount: z.number().int().min(0),
    permissions: resourcePermissionsSchema,
  })
  .transform(({ permissions, ...response }) => ({ ...response, ...toResourceFlags(permissions) }));

export const widgetDetailsSchema = z.object({
  id: z.string().uuid(),
  deviceId: z.string().uuid(),
  operationId: z.string().uuid(),
  name: z.string(),
  type: widgetTypeSchema.or(z.string()),
  enabled: z.boolean(),
  configuration: widgetConfigurationSchema,
});

export const widgetStateRequestSchema = z.object({ enabled: z.boolean() });
export const widgetActionRequestSchema = z.object({ value: widgetValueSchema });

export const displayWidgetSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  type: widgetTypeSchema.or(z.string()),
  enabled: z.boolean(),
  display: widgetConfigurationSchema,
  updatedAtUtc: z.string(),
  createdAtUtc: z.string(),
});

export type WidgetType = z.infer<typeof widgetTypeSchema>;
export type CreateWidgetRequest = z.infer<typeof createWidgetRequestSchema>;
export type WidgetListItem = z.infer<typeof widgetListItemSchema>;
export type WidgetOperationGroup = z.infer<typeof widgetOperationGroupSchema>;
export type WidgetsDisplayResponse = z.infer<typeof widgetsDisplayResponseSchema>;
export type WidgetV2 = z.infer<typeof widgetV2Schema>;
export type WidgetsV2Response = z.infer<typeof widgetsV2ResponseSchema>;
export type WidgetDetails = z.infer<typeof widgetDetailsSchema>;
export type DisplayWidget = z.infer<typeof displayWidgetSchema>;
