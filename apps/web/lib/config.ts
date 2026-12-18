import { validateConfig } from '@workspace/utils/config';
import { z } from 'zod';

const schema = z.object({
  NEXT_PUBLIC_API_URL: z.url(),
  NEXT_PUBLIC_GOOGLE_CLIENT_ID: z.string(),
});

type PublicConfig = z.infer<typeof schema>;

declare global {
  interface Window {
    senswaveConfig?: PublicConfig;
  }
}

function getPublicConfig(): PublicConfig {
  const runtimeEnv = typeof window === 'undefined' ? process.env : window.senswaveConfig;
  return validateConfig(schema, runtimeEnv);
}

export function getRuntimeConfigScript(): string {
  const configJson = JSON.stringify(getPublicConfig()).replaceAll('<', '\\u003c');
  return `window.senswaveConfig=${configJson};`;
}

export const config = {
  get apiUrl() {
    return getPublicConfig().NEXT_PUBLIC_API_URL;
  },
  get googleClientId() {
    return getPublicConfig().NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  },
};
