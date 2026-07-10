'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import useSWR, { mutate as globalMutate } from 'swr';
import { apiClient } from '@/lib/api/api-client';
import { ApiError } from '@/lib/api/errors';
import { currentHomeIdResponseSchema, HomeDto, homeDtoSchema } from '@/lib/schemas/homes';
import { getCurrentCoordinates } from '@/lib/utils/geolocation';
import { useAuthStore } from '@/stores/auth';

interface CurrentHomeContextValue {
  currentHome: HomeDto | null;
  currentHomeId: string | null;
  isInitializing: boolean;
  isLoadingDetails: boolean;
  isLoading: boolean;
  switchingHomeId: string | null;
  error: ApiError | Error | null;
  initializeCurrentHome: () => Promise<void>;
  selectCurrentHome: (homeId: string) => Promise<boolean>;
  refreshCurrentHome: () => Promise<void>;
  revokeHomeAccess: (homeId: string) => Promise<void>;
  clearCurrentHome: () => void;
  notifyHomeCreatedOrJoined: () => Promise<void>;
  notifyHomeDeletedOrLeft: (homeId: string) => Promise<void>;
}

const CurrentHomeContext = createContext<CurrentHomeContextValue | undefined>(undefined);

export function CurrentHomeProvider({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const [currentHomeId, setCurrentHomeId] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState<boolean>(false);
  const [switchingHomeId, setSwitchingHomeId] = useState<string | null>(null);
  const [error, setError] = useState<ApiError | Error | null>(null);

  const initCounterRef = useRef<number>(0);
  const isInitializedRef = useRef<boolean>(false);

  // Maintain full details of currentHome via SWR
  const swrKey = isAuthenticated && currentHomeId ? `/api/v1/homes/${currentHomeId}` : null;
  const {
    data: currentHome,
    error: homeDetailsError,
    isLoading: isHomeDetailsLoading,
  } = useSWR<HomeDto, ApiError>(swrKey, (url: string) => apiClient.get(url, homeDtoSchema), {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    shouldRetryOnError: false,
  });

  const isLoadingDetails = Boolean(swrKey && isHomeDetailsLoading);
  const effectiveError = error || homeDetailsError || null;
  const isLoading =
    isInitializing || Boolean(switchingHomeId) || (Boolean(currentHomeId) && !currentHome && !effectiveError);

  const clearCurrentHome = useCallback(() => {
    initCounterRef.current++;
    setCurrentHomeId(null);
    setError(null);
    setSwitchingHomeId(null);
    setIsInitializing(false);
  }, []);

  const initializeCurrentHome = useCallback(async () => {
    if (!useAuthStore.getState().isAuthenticated) {
      clearCurrentHome();
      return;
    }

    const token = ++initCounterRef.current;
    setIsInitializing(true);
    setError(null);

    try {
      const coords = await getCurrentCoordinates();
      if (token !== initCounterRef.current) return;

      let url = '/api/v1/homes/current';
      if (coords?.latitude != null && coords?.longitude != null) {
        url = `/api/v1/homes/current?latitude=${coords.latitude}&longitude=${coords.longitude}`;
      }

      const res = await apiClient.get(url, currentHomeIdResponseSchema);
      if (token !== initCounterRef.current) return;

      setCurrentHomeId(res.id);
    } catch (err) {
      if (token !== initCounterRef.current) return;

      if (err instanceof ApiError && err.status === 404) {
        // 404 is a valid "no homes available" state
        setCurrentHomeId(null);
        setError(null);
      } else {
        const apiErr =
          err instanceof ApiError
            ? err
            : new ApiError(0, err instanceof Error ? err.message : 'Failed to initialize current home');
        setError(apiErr);
      }
    } finally {
      if (token === initCounterRef.current) {
        setIsInitializing(false);
      }
    }
  }, [clearCurrentHome]);

  const selectCurrentHome = useCallback(
    async (homeId: string): Promise<boolean> => {
      if (homeId === currentHomeId) {
        return true;
      }

      // Increment init counter to cancel any pending initialization background tasks
      initCounterRef.current++;
      setSwitchingHomeId(homeId);

      try {
        const fetchedHome = await apiClient.get(`/api/v1/homes/${homeId}`, homeDtoSchema);
        // Pre-populate SWR cache for selected home
        void globalMutate(`/api/v1/homes/${homeId}`, fetchedHome, false);

        setCurrentHomeId(homeId);
        setError(null);
        return true;
      } catch (err) {
        const apiErr =
          err instanceof ApiError ? err : new ApiError(0, err instanceof Error ? err.message : 'Failed to select home');
        throw apiErr;
      } finally {
        setSwitchingHomeId(null);
      }
    },
    [currentHomeId],
  );

  const refreshCurrentHome = useCallback(async () => {
    if (currentHomeId) {
      setError(null);
      await globalMutate(`/api/v1/homes/${currentHomeId}`);
    } else {
      await initializeCurrentHome();
    }
  }, [currentHomeId, initializeCurrentHome]);

  const revokeHomeAccess = useCallback(
    async (homeId: string) => {
      void globalMutate(`/api/v1/homes/${homeId}`, undefined, false);
      void globalMutate((key) => typeof key === 'string' && key.startsWith('/api/v1/homes?'));
      void globalMutate(
        (key) =>
          typeof key === 'string' &&
          (key.startsWith(`/api/v1/devices?homeId=${encodeURIComponent(homeId)}`) ||
            key.startsWith(`/api/v2/devices/display?homeId=${encodeURIComponent(homeId)}`)),
        undefined,
        false,
      );

      if (homeId !== currentHomeId) return;

      clearCurrentHome();
      await initializeCurrentHome();
    },
    [clearCurrentHome, currentHomeId, initializeCurrentHome],
  );

  const notifyHomeCreatedOrJoined = useCallback(async () => {
    if (currentHomeId === null) {
      await initializeCurrentHome();
    }
  }, [currentHomeId, initializeCurrentHome]);

  const notifyHomeDeletedOrLeft = useCallback(
    async (homeId: string) => {
      void globalMutate(`/api/v1/homes/${homeId}`, null, false);
      if (homeId === currentHomeId) {
        clearCurrentHome();
        await initializeCurrentHome();
      }
    },
    [currentHomeId, clearCurrentHome, initializeCurrentHome],
  );

  // Trigger initialization once on session restore/login, clear on logout
  useEffect(() => {
    if (isAuthenticated) {
      if (!isInitializedRef.current) {
        isInitializedRef.current = true;
        void initializeCurrentHome();
      }
    } else {
      if (isInitializedRef.current) {
        isInitializedRef.current = false;
      }
      clearCurrentHome();
    }
  }, [isAuthenticated, initializeCurrentHome, clearCurrentHome]);

  return (
    <CurrentHomeContext.Provider
      value={{
        currentHome: currentHome ?? null,
        currentHomeId,
        isInitializing,
        isLoadingDetails,
        isLoading,
        switchingHomeId,
        error: effectiveError,
        initializeCurrentHome,
        selectCurrentHome,
        refreshCurrentHome,
        revokeHomeAccess,
        clearCurrentHome,
        notifyHomeCreatedOrJoined,
        notifyHomeDeletedOrLeft,
      }}
    >
      {children}
    </CurrentHomeContext.Provider>
  );
}

export function useCurrentHome() {
  const context = useContext(CurrentHomeContext);
  if (!context) {
    throw new Error('useCurrentHome must be used within a CurrentHomeProvider');
  }
  return context;
}
