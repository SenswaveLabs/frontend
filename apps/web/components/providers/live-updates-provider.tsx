'use client';

import { HubConnection, HubConnectionBuilder, HubConnectionState, LogLevel } from '@microsoft/signalr';
import { useRouter } from 'next/navigation';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { mutate as globalMutate } from 'swr';
import { useCurrentHome } from '@/components/providers/current-home-provider';
import { refreshDashboardDetails, refreshDeviceDashboards } from '@/hooks/api/use-dashboards';
import { refreshDeviceSharings } from '@/hooks/api/use-device-sharings';
import { refreshDeviceOperations, refreshOperationDetails } from '@/hooks/api/use-operations';
import { refreshDeviceWidgets, refreshWidgetDetails } from '@/hooks/api/use-widgets';
import { config } from '@/lib/config';
import { getLiveUpdateEffects, shouldRefreshCurrentHomeForDataSource } from '@/lib/live-updates/event-effects';
import { EventIdDeduplicator } from '@/lib/live-updates/event-id-deduplicator';
import { isVersionedLiveUpdateEvent, type LiveUpdateEvent, parseLiveUpdateEvent } from '@/lib/live-updates/events';
import {
  type InitializeRequest,
  resolveInitializeResult,
  shouldStartInitialize,
} from '@/lib/live-updates/subscription-machine';
import { useAuthStore } from '@/stores/auth';

export type LiveUpdatesStatus = 'disconnected' | 'connecting' | 'connected' | 'reconnecting' | 'unavailable';

export type LiveUpdateListener = (event: LiveUpdateEvent) => void;

const trailingSlashRegex = /\/+$/;

interface LiveUpdatesContextValue {
  status: LiveUpdatesStatus;
  initializedHomeId: string | null;
  error: string | null;
  retry: () => Promise<void>;
  refreshSubscription: () => Promise<void>;
  subscribeToLiveUpdates: (listener: LiveUpdateListener) => () => void;
}

const LiveUpdatesContext = createContext<LiveUpdatesContextValue | undefined>(undefined);

export function LiveUpdatesProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const { currentHomeId, currentHome, refreshCurrentHome, revokeHomeAccess } = useCurrentHome();
  const currentHomeRef = useRef(currentHome);
  currentHomeRef.current = currentHome;
  const refreshCurrentHomeRef = useRef(refreshCurrentHome);
  refreshCurrentHomeRef.current = refreshCurrentHome;
  const revokeHomeAccessRef = useRef(revokeHomeAccess);
  revokeHomeAccessRef.current = revokeHomeAccess;

  const [status, setStatus] = useState<LiveUpdatesStatus>('disconnected');
  const [initializedHomeId, setInitializedHomeId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const connectionRef = useRef<HubConnection | null>(null);
  const listenersRef = useRef<Set<LiveUpdateListener>>(new Set());
  const eventIdDeduplicatorRef = useRef(new EventIdDeduplicator());

  const activeInitializeRef = useRef<InitializeRequest | null>(null);
  const desiredHomeIdRef = useRef<string | null>(currentHomeId);
  desiredHomeIdRef.current = currentHomeId;

  const initializedHomeIdRef = useRef<string | null>(null);
  initializedHomeIdRef.current = initializedHomeId;

  const connectionGenerationRef = useRef<number>(0);
  const nextInitializeRequestIdRef = useRef<number>(1);
  const failedHomeIdRef = useRef<string | null>(null);
  const topologyDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const subscribeToLiveUpdates = useCallback((listener: LiveUpdateListener) => {
    listenersRef.current.add(listener);
    return () => {
      listenersRef.current.delete(listener);
    };
  }, []);

  const scheduleInitialize = useCallback(async () => {
    const targetHomeId = desiredHomeIdRef.current;
    const conn = connectionRef.current;

    // No target home requested
    if (!targetHomeId) {
      setInitializedHomeId(null);
      initializedHomeIdRef.current = null;
      return;
    }

    const currentGen = connectionGenerationRef.current;
    if (
      !shouldStartInitialize({
        desiredHomeId: targetHomeId,
        initializedHomeId: initializedHomeIdRef.current,
        failedHomeId: failedHomeIdRef.current,
        activeRequest: activeInitializeRef.current,
        isConnected: conn?.state === HubConnectionState.Connected,
      })
    ) {
      return;
    }
    if (!conn) return;

    const request: InitializeRequest = {
      requestId: nextInitializeRequestIdRef.current++,
      homeId: targetHomeId,
      connectionGeneration: currentGen,
    };

    activeInitializeRef.current = request;

    try {
      await conn.invoke('Initialize', request.homeId);
      // Wait for server to send 'Initialized' or 'FailedToInitialize' event
    } catch (err) {
      if (
        activeInitializeRef.current?.requestId === request.requestId &&
        activeInitializeRef.current?.connectionGeneration === request.connectionGeneration
      ) {
        activeInitializeRef.current = null;

        if (request.homeId === desiredHomeIdRef.current) {
          const errMsg = err instanceof Error ? err.message : 'Failed to initialize home subscription';
          setError(errMsg);
          setStatus('unavailable');
          failedHomeIdRef.current = request.homeId;
          setInitializedHomeId(null);
          initializedHomeIdRef.current = null;
        } else {
          // Target home changed while invocation failed, trigger for current desired home
          void scheduleInitialize();
        }
      }
    }
  }, []);

  const scheduleInitializeRef = useRef(scheduleInitialize);
  scheduleInitializeRef.current = scheduleInitialize;

  const refreshDataSourceRestCaches = useCallback(async () => {
    await Promise.all([
      globalMutate(
        (key) =>
          typeof key === 'string' && (key.startsWith('/api/v1/datasources') || key.startsWith('/api/v2/datasources')),
      ),
      currentHomeRef.current?.id ? refreshCurrentHomeRef.current() : Promise.resolve(),
    ]);
  }, []);
  const refreshDataSourceRestCachesRef = useRef(refreshDataSourceRestCaches);
  refreshDataSourceRestCachesRef.current = refreshDataSourceRestCaches;

  const refreshHomesRestCaches = useCallback(async () => {
    await Promise.all([
      globalMutate((key) => typeof key === 'string' && key.startsWith('/api/v2/homes')),
      currentHomeRef.current?.id ? refreshCurrentHomeRef.current() : Promise.resolve(),
    ]);
  }, []);
  const refreshHomesRestCachesRef = useRef(refreshHomesRestCaches);
  refreshHomesRestCachesRef.current = refreshHomesRestCaches;

  const refreshInitializedHomeState = useCallback(async (homeId: string) => {
    await Promise.all([
      globalMutate((key) => {
        if (typeof key !== 'string' || !key.startsWith('/api/v2/devices/display?')) return false;
        const keyHomeId = new URL(key, window.location.origin).searchParams.get('homeId');
        return keyHomeId === null || keyHomeId === homeId;
      }),
      currentHomeRef.current?.id === homeId ? refreshCurrentHomeRef.current() : Promise.resolve(),
    ]);
  }, []);
  const refreshInitializedHomeStateRef = useRef(refreshInitializedHomeState);
  refreshInitializedHomeStateRef.current = refreshInitializedHomeState;

  useEffect(() => {
    if (!isAuthenticated) return;

    const refreshOnResume = () => {
      void refreshDataSourceRestCaches();
    };
    const refreshWhenVisible = () => {
      if (document.visibilityState === 'visible') refreshOnResume();
    };

    window.addEventListener('focus', refreshOnResume);
    document.addEventListener('visibilitychange', refreshWhenVisible);
    return () => {
      window.removeEventListener('focus', refreshOnResume);
      document.removeEventListener('visibilitychange', refreshWhenVisible);
    };
  }, [isAuthenticated, refreshDataSourceRestCaches]);

  const manualRetry = useCallback(async () => {
    const conn = connectionRef.current;

    failedHomeIdRef.current = null;
    setError(null);

    if (!conn || conn.state === HubConnectionState.Disconnected) {
      setStatus('connecting');
      if (conn) {
        try {
          await conn.start();
          setStatus('connected');
          void (async () => {
            await Promise.all([refreshHomesRestCaches(), refreshDataSourceRestCaches()]);
            await scheduleInitialize();
          })();
        } catch {
          setStatus('unavailable');
          setError('Failed to reconnect to live updates hub');
        }
      }
    } else if (conn.state === HubConnectionState.Connected) {
      void scheduleInitialize();
    }
  }, [refreshDataSourceRestCaches, refreshHomesRestCaches, scheduleInitialize]);

  const refreshSubscription = useCallback(async () => {
    const targetHomeId = desiredHomeIdRef.current;
    if (!targetHomeId) return;
    failedHomeIdRef.current = null;
    setError(null);
    setInitializedHomeId(null);
    initializedHomeIdRef.current = null;
    await scheduleInitialize();
  }, [scheduleInitialize]);
  const refreshSubscriptionRef = useRef(refreshSubscription);
  refreshSubscriptionRef.current = refreshSubscription;

  const scheduleTopologyRefresh = useCallback((homeId: string) => {
    if (topologyDebounceRef.current) clearTimeout(topologyDebounceRef.current);
    topologyDebounceRef.current = setTimeout(() => {
      topologyDebounceRef.current = null;
      if (desiredHomeIdRef.current === homeId) {
        void refreshSubscriptionRef.current();
      }
    }, 150);
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      connectionGenerationRef.current++;
      activeInitializeRef.current = null;
      if (connectionRef.current) {
        void connectionRef.current.stop();
        connectionRef.current = null;
      }
      setStatus('disconnected');
      setInitializedHomeId(null);
      initializedHomeIdRef.current = null;
      setError(null);
      failedHomeIdRef.current = null;
      eventIdDeduplicatorRef.current.clear();
      return;
    }

    const baseUrl = config.apiUrl.replace(trailingSlashRegex, '');
    const hubUrl = `${baseUrl}/signalr/liveupdates/live`;

    const connection = new HubConnectionBuilder()
      .withUrl(hubUrl, {
        accessTokenFactory: () => useAuthStore.getState().token?.access ?? '',
      })
      .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
      .configureLogging(LogLevel.None)
      .build();

    connectionRef.current = connection;
    connectionGenerationRef.current++;
    activeInitializeRef.current = null;
    setStatus('connecting');

    // SignalR exposes no unregister API for connection lifecycle callbacks.
    // This guard makes callbacks from a stopped or replaced connection no-ops.
    let isConnectionActive = true;

    connection.onreconnecting(() => {
      if (!isConnectionActive) return;

      connectionGenerationRef.current++;
      activeInitializeRef.current = null;
      setStatus('reconnecting');
      setInitializedHomeId(null);
      initializedHomeIdRef.current = null;
    });

    connection.onreconnected(() => {
      if (!isConnectionActive) return;

      connectionGenerationRef.current++;
      activeInitializeRef.current = null;
      setStatus('connected');
      failedHomeIdRef.current = null;
      void scheduleInitializeRef.current();
    });

    connection.onclose(() => {
      if (!isConnectionActive) return;

      connectionGenerationRef.current++;
      activeInitializeRef.current = null;
      setStatus('disconnected');
      setInitializedHomeId(null);
      initializedHomeIdRef.current = null;
    });

    connection.on('Initialized', () => {
      const req = activeInitializeRef.current;
      const currentGen = connectionGenerationRef.current;
      const result = resolveInitializeResult({
        activeRequest: req,
        desiredHomeId: desiredHomeIdRef.current,
        connectionGeneration: currentGen,
        result: 'initialized',
      });
      if (result.type === 'ignore') return;
      activeInitializeRef.current = null;
      if (result.type === 'initialized') {
        setInitializedHomeId(result.homeId);
        initializedHomeIdRef.current = result.homeId;
        setError(null);
        failedHomeIdRef.current = null;
        setStatus('connected');
        void refreshInitializedHomeStateRef.current(result.homeId);
      } else {
        // Confirmation arrived for previous home
        setInitializedHomeId(null);
        initializedHomeIdRef.current = null;
        if (desiredHomeIdRef.current && connection.state === HubConnectionState.Connected) {
          void scheduleInitializeRef.current();
        }
      }
    });

    connection.on('FailedToInitialize', (reason: string) => {
      const req = activeInitializeRef.current;
      const currentGen = connectionGenerationRef.current;
      const result = resolveInitializeResult({
        activeRequest: req,
        desiredHomeId: desiredHomeIdRef.current,
        connectionGeneration: currentGen,
        result: 'failed',
        reason,
      });
      if (result.type === 'ignore') return;
      activeInitializeRef.current = null;
      if (result.type === 'failed') {
        setInitializedHomeId(null);
        initializedHomeIdRef.current = null;
        setError('You no longer have access to this home.');
        failedHomeIdRef.current = result.homeId;
        setStatus('unavailable');
        if (result.homeId === currentHomeRef.current?.id) {
          void revokeHomeAccessRef.current(result.homeId);
          toast.error('You no longer have access to this home.');
          router.replace('/homes');
        }
      } else {
        // Failure arrived for previous home
        setInitializedHomeId(null);
        initializedHomeIdRef.current = null;
        if (desiredHomeIdRef.current && connection.state === HubConnectionState.Connected) {
          void scheduleInitializeRef.current();
        }
      }
    });

    connection.on('Update', (updateType: unknown, data: unknown) => {
      const event = parseLiveUpdateEvent(updateType, data);
      if (!event) {
        console.error('Ignoring an unknown or malformed live update event.', { updateType, data });
        return;
      }
      if (isVersionedLiveUpdateEvent(event) && !eventIdDeduplicatorRef.current.accept(event.eventId)) {
        return;
      }

      for (const effect of getLiveUpdateEffects(event, desiredHomeIdRef.current)) {
        switch (effect.type) {
          case 'refresh-homes-list':
            void globalMutate((key) => typeof key === 'string' && key.startsWith('/api/v2/homes'));
            break;
          case 'refresh-home-details':
            void globalMutate(`/api/v1/homes/${effect.homeId}`);
            break;
          case 'refresh-home-sharings':
            void globalMutate(
              (key) =>
                typeof key === 'string' &&
                key.startsWith(`/api/v1/homes/sharings?homeId=${encodeURIComponent(effect.homeId)}`),
            );
            break;
          case 'refresh-home-invitations':
            void globalMutate((key) => typeof key === 'string' && key.startsWith('/api/v1/homes/invitations'));
            break;
          case 'refresh-home-data-source':
            void globalMutate(`/api/v1/homes/${effect.homeId}`);
            if (effect.dataSourceId) {
              void globalMutate((key) => {
                if (typeof key !== 'string') return false;
                const v1Base = `/api/v1/datasources/brokers/${effect.dataSourceId}`;
                const v2Base = `/api/v2/datasources/brokers/${effect.dataSourceId}`;
                return key === v1Base || key.startsWith(`${v1Base}/`) || key === v2Base || key.startsWith(`${v2Base}/`);
              });
            }
            break;
          case 'refresh-devices':
            void globalMutate((key) => {
              if (typeof key !== 'string') return false;
              const isDeviceList = key.startsWith('/api/v1/devices?') || key.startsWith('/api/v2/devices/display?');
              if (!isDeviceList || !effect.homeId) return isDeviceList;
              const keyHomeId = new URL(key, window.location.origin).searchParams.get('homeId');
              return keyHomeId === null || keyHomeId === effect.homeId;
            });
            break;
          case 'refresh-current-home':
            if (currentHomeRef.current?.id === effect.homeId) void refreshCurrentHomeRef.current();
            break;
          case 'refresh-subscription':
            scheduleTopologyRefresh(effect.homeId);
            break;
          case 'revoke-home-access':
            void revokeHomeAccessRef.current(effect.homeId);
            if (effect.homeId === desiredHomeIdRef.current) router.replace('/homes');
            break;
          case 'refresh-device-metadata':
            void globalMutate(
              (key) =>
                typeof key === 'string' &&
                (key.startsWith('/api/v1/devices?') ||
                  key.startsWith('/api/v2/devices/display?') ||
                  key === `/api/v2/devices/${effect.deviceId}` ||
                  key === `/api/v1/devices/${effect.deviceId}/display`),
            );
            break;
          case 'refresh-device-details':
            void globalMutate(`/api/v2/devices/${effect.deviceId}`);
            void globalMutate(`/api/v1/devices/${effect.deviceId}/display`);
            break;
          case 'discard-device-cache':
            void globalMutate(`/api/v2/devices/${effect.deviceId}`, undefined, { revalidate: false });
            void globalMutate(`/api/v1/devices/${effect.deviceId}/display`, undefined, { revalidate: false });
            break;
          case 'refresh-operations':
            refreshDeviceOperations(effect.deviceId);
            break;
          case 'refresh-operation-details':
            refreshOperationDetails(effect.operationId, effect.discard);
            break;
          case 'refresh-widgets':
            refreshDeviceWidgets(effect.deviceId);
            break;
          case 'refresh-widget-details':
            refreshWidgetDetails(effect.widgetId, effect.discard);
            break;
          case 'refresh-dashboards':
          case 'refresh-widget-actions':
            refreshDeviceDashboards(effect.deviceId);
            break;
          case 'refresh-dashboard-details':
            refreshDashboardDetails(effect.dashboardId, effect.discard);
            break;
          case 'refresh-device-sharings':
            refreshDeviceSharings(effect.deviceId);
            break;
          case 'refresh-data-source-list':
            void globalMutate(
              (key) =>
                typeof key === 'string' &&
                (key === '/api/v1/datasources/brokers' ||
                  key.startsWith('/api/v1/datasources/brokers?') ||
                  key === '/api/v2/datasources/brokers' ||
                  key.startsWith('/api/v2/datasources/brokers?')),
            );
            break;
          case 'discard-data-source-cache': {
            const v1Base = `/api/v1/datasources/brokers/${effect.dataSourceId}`;
            const v2Base = `/api/v2/datasources/brokers/${effect.dataSourceId}`;
            void globalMutate(
              (key) =>
                typeof key === 'string' &&
                (key === v1Base ||
                  key.startsWith(`${v1Base}/`) ||
                  key.startsWith(`${v1Base}?`) ||
                  key === v2Base ||
                  key.startsWith(`${v2Base}/`) ||
                  key.startsWith(`${v2Base}?`)),
              undefined,
              { revalidate: false },
            );
            break;
          }
          case 'refresh-data-source-details':
            void globalMutate(`/api/v1/datasources/brokers/${effect.dataSourceId}`);
            break;
          case 'refresh-data-source-subscriptions':
            void globalMutate(
              (key) =>
                typeof key === 'string' &&
                key.startsWith(`/api/v2/datasources/brokers/${effect.dataSourceId}/subscriptions`),
            );
            break;
          case 'refresh-data-source-sessions':
            void globalMutate(
              (key) =>
                typeof key === 'string' &&
                key.startsWith(`/api/v1/datasources/brokers/${effect.dataSourceId}/sessions`),
            );
            break;
          case 'refresh-data-source-client':
            void globalMutate(`/api/v1/datasources/brokers/${effect.dataSourceId}/clients`);
            break;
          case 'refresh-current-home-for-data-source':
            if (shouldRefreshCurrentHomeForDataSource(currentHomeRef.current?.dataSource?.id, effect.dataSourceId)) {
              void refreshCurrentHomeRef.current();
            }
            break;
        }
      }

      listenersRef.current.forEach((listener) => {
        try {
          listener(event);
        } catch (listenerErr) {
          console.error('Error in live update listener:', listenerErr);
        }
      });
    });

    async function startHub() {
      try {
        await connection.start();
        if (!isConnectionActive) return;
        setStatus('connected');
        void scheduleInitializeRef.current();
      } catch (err) {
        if (!isConnectionActive) return;
        setStatus('unavailable');
        setError(err instanceof Error ? err.message : 'Could not connect to live updates service');
      }
    }

    void startHub();

    return () => {
      isConnectionActive = false;
      connectionGenerationRef.current++;
      activeInitializeRef.current = null;
      connection.off('Initialized');
      connection.off('FailedToInitialize');
      connection.off('Update');
      if (topologyDebounceRef.current) clearTimeout(topologyDebounceRef.current);
      void connection.stop();
      connectionRef.current = null;
    };
  }, [isAuthenticated, router, scheduleTopologyRefresh]);

  // Handle Home switches while connection is alive
  useEffect(() => {
    desiredHomeIdRef.current = currentHomeId;

    if (!currentHomeId) {
      setInitializedHomeId(null);
      initializedHomeIdRef.current = null;
      failedHomeIdRef.current = null;
      return;
    }

    // Immediately reset initialized status for old home so old events are ignored
    if (initializedHomeIdRef.current !== currentHomeId) {
      setInitializedHomeId(null);
      initializedHomeIdRef.current = null;
    }

    // Reset failed status for new home
    if (failedHomeIdRef.current !== currentHomeId) {
      failedHomeIdRef.current = null;
      setError(null);
    }

    void scheduleInitialize();
  }, [currentHomeId, scheduleInitialize]);

  return (
    <LiveUpdatesContext.Provider
      value={{
        status,
        initializedHomeId,
        error,
        retry: manualRetry,
        refreshSubscription,
        subscribeToLiveUpdates,
      }}
    >
      {children}
    </LiveUpdatesContext.Provider>
  );
}

export function useLiveUpdates() {
  const context = useContext(LiveUpdatesContext);
  if (!context) {
    throw new Error('useLiveUpdates must be used within a LiveUpdatesProvider');
  }
  return context;
}
