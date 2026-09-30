import useSWR from 'swr';
import { z } from 'zod';
import { apiClient } from '@/lib/api/api-client';
import type { ApiError } from '@/lib/api/errors';
import { devicePresenceSchema } from '@/lib/schemas/dashboard-devices';
import { useAuthStore } from '@/stores/auth';

const deviceDisplaySchema = z.object({ presence: devicePresenceSchema.nullish() });

export function useDevicePresence(deviceId: string) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const url = isAuthenticated && deviceId ? `/api/v1/devices/${deviceId}/display` : null;
  const { data, error, isLoading, mutate } = useSWR<z.infer<typeof deviceDisplaySchema>, ApiError>(
    url,
    (fetchUrl: string) => apiClient.get(fetchUrl, deviceDisplaySchema),
    { revalidateOnFocus: true, revalidateOnReconnect: true, shouldRetryOnError: false },
  );
  return { presence: data?.presence, error, isLoading, refresh: mutate };
}
