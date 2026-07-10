import { z } from 'zod';

export const deviceTileConfigurationSchema = z
  .object({
    unit: z.string().nullable().optional(),
  })
  .passthrough()
  .nullable()
  .optional();

export const rawDeviceTileSchema = z
  .object({
    type: z.unknown().optional(),
    value: z.unknown().optional(),
    configuration: z.unknown().optional(),
  })
  .passthrough()
  .nullable()
  .optional();

export const deviceTileSchema = z.preprocess(
  (val) => {
    if (!val || typeof val !== 'object') {
      return {
        type: 'Invalid',
        value: null,
        configuration: null,
      };
    }

    const raw = val as Record<string, unknown>;
    const rawType = typeof raw.type === 'string' ? raw.type.trim() : '';
    const type = rawType.length > 0 ? rawType : 'Invalid';

    let configuration: Record<string, unknown> | null = null;
    if (raw.configuration && typeof raw.configuration === 'object') {
      configuration = raw.configuration as Record<string, unknown>;
    }

    return {
      type,
      value: raw.value ?? null,
      configuration,
    };
  },
  z.object({
    type: z.string(),
    value: z.unknown().optional().nullable(),
    configuration: deviceTileConfigurationSchema,
  }),
);

export const devicePresenceSchema = z.object({
  type: z.string(),
  value: z.union([z.boolean(), z.number(), z.string(), z.null(), z.undefined()]).optional().nullable(),
  lastSeenAtUtc: z.string().nullable().optional(),
});

export const dashboardDeviceItemSchema = z.object({
  id: z.string(),
  homeId: z.string(),
  homeName: z.string().default(''),
  roomId: z.string().nullable().optional(),
  name: z.string(),
  icon: z.string().nullable().optional().default('bulb-outline'),
  tile: deviceTileSchema,
  presence: devicePresenceSchema,
  createdAtUtc: z.string(),
  updatedAtUtc: z.string(),
  canAct: z.boolean().default(false),
  canManage: z.boolean().default(false),
  isOwner: z.boolean().default(false),
});

export const dashboardDevicesResponseSchema = z.object({
  items: z.array(dashboardDeviceItemSchema),
  page: z.number().default(1),
  pageSize: z.number().default(24),
  totalCount: z.number().default(0),
  canCreate: z.boolean().default(false),
});

export const deviceTileActionRequestSchema = z.object({
  value: z.union([z.boolean(), z.number(), z.string(), z.record(z.string(), z.unknown())]),
});

export type DeviceTileConfiguration = z.infer<typeof deviceTileConfigurationSchema>;
export type DeviceTile = z.infer<typeof deviceTileSchema>;
export type DevicePresence = z.infer<typeof devicePresenceSchema>;
export type DashboardDeviceItem = z.infer<typeof dashboardDeviceItemSchema>;
export type DashboardDevicesResponse = z.infer<typeof dashboardDevicesResponseSchema>;
export type DeviceTileActionRequest = z.infer<typeof deviceTileActionRequestSchema>;
