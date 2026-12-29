import { useState } from 'react';
import { mutate as globalMutate } from 'swr';
import { z } from 'zod';
import { apiClient } from '@/lib/api/api-client';
import { ApiError } from '@/lib/api/errors';
import { homeDetailsKey } from '@/lib/api/home-keys';
import {
  CreateRoomRequest,
  createRoomRequestSchema,
  RoomCreatedResponse,
  roomCreatedResponseSchema,
  UpdateRoomRequest,
  updateRoomRequestSchema,
} from '@/lib/schemas/rooms';

const voidSchema = z.union([z.object({}).loose(), z.void(), z.null(), z.undefined(), z.unknown()]);

export function useCreateRoom(homeId: string) {
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const createRoom = async (data: CreateRoomRequest): Promise<RoomCreatedResponse> => {
    setIsCreating(true);
    setError(null);
    try {
      const result = await apiClient.post(
        `/api/v1/homes/${homeId}/rooms`,
        createRoomRequestSchema,
        data,
        roomCreatedResponseSchema,
      );
      void globalMutate(homeDetailsKey(homeId));
      return result;
    } catch (err) {
      const apiErr =
        err instanceof ApiError ? err : new ApiError(0, err instanceof Error ? err.message : 'Failed to create room');
      setError(apiErr);
      throw apiErr;
    } finally {
      setIsCreating(false);
    }
  };

  return {
    createRoom,
    isCreating,
    error,
  };
}

export function useUpdateRoom(homeId: string) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const updateRoom = async (roomId: string, data: UpdateRoomRequest): Promise<void> => {
    setIsUpdating(true);
    setError(null);
    try {
      await apiClient.patch(`/api/v1/homes/${homeId}/rooms/${roomId}`, updateRoomRequestSchema, data, voidSchema);
      void globalMutate(homeDetailsKey(homeId));
    } catch (err) {
      const apiErr =
        err instanceof ApiError ? err : new ApiError(0, err instanceof Error ? err.message : 'Failed to update room');
      setError(apiErr);
      throw apiErr;
    } finally {
      setIsUpdating(false);
    }
  };

  return {
    updateRoom,
    isUpdating,
    error,
  };
}

export function useDeleteRoom(homeId: string) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const deleteRoom = async (roomId: string): Promise<void> => {
    setIsDeleting(true);
    setError(null);
    try {
      await apiClient.delete(`/api/v1/homes/${homeId}/rooms/${roomId}`, voidSchema);
      void globalMutate(homeDetailsKey(homeId));
    } catch (err) {
      const apiErr =
        err instanceof ApiError ? err : new ApiError(0, err instanceof Error ? err.message : 'Failed to delete room');
      setError(apiErr);
      throw apiErr;
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    deleteRoom,
    isDeleting,
    error,
  };
}
