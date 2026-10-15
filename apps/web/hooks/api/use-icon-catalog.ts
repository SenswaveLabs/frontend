import { useMemo } from 'react';
import useSWR, { mutate as globalMutate } from 'swr';
import { apiClient } from '@/lib/api/api-client';
import { config } from '@/lib/config';
import type { IconResource } from '@/lib/icons';
import { type IconCatalogEntry, iconCatalogSchema } from '@/lib/schemas/icons';
import { useAuthStore } from '@/stores/auth';

export function useIconCatalog(resource: IconResource, enabled = true) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const userId = useAuthStore((state) => state.user.id);
  const url = `/api/v1/${resource}/icons`;
  const key = isAuthenticated && userId && enabled ? [url, config.apiUrl, userId] : null;

  const { data, error, mutate, isValidating } = useSWR<IconCatalogEntry[], Error>(
    key,
    ([path]: [string, string, string]) => apiClient.get(path, iconCatalogSchema),
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      shouldRetryOnError: false,
    },
  );
  const metadata = error ? undefined : data;
  const icons = useMemo(() => metadata?.map(({ key }) => key), [metadata]);

  return {
    icons,
    metadata,
    isLoading: enabled && data === undefined && error === undefined,
    isRefreshing: isValidating,
    error,
    refresh: mutate,
  };
}

export function refreshIconCatalogs() {
  const { user, isAuthenticated } = useAuthStore.getState();
  if (!isAuthenticated || !user.id) return Promise.resolve();

  const backend = config.apiUrl;
  return globalMutate(
    (key) =>
      Array.isArray(key) &&
      (key[0] === '/api/v1/homes/icons' || key[0] === '/api/v1/devices/icons') &&
      key[1] === backend &&
      key[2] === user.id,
  );
}
