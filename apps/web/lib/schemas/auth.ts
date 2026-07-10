import { z } from 'zod';

export const loginRequestSchema = z.object({
  email: z.email('Invalid email address'),
  password: z.string().min(10, 'Password must be at least 10 characters long'),
  twoFactorCode: z.string().nullable().optional(),
  twoFactorRecoveryCode: z.string().nullable().optional(),
});

export type LoginRequest = z.infer<typeof loginRequestSchema>;

export const loginResponseSchema = z.object({
  tokenType: z.string(),
  accessToken: z.string(),
  expiresIn: z.number(),
  refreshToken: z.string(),
});

export type LoginResponse = z.infer<typeof loginResponseSchema>;

export const authTokenSchema = z.object({
  access: z.string(),
  refresh: z.string(),
});

export type AuthToken = z.infer<typeof authTokenSchema>;

export const registerRequestSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(10, 'Password must be at least 10 characters long'),
  source: z.literal('web'),
});

export type RegisterRequest = z.infer<typeof registerRequestSchema>;
