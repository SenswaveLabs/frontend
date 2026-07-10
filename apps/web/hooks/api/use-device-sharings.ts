import { useState } from 'react';
import useSWR, { mutate as globalMutate } from 'swr';
import { z } from 'zod';
import { apiClient } from '@/lib/api/api-client';
import { ApiError } from '@/lib/api/errors';
import {
  deviceSharingsResponseSchema,
  type SetDeviceSharingRequest,
  setDeviceSharingRequestSchema,
} from '@/lib/schemas/device-sharings';
import { useAuthStore } from '@/stores/auth';

const prefix = '/api/v1/devices/sharings';
const voidSchema = z.union([z.object({}).loose(), z.void(), z.null(), z.undefined(), z.unknown()]);

export function refreshDeviceSharings(deviceId: string) {
  void globalMutate((key) => typeof key === 'string' && key.startsWith(prefix) && key.includes(deviceId));
}

export function useDeviceSharings(deviceId?: string | null, enabled = false) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const url = isAuthenticated && enabled && deviceId ? `${prefix}?deviceId=${encodeURIComponent(deviceId)}` : null;
  const { data, error, mutate } = useSWR(
    url,
    (fetchUrl: string) => apiClient.get(fetchUrl, deviceSharingsResponseSchema),
    { revalidateOnFocus: false, revalidateOnReconnect: false, shouldRetryOnError: false },
  );
  return {
    sharings: data?.items ?? [],
    isLoading: data === undefined && error === undefined && Boolean(url),
    error: error as ApiError | undefined,
    refresh: mutate,
  };
}

export function useDeviceSharingMutations(deviceId: string) {
  const [isSaving, setIsSaving] = useState(false);
  const invalidate = () => {
    refreshDeviceSharings(deviceId);
    void globalMutate(
      (key) =>
        typeof key === 'string' &&
        (key.startsWith('/api/v1/devices?') ||
          key.startsWith('/api/v2/devices/display?') ||
          key === `/api/v2/devices/${deviceId}` ||
          key.includes(`deviceId=${encodeURIComponent(deviceId)}`)),
    );
  };
  const setSharing = async (request: SetDeviceSharingRequest) => {
    setIsSaving(true);
    try {
      await apiClient.put(prefix, setDeviceSharingRequestSchema, request, voidSchema);
      invalidate();
    } finally {
      setIsSaving(false);
    }
  };
  const deleteSharing = async (sharingId: string) => {
    setIsSaving(true);
    try {
      await apiClient.delete(`${prefix}/${sharingId}`, voidSchema);
      invalidate();
    } finally {
      setIsSaving(false);
    }
  };
  return { setSharing, deleteSharing, isSaving };
}
