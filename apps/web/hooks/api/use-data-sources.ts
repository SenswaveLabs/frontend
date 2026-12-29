import { useCallback, useState } from 'react';
import useSWR, { mutate as globalMutate } from 'swr';
import { z } from 'zod';
import { resetHomeDataSourceState } from '@/hooks/api/use-homes';
import { apiClient } from '@/lib/api/api-client';
import { ApiError } from '@/lib/api/errors';
import {
  BrokerCreatedResponse,
  BrokerDetailsDto,
  brokerCreatedResponseSchema,
  brokerDetailsDtoSchema,
  ClientStateResponse,
  CreateBrokerRequest,
  CreateSubscriptionRequest,
  clientStateResponseSchema,
  createBrokerRequestSchema,
  createSubscriptionRequestSchema,
  GetBrokersResponse,
  GetSessionsResponse,
  GetSubscriptionsResponse,
  getBrokersResponseSchema,
  getSessionsResponseSchema,
  getSubscriptionsResponseSchema,
  SessionDetailsResponse,
  StartClientRequest,
  sessionDetailsResponseSchema,
  startClientRequestSchema,
  subscriptionDtoSchema,
  UpdateBrokerRequest,
  updateBrokerRequestSchema,
} from '@/lib/schemas/data-sources';
import { useAuthStore } from '@/stores/auth';

interface UseDataSourcesOptions {
  page: number;
  size: number;
}

export function useDataSources({ page, size }: UseDataSourcesOptions) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const url = `/api/v2/datasources/brokers?page=${page}&size=${size}`;

  const { data, error, mutate } = useSWR<GetBrokersResponse, ApiError>(
    isAuthenticated ? url : null,
    (fetchUrl: string) => apiClient.get(fetchUrl, getBrokersResponseSchema),
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      shouldRetryOnError: false,
    },
  );

  const isPending = data === undefined && error === undefined;

  return {
    dataSources: data,
    isLoading: isPending,
    error,
    refresh: mutate,
  };
}

export function useCreateDataSource() {
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const createDataSource = async (data: CreateBrokerRequest): Promise<BrokerCreatedResponse> => {
    setIsCreating(true);
    setError(null);
    try {
      const result = await apiClient.post(
        '/api/v1/datasources/brokers',
        createBrokerRequestSchema,
        data,
        brokerCreatedResponseSchema,
      );
      void globalMutate(
        (key) =>
          typeof key === 'string' && (key.startsWith('/api/v1/datasources') || key.startsWith('/api/v2/datasources')),
      );
      return result;
    } catch (err) {
      const apiErr =
        err instanceof ApiError ? err : new ApiError(0, err instanceof Error ? err.message : 'Failed to create broker');
      setError(apiErr);
      throw apiErr;
    } finally {
      setIsCreating(false);
    }
  };

  return {
    createDataSource,
    isCreating,
    error,
  };
}

export function useUpdateDataSource(brokerId: string) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const voidSchema = z.union([z.object({}).loose(), z.void(), z.null(), z.undefined(), z.unknown()]);

  const updateDataSource = async (data: UpdateBrokerRequest): Promise<void> => {
    setIsUpdating(true);
    setError(null);
    try {
      const payload: UpdateBrokerRequest = {
        ...data,
        username: data.username ? data.username : undefined,
        password: data.password ? data.password : undefined,
      };

      await apiClient.patch(`/api/v1/datasources/brokers/${brokerId}`, updateBrokerRequestSchema, payload, voidSchema);
      void globalMutate(
        (key) =>
          typeof key === 'string' && (key.startsWith('/api/v1/datasources') || key.startsWith('/api/v2/datasources')),
      );
    } catch (err) {
      const apiErr =
        err instanceof ApiError ? err : new ApiError(0, err instanceof Error ? err.message : 'Failed to update broker');
      setError(apiErr);
      throw apiErr;
    } finally {
      setIsUpdating(false);
    }
  };

  return {
    updateDataSource,
    isUpdating,
    error,
  };
}

export function useDeleteDataSource(brokerId?: string) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const voidSchema = z.union([z.object({}).loose(), z.void(), z.null(), z.undefined(), z.unknown()]);

  const deleteDataSource = async (targetBrokerId?: string): Promise<void> => {
    const idToDelete = targetBrokerId ?? brokerId;
    if (!idToDelete) {
      throw new Error('Broker ID is required for deletion');
    }

    setIsDeleting(true);
    setError(null);
    try {
      await apiClient.delete(`/api/v1/datasources/brokers/${idToDelete}`, voidSchema);
      void globalMutate(
        (key) =>
          typeof key === 'string' && (key.startsWith('/api/v1/datasources') || key.startsWith('/api/v2/datasources')),
      );
    } catch (err) {
      const apiErr =
        err instanceof ApiError
          ? err
          : new ApiError(0, err instanceof Error ? err.message : 'Failed to delete data source');
      setError(apiErr);
      throw apiErr;
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    deleteDataSource,
    isDeleting,
    error,
  };
}

export function useDataSource(id: string) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const url = id ? `/api/v1/datasources/brokers/${id}` : null;

  const { data, error, mutate } = useSWR<BrokerDetailsDto, ApiError>(
    isAuthenticated && id ? url : null,
    (fetchUrl: string) => apiClient.get(fetchUrl, brokerDetailsDtoSchema),
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      shouldRetryOnError: false,
    },
  );

  return {
    dataSource: data,
    isLoading: data === undefined && error === undefined && Boolean(id),
    error,
    refresh: mutate,
  };
}

export function useDataSourceClientState(id: string) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const url = id ? `/api/v1/datasources/brokers/${id}/clients` : null;

  const { data, error, mutate } = useSWR<ClientStateResponse, ApiError>(
    isAuthenticated && id ? url : null,
    (fetchUrl: string) => apiClient.get(fetchUrl, clientStateResponseSchema),
    {
      revalidateOnFocus: true,
      revalidateOnReconnect: true,
      shouldRetryOnError: false,
    },
  );

  return {
    clientState: data,
    isLoading: data === undefined && error === undefined && Boolean(id),
    error,
    refresh: mutate,
  };
}

interface UseDataSourceSessionsOptions {
  page?: number;
  size?: number;
}

export function useDataSourceSessions(id: string, { page = 1, size = 10 }: UseDataSourceSessionsOptions = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const url = id ? `/api/v1/datasources/brokers/${id}/sessions?page=${page}&size=${size}` : null;

  const { data, error } = useSWR<GetSessionsResponse, ApiError>(
    isAuthenticated && id ? url : null,
    (fetchUrl: string) => apiClient.get(fetchUrl, getSessionsResponseSchema),
    {
      revalidateOnFocus: true,
      revalidateOnReconnect: true,
      shouldRetryOnError: false,
    },
  );

  const refreshAll = useCallback(() => {
    if (id) {
      void globalMutate(
        (key) => typeof key === 'string' && key.startsWith(`/api/v1/datasources/brokers/${id}/sessions`),
      );
    }
  }, [id]);

  return {
    sessions: data,
    isLoading: data === undefined && error === undefined && Boolean(id),
    error,
    refresh: refreshAll,
  };
}

export function useDataSourceSessionDetails(brokerId: string, sessionId: string | null) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const url =
    isAuthenticated && brokerId && sessionId ? `/api/v1/datasources/brokers/${brokerId}/sessions/${sessionId}` : null;

  const { data, error, mutate } = useSWR<SessionDetailsResponse, ApiError>(
    url,
    (fetchUrl: string) => apiClient.get(fetchUrl, sessionDetailsResponseSchema),
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      shouldRetryOnError: false,
    },
  );

  return {
    sessionDetails: data,
    isLoading: data === undefined && error === undefined && Boolean(sessionId),
    error,
    refresh: mutate,
  };
}

export function useDataSourceClientActions(brokerId: string) {
  const [isStarting, setIsStarting] = useState(false);
  const [isStopping, setIsStopping] = useState(false);
  const [isRestarting, setIsRestarting] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const voidSchema = z.union([z.object({}).loose(), z.void(), z.null(), z.undefined(), z.unknown()]);

  const startClient = async (credentials: StartClientRequest) => {
    setIsStarting(true);
    setError(null);
    try {
      await apiClient.post(
        `/api/v1/datasources/brokers/${brokerId}/clients`,
        startClientRequestSchema,
        credentials,
        voidSchema,
      );
      resetHomeDataSourceState(brokerId);
    } catch (err) {
      const apiErr =
        err instanceof ApiError ? err : new ApiError(0, err instanceof Error ? err.message : 'Failed to start client');
      setError(apiErr);
      throw apiErr;
    } finally {
      setIsStarting(false);
    }
  };

  const stopClient = async () => {
    setIsStopping(true);
    setError(null);
    try {
      await apiClient.delete(`/api/v1/datasources/brokers/${brokerId}/clients`, voidSchema);
      resetHomeDataSourceState(brokerId);
    } catch (err) {
      const apiErr =
        err instanceof ApiError ? err : new ApiError(0, err instanceof Error ? err.message : 'Failed to stop client');
      setError(apiErr);
      throw apiErr;
    } finally {
      setIsStopping(false);
    }
  };

  const restartClient = async () => {
    setIsRestarting(true);
    setError(null);
    try {
      await apiClient.patch(
        `/api/v1/datasources/brokers/${brokerId}/clients/restart`,
        z.object({}).optional(),
        {},
        voidSchema,
      );
      resetHomeDataSourceState(brokerId);
    } catch (err) {
      const apiErr =
        err instanceof ApiError
          ? err
          : new ApiError(0, err instanceof Error ? err.message : 'Failed to restart client');
      setError(apiErr);
      throw apiErr;
    } finally {
      setIsRestarting(false);
    }
  };

  return {
    startClient,
    stopClient,
    restartClient,
    isStarting,
    isStopping,
    isRestarting,
    error,
  };
}

export function useDataSourceSubscriptions(brokerId: string) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const url = brokerId ? `/api/v2/datasources/brokers/${brokerId}/subscriptions` : null;

  const { data, error, mutate } = useSWR<GetSubscriptionsResponse, ApiError>(
    isAuthenticated && brokerId ? url : null,
    (fetchUrl: string) => apiClient.get(fetchUrl, getSubscriptionsResponseSchema),
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      shouldRetryOnError: false,
    },
  );

  return {
    subscriptions: data,
    isLoading: data === undefined && error === undefined && Boolean(brokerId),
    error,
    refresh: mutate,
  };
}

export function useCreateSubscription(brokerId: string) {
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const responseSchema = z.union([
    subscriptionDtoSchema,
    z.object({}).loose(),
    z.void(),
    z.null(),
    z.undefined(),
    z.unknown(),
  ]);

  const createSubscription = async (data: CreateSubscriptionRequest) => {
    setIsCreating(true);
    setError(null);
    try {
      const res = await apiClient.post(
        `/api/v1/datasources/brokers/${brokerId}/subscriptions`,
        createSubscriptionRequestSchema,
        data,
        responseSchema,
      );
      void globalMutate(
        (key) => typeof key === 'string' && key.startsWith(`/api/v2/datasources/brokers/${brokerId}/subscriptions`),
      );
      return res;
    } catch (err) {
      const apiErr =
        err instanceof ApiError
          ? err
          : new ApiError(0, err instanceof Error ? err.message : 'Failed to add subscription');
      setError(apiErr);
      throw apiErr;
    } finally {
      setIsCreating(false);
    }
  };

  return {
    createSubscription,
    isCreating,
    error,
  };
}

export function useDeleteSubscription(brokerId: string) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const voidSchema = z.union([z.object({}).loose(), z.void(), z.null(), z.undefined(), z.unknown()]);

  const deleteSubscription = async (subscriptionId: string) => {
    setIsDeleting(true);
    setError(null);
    try {
      await apiClient.delete(`/api/v1/datasources/brokers/${brokerId}/subscriptions/${subscriptionId}`, voidSchema);
      void globalMutate(
        (key) => typeof key === 'string' && key.startsWith(`/api/v2/datasources/brokers/${brokerId}/subscriptions`),
      );
    } catch (err) {
      const apiErr =
        err instanceof ApiError
          ? err
          : new ApiError(0, err instanceof Error ? err.message : 'Failed to delete subscription');
      setError(apiErr);
      throw apiErr;
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    deleteSubscription,
    isDeleting,
    error,
  };
}
