import { z } from 'zod';
import { displayWidgetSchema } from '@/lib/schemas/widgets';

export const positionedWidgetSchema = z.object({
  widgetId: z.string().uuid(),
  row: z.number().int().min(0),
  rowSpan: z.number().int().min(1),
  column: z.number().int().min(0),
  columnSpan: z.number().int().min(1),
});

export const gridConfigurationSchema = z
  .object({
    rows: z.number().int().min(1).max(10),
    columns: z.number().int().min(1).max(5),
    positionedWidgets: z.array(positionedWidgetSchema).max(20),
  })
  .superRefine((grid, context) => {
    const widgetIds = new Set<string>();
    grid.positionedWidgets.forEach((position, index) => {
      if (widgetIds.has(position.widgetId)) {
        context.addIssue({
          code: 'custom',
          path: ['positionedWidgets', index, 'widgetId'],
          message: 'Widget is already placed.',
        });
      }
      widgetIds.add(position.widgetId);
      if (position.row + position.rowSpan > grid.rows || position.column + position.columnSpan > grid.columns) {
        context.addIssue({
          code: 'custom',
          path: ['positionedWidgets', index],
          message: 'Widget must fit within the grid.',
        });
      }
      for (let previousIndex = 0; previousIndex < index; previousIndex++) {
        const previous = grid.positionedWidgets[previousIndex];
        if (!previous) continue;
        const overlaps =
          position.row < previous.row + previous.rowSpan &&
          position.row + position.rowSpan > previous.row &&
          position.column < previous.column + previous.columnSpan &&
          position.column + position.columnSpan > previous.column;
        if (overlaps) {
          context.addIssue({ code: 'custom', path: ['positionedWidgets', index], message: 'Widgets cannot overlap.' });
        }
      }
    });
  });

export const dashboardNameSchema = z
  .string()
  .trim()
  .min(3, 'Dashboard name must be at least 3 characters long.')
  .max(64);
export const dashboardIconSchema = z.string().trim().max(128);
export const createDashboardRequestSchema = z.object({
  deviceId: z.string().uuid(),
  name: dashboardNameSchema,
  icon: dashboardIconSchema,
  configuration: gridConfigurationSchema,
});
export const dashboardCreatedResponseSchema = z.object({ id: z.string().uuid() });
export const dashboardListItemSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  icon: z.string(),
  type: z.string(),
});
export const dashboardsDisplayResponseSchema = z.object({ items: z.array(dashboardListItemSchema) });
export const dashboardV2Schema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  icon: z.string(),
  type: z.string(),
  rows: z.number().int().min(1).max(10),
  columns: z.number().int().min(1).max(5),
  positionedWidgets: z.array(positionedWidgetSchema).max(20),
  calculatedWidgets: z.array(displayWidgetSchema),
});
export const dashboardsV2ResponseSchema = z.object({
  items: z.array(dashboardV2Schema),
  page: z.number().int().min(1),
  pageSize: z.number().int().min(1),
  totalCount: z.number().int().min(0),
  canManage: z.boolean(),
  isOwner: z.boolean(),
});
export const dashboardDetailsSchema = dashboardListItemSchema.extend({ configuration: gridConfigurationSchema });
export const displayDashboardSchema = z.object({
  type: z.string(),
  configuration: gridConfigurationSchema.extend({ calculatedWidgets: z.array(displayWidgetSchema) }),
});
export const updateDashboardRequestSchema = z.object({ name: dashboardNameSchema, icon: dashboardIconSchema });
export const setWidgetOnDashboardRequestSchema = positionedWidgetSchema;

export type CreateDashboardRequest = z.infer<typeof createDashboardRequestSchema>;
export type DashboardListItem = z.infer<typeof dashboardListItemSchema>;
export type DashboardV2 = z.infer<typeof dashboardV2Schema>;
export type DashboardsV2Response = z.infer<typeof dashboardsV2ResponseSchema>;
export type DashboardDetails = z.infer<typeof dashboardDetailsSchema>;
export type DisplayDashboard = z.infer<typeof displayDashboardSchema>;
export type PositionedWidget = z.infer<typeof positionedWidgetSchema>;
