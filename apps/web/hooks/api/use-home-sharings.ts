import { useState } from 'react';
import useSWR, { mutate as globalMutate } from 'swr';
import { z } from 'zod';
import { apiClient } from '@/lib/api/api-client';
import { ApiError } from '@/lib/api/errors';
import {
  acceptHomeSharingRequestSchema,
  CreateHomeSharingRequest,
  CreateHomeSharingResponse,
  createHomeSharingRequestSchema,
  createHomeSharingResponseSchema,
  GetHomeSharingsResponse,
  getHomeSharingsResponseSchema,
} from '@/lib/schemas/home-sharings';
import { useAuthStore } from '@/stores/auth';

const voidSchema = z.union([z.object({}).loose(), z.void(), z.null(), z.undefined(), z.unknown()]);

export function useHomeSharings(homeId: string, enabled = true) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const url = homeId ? `/api/v1/homes/sharings?homeId=${homeId}` : null;

  const { data, error, mutate } = useSWR<GetHomeSharingsResponse, ApiError>(
    isAuthenticated && enabled && homeId ? url : null,
    (fetchUrl: string) => apiClient.get(fetchUrl, getHomeSharingsResponseSchema),
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      shouldRetryOnError: false,
    },
  );

  const isPending = data === undefined && error === undefined && Boolean(homeId) && enabled;

  return {
    sharings: data?.items ?? [],
    isLoading: isPending,
    error,
    refresh: mutate,
  };
}

export function useCreateHomeSharing() {
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const createSharing = async (data: CreateHomeSharingRequest): Promise<CreateHomeSharingResponse> => {
    setIsCreating(true);
    setError(null);
    try {
      const result = await apiClient.post(
        '/api/v1/homes/sharings',
        createHomeSharingRequestSchema,
        data,
        createHomeSharingResponseSchema,
      );
      void globalMutate((key) => typeof key === 'string' && key.startsWith('/api/v1/homes/sharings'));
      return result;
    } catch (err) {
      const apiErr =
        err instanceof ApiError ? err : new ApiError(0, err instanceof Error ? err.message : 'Failed to invite user');
      setError(apiErr);
      throw apiErr;
    } finally {
      setIsCreating(false);
    }
  };

  return {
    createSharing,
    isCreating,
    error,
  };
}

export function useAcceptHomeSharing() {
  const [isAccepting, setIsAccepting] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const acceptSharing = async (password: string): Promise<void> => {
    setIsAccepting(true);
    setError(null);
    try {
      await apiClient.put('/api/v1/homes/sharings', acceptHomeSharingRequestSchema, { password }, voidSchema);
      void globalMutate((key) => typeof key === 'string' && key.startsWith('/api/v2/homes'));
    } catch (err) {
      const apiErr =
        err instanceof ApiError ? err : new ApiError(0, err instanceof Error ? err.message : 'Failed to join home');
      setError(apiErr);
      throw apiErr;
    } finally {
      setIsAccepting(false);
    }
  };

  return {
    acceptSharing,
    isAccepting,
    error,
  };
}

export function useDeleteHomeSharing() {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const deleteSharing = async (sharingId: string): Promise<void> => {
    setIsDeleting(true);
    setError(null);
    try {
      await apiClient.delete(`/api/v1/homes/sharings/${sharingId}`, voidSchema);
      void globalMutate((key) => typeof key === 'string' && key.startsWith('/api/v1/homes/sharings'));
    } catch (err) {
      const apiErr =
        err instanceof ApiError ? err : new ApiError(0, err instanceof Error ? err.message : 'Failed to remove member');
      setError(apiErr);
      throw apiErr;
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    deleteSharing,
    isDeleting,
    error,
  };
}

export function useLeaveHome() {
  const [isLeaving, setIsLeaving] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const leaveHome = async (homeId: string): Promise<void> => {
    setIsLeaving(true);
    setError(null);
    try {
      await apiClient.delete(`/api/v1/homes/sharings/leave/${homeId}`, voidSchema);
      void globalMutate((key) => typeof key === 'string' && key.startsWith('/api/v2/homes'));
      void globalMutate(`/api/v1/homes/${homeId}`, null, false);
    } catch (err) {
      const apiErr =
        err instanceof ApiError ? err : new ApiError(0, err instanceof Error ? err.message : 'Failed to leave home');
      setError(apiErr);
      throw apiErr;
    } finally {
      setIsLeaving(false);
    }
  };

  return {
    leaveHome,
    isLeaving,
    error,
  };
}
