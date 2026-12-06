import { useState } from 'react';
import useSWR, { mutate as globalMutate } from 'swr';
import { z } from 'zod';
import { useLiveUpdates } from '@/components/providers/live-updates-provider';
import { apiClient } from '@/lib/api/api-client';
import { ApiError } from '@/lib/api/errors';
import {
  CreateDeviceRequest,
  createDeviceRequestSchema,
  DeviceCreatedResponse,
  DeviceDetails,
  deviceCreatedResponseSchema,
  deviceDetailsSchema,
  GetDevicesResponse,
  getDevicesResponseSchema,
  UpdateDeviceRequest,
  updateDeviceRequestSchema,
} from '@/lib/schemas/devices';
import { useAuthStore } from '@/stores/auth';

const voidSchema = z.union([z.object({}).loose(), z.void(), z.null(), z.undefined(), z.unknown()]);

interface UseDevicesOptions {
  homeId?: string | null;
  page?: number;
  size?: number;
  roomId?: string | null;
}

export function useDevices({ homeId, page = 1, size = 10, roomId }: UseDevicesOptions) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const queryParams = new URLSearchParams();
  if (homeId) queryParams.set('homeId', homeId);
  queryParams.set('page', page.toString());
  queryParams.set('size', size.toString());
  if (roomId) queryParams.set('roomId', roomId);

  // The devices API requires a home; without one there is nothing to fetch.
  const url = isAuthenticated && homeId ? `/api/v1/devices?${queryParams.toString()}` : null;

  const { data, error, mutate } = useSWR<GetDevicesResponse, ApiError>(
    url,
    (fetchUrl: string) => apiClient.get(fetchUrl, getDevicesResponseSchema),
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      shouldRetryOnError: false,
    },
  );

  const isPending = url !== null && data === undefined && error === undefined;

  return {
    devices: data,
    isLoading: isPending,
    error,
    refresh: mutate,
  };
}

export function useDevice(deviceId?: string | null) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const url = isAuthenticated && deviceId ? `/api/v2/devices/${deviceId}` : null;

  const { data, error, mutate } = useSWR<DeviceDetails, ApiError>(
    url,
    (fetchUrl: string) => apiClient.get(fetchUrl, deviceDetailsSchema),
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      shouldRetryOnError: false,
    },
  );

  return {
    device: data,
    isLoading: data === undefined && error === undefined && Boolean(deviceId),
    error,
    refresh: mutate,
  };
}

export function useCreateDevice() {
  const { refreshSubscription } = useLiveUpdates();
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const createDevice = async (data: CreateDeviceRequest): Promise<DeviceCreatedResponse> => {
    setIsCreating(true);
    setError(null);
    try {
      const result = await apiClient.post(
        '/api/v1/devices',
        createDeviceRequestSchema,
        data,
        deviceCreatedResponseSchema,
      );
      void globalMutate((key) => typeof key === 'string' && key.startsWith('/api/v1/devices?'));
      void refreshSubscription();
      return result;
    } catch (err) {
      const apiErr =
        err instanceof ApiError ? err : new ApiError(0, err instanceof Error ? err.message : 'Failed to create device');
      setError(apiErr);
      throw apiErr;
    } finally {
      setIsCreating(false);
    }
  };

  return {
    createDevice,
    isCreating,
    error,
  };
}

export function useUpdateDevice(deviceId: string) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const updateDevice = async (data: UpdateDeviceRequest): Promise<void> => {
    setIsUpdating(true);
    setError(null);
    try {
      await apiClient.patch(`/api/v1/devices/${deviceId}`, updateDeviceRequestSchema, data, voidSchema);
      void globalMutate((key) => typeof key === 'string' && key.startsWith('/api/v1/devices?'));
      void globalMutate(`/api/v2/devices/${deviceId}`);
    } catch (err) {
      const apiErr =
        err instanceof ApiError ? err : new ApiError(0, err instanceof Error ? err.message : 'Failed to update device');
      setError(apiErr);
      throw apiErr;
    } finally {
      setIsUpdating(false);
    }
  };

  return {
    updateDevice,
    isUpdating,
    error,
  };
}

export function useDeleteDevice() {
  const { refreshSubscription } = useLiveUpdates();
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const deleteDevice = async (deviceId: string): Promise<void> => {
    if (!deviceId) {
      throw new Error('Device ID is required for deletion');
    }

    setIsDeleting(true);
    setError(null);
    try {
      await apiClient.delete(`/api/v1/devices/${deviceId}`, voidSchema);
      void globalMutate((key) => typeof key === 'string' && key.startsWith('/api/v1/devices?'));
      void globalMutate(`/api/v2/devices/${deviceId}`, null, false);
      void refreshSubscription();
    } catch (err) {
      const apiErr =
        err instanceof ApiError ? err : new ApiError(0, err instanceof Error ? err.message : 'Failed to delete device');
      setError(apiErr);
      throw apiErr;
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    deleteDevice,
    isDeleting,
    error,
  };
}
