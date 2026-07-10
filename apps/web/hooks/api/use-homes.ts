import { useState } from 'react';
import useSWR, { mutate as globalMutate } from 'swr';
import { z } from 'zod';
import { apiClient } from '@/lib/api/api-client';
import { ApiError } from '@/lib/api/errors';
import {
  CreateHomeRequest,
  createHomeRequestSchema,
  GetHomesResponse,
  getHomesResponseSchema,
  HomeCreatedResponse,
  HomeDto,
  homeCreatedResponseSchema,
  homeDtoSchema,
  UpdateHomeRequest,
  updateHomeRequestSchema,
} from '@/lib/schemas/homes';
import { useAuthStore } from '@/stores/auth';

interface UseHomesOptions {
  page: number;
  size: number;
  enabled?: boolean;
}

export function useHomes({ page, size, enabled = true }: UseHomesOptions) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const url = `/api/v2/homes?page=${page}&size=${size}`;

  const { data, error, mutate } = useSWR<GetHomesResponse, ApiError>(
    isAuthenticated && enabled ? url : null,
    (fetchUrl: string) => apiClient.get(fetchUrl, getHomesResponseSchema),
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      shouldRetryOnError: false,
    },
  );

  const isPending = enabled && data === undefined && error === undefined;

  return {
    homes: data,
    isLoading: isPending,
    error,
    refresh: mutate,
  };
}

export function useHome(id: string) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const url = id ? `/api/v1/homes/${id}` : null;

  const { data, error, mutate } = useSWR<HomeDto, ApiError>(
    isAuthenticated && id ? url : null,
    (fetchUrl: string) => apiClient.get(fetchUrl, homeDtoSchema),
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      shouldRetryOnError: false,
    },
  );

  return {
    home: data,
    isLoading: data === undefined && error === undefined && Boolean(id),
    error,
    refresh: mutate,
  };
}

export function useCreateHome() {
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const createHome = async (data: CreateHomeRequest): Promise<HomeCreatedResponse> => {
    setIsCreating(true);
    setError(null);
    try {
      const result = await apiClient.post('/api/v1/homes', createHomeRequestSchema, data, homeCreatedResponseSchema);
      void globalMutate((key) => typeof key === 'string' && key.startsWith('/api/v2/homes'));
      return result;
    } catch (err) {
      const apiErr =
        err instanceof ApiError ? err : new ApiError(0, err instanceof Error ? err.message : 'Failed to create home');
      setError(apiErr);
      throw apiErr;
    } finally {
      setIsCreating(false);
    }
  };

  return {
    createHome,
    isCreating,
    error,
  };
}

export function useUpdateHome(homeId: string) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const voidSchema = z.union([z.object({}).loose(), z.void(), z.null(), z.undefined(), z.unknown()]);

  const updateHome = async (data: UpdateHomeRequest): Promise<void> => {
    setIsUpdating(true);
    setError(null);
    try {
      await apiClient.patch(`/api/v1/homes/${homeId}`, updateHomeRequestSchema, data, voidSchema);
      void globalMutate((key) => typeof key === 'string' && key.startsWith('/api/v2/homes'));
      void globalMutate(`/api/v1/homes/${homeId}`);
    } catch (err) {
      const apiErr =
        err instanceof ApiError ? err : new ApiError(0, err instanceof Error ? err.message : 'Failed to update home');
      setError(apiErr);
      throw apiErr;
    } finally {
      setIsUpdating(false);
    }
  };

  return {
    updateHome,
    isUpdating,
    error,
  };
}

export function useDeleteHome(homeId?: string) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const voidSchema = z.union([z.object({}).loose(), z.void(), z.null(), z.undefined(), z.unknown()]);

  const deleteHome = async (targetHomeId?: string): Promise<void> => {
    const idToDelete = targetHomeId ?? homeId;
    if (!idToDelete) {
      throw new Error('Home ID is required for deletion');
    }

    setIsDeleting(true);
    setError(null);
    try {
      await apiClient.delete(`/api/v1/homes/${idToDelete}`, voidSchema);
      void globalMutate((key) => typeof key === 'string' && key.startsWith('/api/v2/homes'));
      void globalMutate(`/api/v1/homes/${idToDelete}`, null, false);
    } catch (err) {
      const apiErr =
        err instanceof ApiError ? err : new ApiError(0, err instanceof Error ? err.message : 'Failed to delete home');
      setError(apiErr);
      throw apiErr;
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    deleteHome,
    isDeleting,
    error,
  };
}
