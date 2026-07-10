import { z } from 'zod';

export const ErrorType = {
  Failure: 0,
  Unexpected: 1,
  Validation: 2,
  Conflict: 3,
  NotFound: 4,
  Unauthorized: 5,
  Forbidden: 6,
} as const;

export type ErrorType = (typeof ErrorType)[keyof typeof ErrorType];

export const domainErrorItemSchema = z.object({
  code: z.string(),
  type: z.number(),
  description: z.string().optional(),
});

export type DomainErrorItem = z.infer<typeof domainErrorItemSchema>;

export const domainProblemDetailsSchema = z.object({
  type: z.string().optional(),
  title: z.string().optional(),
  status: z.number().optional(),
  detail: z.string().optional(),
  instance: z.string().optional(),
  traceId: z.string().optional(),
  errors: z.array(domainErrorItemSchema),
});

export type DomainProblemDetails = z.infer<typeof domainProblemDetailsSchema>;

export const validationProblemDetailsSchema = z.object({
  type: z.string().optional(),
  title: z.string().optional(),
  status: z.number().optional(),
  detail: z.string().optional(),
  instance: z.string().optional(),
  traceId: z.string().optional(),
  errors: z.record(z.string(), z.array(z.string())),
});

export type ValidationProblemDetails = z.infer<typeof validationProblemDetailsSchema>;

export const standardProblemDetailsSchema = z.object({
  type: z.string().optional(),
  title: z.string().optional(),
  status: z.number().optional(),
  detail: z.string().optional(),
  instance: z.string().optional(),
  traceId: z.string().optional(),
});

export type StandardProblemDetails = z.infer<typeof standardProblemDetailsSchema>;

export const consentMiddlewareErrorSchema = z.object({
  statusCode: z.number().optional(),
  title: z.string().optional(),
  type: z.string().optional(),
  errors: z.array(domainErrorItemSchema).optional(),
  traceId: z.string().optional(),
});

export type ConsentMiddlewareError = z.infer<typeof consentMiddlewareErrorSchema>;

export const apiErrorPayloadSchema = z.union([
  domainProblemDetailsSchema,
  validationProblemDetailsSchema,
  standardProblemDetailsSchema,
  consentMiddlewareErrorSchema,
]);

export type ApiErrorPayload = z.infer<typeof apiErrorPayloadSchema>;

export function extractApiErrorMessages(data: unknown): string[] {
  if (!data || typeof data !== 'object') {
    return [];
  }

  const record = data as Record<string, unknown>;

  // 1. Wszystkie domenowe errors[].description
  if (Array.isArray(record.errors)) {
    const descriptions: string[] = [];
    for (const item of record.errors) {
      if (item && typeof item === 'object' && 'description' in item) {
        const desc = (item as { description?: unknown }).description;
        if (typeof desc === 'string' && desc.trim().length > 0) {
          descriptions.push(desc);
        }
      }
    }
    if (descriptions.length > 0) {
      return descriptions;
    }
  }

  // 2. Wszystkie wartości walidacyjnego errors (Record<string, string[]>)
  if (record.errors && typeof record.errors === 'object' && !Array.isArray(record.errors)) {
    const valMessages: string[] = [];
    for (const key of Object.keys(record.errors)) {
      const val = (record.errors as Record<string, unknown>)[key];
      if (Array.isArray(val)) {
        for (const msg of val) {
          if (typeof msg === 'string' && msg.trim().length > 0) {
            valMessages.push(msg);
          }
        }
      } else if (typeof val === 'string' && val.trim().length > 0) {
        valMessages.push(val);
      }
    }
    if (valMessages.length > 0) {
      return valMessages;
    }
  }

  // 3. detail
  if (typeof record.detail === 'string' && record.detail.trim().length > 0) {
    return [record.detail];
  }

  // 4. title
  if (typeof record.title === 'string' && record.title.trim().length > 0) {
    return [record.title];
  }

  return [];
}
