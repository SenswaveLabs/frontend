import { z } from 'zod';

export const userSchema = z.object({
  id: z.string(),
  email: z.string(),
  theme: z.string(),
  language: z.string(),
  hasActiveConsent: z.boolean(),
});

export type User = z.infer<typeof userSchema>;
