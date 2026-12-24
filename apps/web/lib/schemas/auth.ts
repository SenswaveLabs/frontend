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

export const newPasswordSchema = z
  .string()
  .min(10, 'Password must be at least 10 characters long')
  .regex(/[a-z]/, 'Add a lowercase letter')
  .regex(/[A-Z]/, 'Add an uppercase letter')
  .regex(/[0-9]/, 'Add a number')
  .regex(/[^A-Za-z0-9]/, 'Add a special character');

export const forgotPasswordRequestSchema = z.object({
  email: z.email('Invalid email address'),
});

export type ForgotPasswordRequest = z.infer<typeof forgotPasswordRequestSchema>;

export const resetPasswordRequestSchema = z.object({
  email: z.email('Invalid email address'),
  resetCode: z.string().min(1),
  newPassword: newPasswordSchema,
});

export type ResetPasswordRequest = z.infer<typeof resetPasswordRequestSchema>;

const resetLinkSchema = z.object({
  email: z.email(),
  code: z.string().min(1),
});

export type ResetLink = z.infer<typeof resetLinkSchema>;

export function parseResetLink(hash: string): ResetLink | null {
  const params = new URLSearchParams(hash.slice(1));
  const result = resetLinkSchema.safeParse({ email: params.get('email'), code: params.get('code') });

  return result.success ? result.data : null;
}
