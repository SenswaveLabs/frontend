import { z } from 'zod';

export const deviceSharingTypeSchema = z.enum(['Display', 'Action', 'Manage']);
export const deviceSharingSchema = z.object({
  sharingId: z.string().uuid().nullable(),
  friendEmail: z.string().email(),
  sharingType: deviceSharingTypeSchema,
});
export const deviceSharingsResponseSchema = z.object({ items: z.array(deviceSharingSchema) });
export const setDeviceSharingRequestSchema = z.object({
  deviceId: z.string().uuid(),
  friendEmail: z.string().email(),
  sharingType: deviceSharingTypeSchema,
});

export type DeviceSharing = z.infer<typeof deviceSharingSchema>;
export type DeviceSharingType = z.infer<typeof deviceSharingTypeSchema>;
export type SetDeviceSharingRequest = z.infer<typeof setDeviceSharingRequestSchema>;
