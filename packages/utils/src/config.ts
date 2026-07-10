import { z } from 'zod';

export function validateConfig<TSchema extends z.ZodObject>(
  schema: TSchema,
  runtimeEnv?: Record<string, unknown>,
): z.infer<TSchema> {
  const envSource = runtimeEnv || (typeof window === 'undefined' ? process.env : {});
  const result = schema.safeParse(envSource);

  if (!result.success) {
    if (typeof process !== 'undefined' && process.env.NEXT_PHASE === 'phase-production-build') {
      console.warn('Environment validation failed during build phase (ignored):', z.treeifyError(result.error));
      return envSource as z.infer<TSchema>;
    }

    const errorMessage = z.treeifyError(result.error);

    console.error(`Invalid environment variables:\n${errorMessage}`);
    throw new Error(`Environment validation failed:\n${errorMessage}`);
  }

  return result.data;
}
