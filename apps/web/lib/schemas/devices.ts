import { z } from 'zod';

const FORBIDDEN_DEVICE_NAME_CHARS_REGEX = /[:;'"`]/;

export const deviceNameSchema = z
  .string()
  .transform((val) => val.trim())
  .pipe(
    z
      .string()
      .min(3, 'Device name must be at least 3 characters long.')
      .max(64, 'Device name must be at most 64 characters long.')
      .refine(
        (val) => !FORBIDDEN_DEVICE_NAME_CHARS_REGEX.test(val),
        'Device name cannot contain special characters: : ; \' " `',
      ),
  );

export const deviceIconSchema = z.string().max(128, 'Icon name must be at most 128 characters long.');

export const deviceRoomSchema = z.object({
  id: z.string(),
  name: z.string(),
});

export const deviceListHomeSchema = z.object({
  id: z.string(),
  name: z.string(),
  icon: z.string(),
});

export const deviceListItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  icon: z.string(),
  createdAtUtc: z.string(),
  updatedAtUtc: z.string(),
  // API v2 added this field for dashboard runtimes. Until every deployed API
  // provides it, the secure default keeps controls disabled.
  canAct: z.boolean().default(false),
  canManage: z.boolean(),
  isOwner: z.boolean(),
  room: deviceRoomSchema.nullable(),
  home: deviceListHomeSchema,
});

export const getDevicesResponseSchema = z.object({
  items: z.array(deviceListItemSchema),
  page: z.number(),
  pageSize: z.number(),
  totalCount: z.number(),
  canCreate: z.boolean(),
});

export const deviceDetailsSchema = z.object({
  id: z.string(),
  name: z.string(),
  icon: z.string(),
  room: deviceRoomSchema.nullable(),
  home: deviceListHomeSchema.extend({
    isOwner: z.boolean(),
    canManage: z.boolean(),
  }),
  createdAtUtc: z.string(),
  updatedAtUtc: z.string(),
  canAct: z.boolean().default(false),
  canManage: z.boolean(),
  isOwner: z.boolean(),
});

export const createDeviceRequestSchema = z.object({
  homeId: z.string().min(1, 'Home ID is required.'),
  roomId: z.string().nullable().optional(),
  name: deviceNameSchema,
  icon: deviceIconSchema.min(1, 'Icon is required.').default('bulb-outline'),
});

export const updateDeviceRequestSchema = z.object({
  name: deviceNameSchema.optional(),
  icon: deviceIconSchema.nullable().optional(),
  roomId: z.string().nullable().optional(),
});

export const deviceCreatedResponseSchema = z.union([
  z.object({ id: z.string() }),
  z
    .object({})
    .loose()
    .transform(() => ({ id: '' })),
]);

export type DeviceRoom = z.infer<typeof deviceRoomSchema>;
export type DeviceListHome = z.infer<typeof deviceListHomeSchema>;
export type DeviceListItem = z.infer<typeof deviceListItemSchema>;
export type GetDevicesResponse = z.infer<typeof getDevicesResponseSchema>;
export type DeviceDetails = z.infer<typeof deviceDetailsSchema>;
export type CreateDeviceRequest = z.infer<typeof createDeviceRequestSchema>;
export type UpdateDeviceRequest = z.infer<typeof updateDeviceRequestSchema>;
export type DeviceCreatedResponse = z.infer<typeof deviceCreatedResponseSchema>;
