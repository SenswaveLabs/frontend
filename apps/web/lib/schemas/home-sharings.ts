import { z } from 'zod';

export const homeSharingTypeSchema = z.enum(['Display', 'Manage']);
export type HomeSharingType = z.infer<typeof homeSharingTypeSchema>;

export const homeSharingDtoSchema = z.object({
  sharingId: z.string(),
  friendEmail: z.string(),
  sharingType: homeSharingTypeSchema,
});

export type HomeSharingDto = z.infer<typeof homeSharingDtoSchema>;

export const getHomeSharingsResponseSchema = z.union([
  z.object({
    items: z.array(homeSharingDtoSchema),
  }),
  z.array(homeSharingDtoSchema).transform((items) => ({ items })),
]);

export type GetHomeSharingsResponse = z.infer<typeof getHomeSharingsResponseSchema>;

export const createHomeSharingRequestSchema = z.object({
  homeId: z.string().min(1, 'Home ID is required.'),
  friendEmail: z.string().email('Please enter a valid email address.'),
  sharingType: homeSharingTypeSchema,
});

export type CreateHomeSharingRequest = z.infer<typeof createHomeSharingRequestSchema>;

export const createHomeSharingResponseSchema = z.object({
  invitationId: z.string(),
  password: z.string(),
  createdUtc: z.string(),
  expiresAtUtc: z.string(),
});

export type CreateHomeSharingResponse = z.infer<typeof createHomeSharingResponseSchema>;

const INVITE_CODE_REGEX = /^[A-Z0-9]{8}$/;

export const acceptHomeSharingRequestSchema = z.object({
  password: z
    .string()
    .transform((val) => val.trim().toUpperCase())
    .refine((val) => INVITE_CODE_REGEX.test(val), {
      message: 'Invitation code must be 8 alphanumeric characters.',
    }),
});

export type AcceptHomeSharingRequest = z.infer<typeof acceptHomeSharingRequestSchema>;
