import { validateConfig } from '@workspace/utils/config';
import { z } from 'zod';

const schema = z.object({
  NEXT_PUBLIC_API_URL: z.url(),
  NEXT_PUBLIC_GOOGLE_CLIENT_ID: z.string(),
});

const env = validateConfig(schema, {
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_GOOGLE_CLIENT_ID: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
});

export const config = {
  apiUrl: env.NEXT_PUBLIC_API_URL,
  googleClientId: env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
};
