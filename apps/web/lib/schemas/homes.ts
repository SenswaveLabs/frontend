import { z } from 'zod';
import { mapBackendStateToClientStatus } from './data-sources';

import { managementPermissionsSchema } from './permissions';
import { roomDtoSchema } from './rooms';

export const locationDtoSchema = z.object({
  latitude: z.number().nullable().optional(),
  longitude: z.number().nullable().optional(),
  address: z.string().nullable().optional(),
});

export const homeDataSourceDtoSchema = z.object({
  id: z.string().optional(),
  name: z.string().nullable().optional(),
});

/**
 * `state` is the general state of all data sources of the home.
 * `status` is null when the backend does not know the state, which it sends as `Empty`.
 */
export const homeDataSourceStateSchema = z
  .object({
    state: z.string().nullable().optional(),
  })
  .transform((data) => ({
    status: data.state && data.state !== 'Empty' ? mapBackendStateToClientStatus(data.state) : null,
  }));

export const homeRoomDtoSchema = roomDtoSchema;

export const homeDtoSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    icon: z.string().nullable().optional(),
    // `v1/homes` sends flat flags, `v2/homes` sends a permissions object.
    isOwner: z.boolean().optional(),
    canManage: z.boolean().optional(),
    permissions: managementPermissionsSchema.optional(),
    dataSources: z.array(homeDataSourceDtoSchema).default([]),
    location: locationDtoSchema.nullable().optional(),
    rooms: z.array(roomDtoSchema).nullable().optional(),
  })
  .transform((data) => ({
    id: data.id,
    name: data.name,
    icon: data.icon ?? null,
    isOwner: data.permissions?.owns ?? data.isOwner ?? false,
    canManage: data.permissions?.manages ?? data.canManage ?? data.isOwner ?? false,
    // The backend sends a list, but a home has at most one data source today.
    dataSource: data.dataSources[0]
      ? {
          id: data.dataSources[0].id,
          name: data.dataSources[0].name ?? '',
        }
      : null,
    location: data.location ?? null,
    rooms: data.rooms ?? [],
  }));

export const getHomesResponseSchema = z.union([
  z.object({
    items: z.array(homeDtoSchema),
    totalCount: z.number().optional(),
    page: z.number().optional(),
    pageSize: z.number().optional(),
  }),
  z.array(homeDtoSchema).transform((items) => ({ items })),
]);

export const createHomeRequestSchema = z.object({
  name: z.string().min(1, 'Home name is required.').max(100, 'Home name must be at most 100 characters long.'),
  icon: z.string().min(1, 'Icon is required.'),
  dataSourceId: z.string().nullable().optional(),
  latitude: z.coerce
    .number({ message: 'Latitude must be a valid number.' })
    .min(-90, 'Latitude must be between -90 and 90.')
    .max(90, 'Latitude must be between -90 and 90.')
    .nullable()
    .optional(),
  longitude: z.coerce
    .number({ message: 'Longitude must be a valid number.' })
    .min(-180, 'Longitude must be between -180 and 180.')
    .max(180, 'Longitude must be between -180 and 180.')
    .nullable()
    .optional(),
});

export const updateHomeRequestSchema = z.object({
  name: z
    .string()
    .min(1, 'Home name is required.')
    .max(100, 'Home name must be at most 100 characters long.')
    .optional(),
  icon: z.string().nullable().optional(),
  dataSourceId: z.string().nullable().optional(),
  latitude: z.coerce
    .number({ message: 'Latitude must be a valid number.' })
    .min(-90, 'Latitude must be between -90 and 90.')
    .max(90, 'Latitude must be between -90 and 90.')
    .nullable()
    .optional(),
  longitude: z.coerce
    .number({ message: 'Longitude must be a valid number.' })
    .min(-180, 'Longitude must be between -180 and 180.')
    .max(180, 'Longitude must be between -180 and 180.')
    .nullable()
    .optional(),
});

export const homeCreatedResponseSchema = z.union([
  z.object({ id: z.string() }),
  z
    .object({})
    .loose()
    .transform(() => ({ id: '' })),
]);

export const currentHomeIdResponseSchema = z.object({
  id: z.string(),
});

export type LocationDto = z.infer<typeof locationDtoSchema>;
export type HomeDataSourceDto = z.infer<typeof homeDataSourceDtoSchema>;
export type HomeDataSourceState = z.infer<typeof homeDataSourceStateSchema>;
export type HomeRoomDto = z.infer<typeof homeRoomDtoSchema>;
export type HomeDto = z.infer<typeof homeDtoSchema>;
export type HomeV2Dto = HomeDto;
export type GetHomesResponse = z.infer<typeof getHomesResponseSchema>;
export type CreateHomeRequest = z.infer<typeof createHomeRequestSchema>;
export type UpdateHomeRequest = z.infer<typeof updateHomeRequestSchema>;
export type HomeCreatedResponse = z.infer<typeof homeCreatedResponseSchema>;
export type CurrentHomeIdResponse = z.infer<typeof currentHomeIdResponseSchema>;
