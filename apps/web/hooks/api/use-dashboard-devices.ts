import useSWR from 'swr';
import { apiClient } from '@/lib/api/api-client';
import { ApiError } from '@/lib/api/errors';
import { type DashboardDevicesResponse, dashboardDevicesResponseSchema } from '@/lib/schemas/dashboard-devices';
import { useAuthStore } from '@/stores/auth';

export interface UseDashboardDevicesOptions {
  homeId?: string | null;
  page?: number;
  size?: number;
  roomId?: string | null;
  enabled?: boolean;
}

export function useDashboardDevices({
  homeId,
  page = 1,
  size = 24,
  roomId,
  enabled = true,
}: UseDashboardDevicesOptions) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const queryParams = new URLSearchParams();
  if (homeId) queryParams.set('homeId', homeId);
  queryParams.set('page', page.toString());
  queryParams.set('size', size.toString());
  if (roomId) queryParams.set('roomId', roomId);

  const isEnabled = isAuthenticated && Boolean(homeId) && enabled;
  const url = isEnabled ? `/api/v2/devices/display?${queryParams.toString()}` : null;

  const { data, error, mutate } = useSWR<DashboardDevicesResponse, ApiError>(
    url,
    (fetchUrl: string) => apiClient.get(fetchUrl, dashboardDevicesResponseSchema),
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      shouldRetryOnError: false,
    },
  );

  const isPending = data === undefined && error === undefined && Boolean(url);

  return {
    devices: data,
    isLoading: isPending,
    error,
    refresh: mutate,
  };
}
