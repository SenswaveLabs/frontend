import { z } from 'zod';

export const privacyPolicySchema = z.object({
  id: z.string(),
  version: z.string(),
  summary: z.string(),
  content: z.string(),
  createdAtUtc: z.string(),
});

export type PrivacyPolicy = z.infer<typeof privacyPolicySchema>;

export const termsAndConditionsSchema = z.object({
  id: z.string(),
  version: z.string(),
  summary: z.string(),
  content: z.string(),
  createdAtUtc: z.string(),
});

export type TermsAndConditions = z.infer<typeof termsAndConditionsSchema>;

export const acceptConsentsRequestSchema = z.object({
  termsAndConditionsId: z.string(),
  privacyPolicyId: z.string(),
});

export type AcceptConsentsRequest = z.infer<typeof acceptConsentsRequestSchema>;
