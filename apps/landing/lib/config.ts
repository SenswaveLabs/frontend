import { validateConfig } from '@workspace/utils/config';
import { z } from 'zod';

const schema = z.object({
  NEXT_PUBLIC_API_URL: z.url(),
  NEXT_PUBLIC_WEB_APP_URL: z.url(),
});

const env = validateConfig(schema, {
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_WEB_APP_URL: process.env.NEXT_PUBLIC_WEB_APP_URL,
});

export const config = {
  apiUrl: env.NEXT_PUBLIC_API_URL,
  webAppUrl: env.NEXT_PUBLIC_WEB_APP_URL,
};
