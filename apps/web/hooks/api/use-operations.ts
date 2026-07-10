import { useState } from 'react';
import useSWR, { mutate as globalMutate } from 'swr';
import { z } from 'zod';
import { refreshDeviceDashboards } from '@/hooks/api/use-dashboards';
import { refreshDeviceWidgets } from '@/hooks/api/use-widgets';
import { apiClient } from '@/lib/api/api-client';
import { ApiError } from '@/lib/api/errors';
import {
  type CreateOperationRequest,
  createOperationRequestSchema,
  type OperationCreatedResponse,
  type OperationDetails,
  type OperationsListResponse,
  operationCreatedResponseSchema,
  operationDetailsSchema,
  operationsListResponseSchema,
} from '@/lib/schemas/operations';
import { useAuthStore } from '@/stores/auth';

const voidSchema = z.union([z.object({}).loose(), z.void(), z.null(), z.undefined(), z.unknown()]);
const operationsListPrefix = '/api/v1/devices/operations/display';

export function refreshDeviceOperations(deviceId: string, operationId?: string, discardOperation = false) {
  void globalMutate((key) => typeof key === 'string' && key.startsWith(operationsListPrefix) && key.includes(deviceId));
  if (operationId) refreshOperationDetails(operationId, discardOperation);
}

export function refreshOperationDetails(operationId: string, discardOperation = false) {
  void globalMutate(
    `/api/v1/devices/operations/${operationId}`,
    undefined,
    discardOperation ? { revalidate: false } : undefined,
  );
}

export function useOperations(deviceId: string, page = 1, pageSize = 10) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const url =
    isAuthenticated && deviceId
      ? `${operationsListPrefix}?deviceId=${encodeURIComponent(deviceId)}&page=${page}&pageSize=${pageSize}`
      : null;
  const { data, error, mutate } = useSWR<OperationsListResponse, ApiError>(
    url,
    (fetchUrl: string) => apiClient.get(fetchUrl, operationsListResponseSchema),
    { revalidateOnFocus: false, revalidateOnReconnect: false, shouldRetryOnError: false },
  );

  return {
    operations: data,
    isLoading: data === undefined && error === undefined && Boolean(deviceId),
    error,
    refresh: mutate,
  };
}

export function useOperation(operationId?: string | null) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const url = isAuthenticated && operationId ? `/api/v1/devices/operations/${operationId}` : null;
  const { data, error, mutate } = useSWR<OperationDetails, ApiError>(
    url,
    (fetchUrl: string) => apiClient.get(fetchUrl, operationDetailsSchema),
    { revalidateOnFocus: false, revalidateOnReconnect: false, shouldRetryOnError: false },
  );

  return {
    operation: data,
    isLoading: data === undefined && error === undefined && Boolean(operationId),
    error,
    refresh: mutate,
  };
}

export function useCreateOperation() {
  const [isCreating, setIsCreating] = useState(false);

  const createOperation = async (request: CreateOperationRequest): Promise<OperationCreatedResponse> => {
    setIsCreating(true);
    try {
      const result = await apiClient.post(
        '/api/v1/devices/operations',
        createOperationRequestSchema,
        request,
        operationCreatedResponseSchema,
      );
      refreshDeviceOperations(request.deviceId);
      return result;
    } finally {
      setIsCreating(false);
    }
  };

  return { createOperation, isCreating };
}

export function useDeleteOperation(deviceId: string) {
  const [isDeleting, setIsDeleting] = useState(false);

  const deleteOperation = async (operationId: string): Promise<void> => {
    setIsDeleting(true);
    try {
      await apiClient.delete(`/api/v1/devices/operations/${operationId}`, voidSchema);
      refreshDeviceOperations(deviceId);
      void globalMutate(`/api/v1/devices/operations/${operationId}`, undefined, false);
      refreshDeviceWidgets(deviceId);
      refreshDeviceDashboards(deviceId);
    } finally {
      setIsDeleting(false);
    }
  };

  return { deleteOperation, isDeleting };
}
