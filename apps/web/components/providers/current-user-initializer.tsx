'use client';

import { useCurrentUser } from '@/hooks/api/use-user';

export function CurrentUserInitializer() {
  useCurrentUser();
  return null;
}
