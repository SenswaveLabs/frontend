import { useState } from 'react';
import useSWR, { mutate as globalMutate } from 'swr';
import { z } from 'zod';
import { apiClient } from '@/lib/api/api-client';
import { ApiError } from '@/lib/api/errors';
import {
  type CreateDashboardRequest,
  createDashboardRequestSchema,
  type DashboardsV2Response,
  type DisplayDashboard,
  dashboardCreatedResponseSchema,
  dashboardsV2ResponseSchema,
  type PositionedWidget,
  setWidgetOnDashboardRequestSchema,
  updateDashboardRequestSchema,
} from '@/lib/schemas/dashboards';
import { useAuthStore } from '@/stores/auth';

const displayDashboardsPrefix = '/api/v2/devices/dashboards/display';
const voidSchema = z.union([z.object({}).loose(), z.void(), z.null(), z.undefined(), z.unknown()]);

export const refreshDeviceDashboards = (deviceId?: string, dashboardId?: string, discardDashboard = false) => {
  void globalMutate(
    (key) =>
      typeof key === 'string' && key.startsWith(displayDashboardsPrefix) && (!deviceId || key.includes(deviceId)),
  );
  if (dashboardId) refreshDashboardDetails(dashboardId, discardDashboard);
};

export const refreshDashboardDetails = (dashboardId: string, discardDashboard = false) => {
  void globalMutate(
    `/api/v1/devices/dashboards/${dashboardId}`,
    undefined,
    discardDashboard ? { revalidate: false } : undefined,
  );
};

export function useDashboards(deviceId?: string | null, page = 1, pageSize = 100) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const url =
    isAuthenticated && deviceId
      ? `${displayDashboardsPrefix}?deviceId=${encodeURIComponent(deviceId)}&page=${page}&pageSize=${pageSize}`
      : null;
  const { data, error, mutate } = useSWR<DashboardsV2Response, ApiError>(
    url,
    (fetchUrl: string) => apiClient.get(fetchUrl, dashboardsV2ResponseSchema),
    { revalidateOnFocus: false, revalidateOnReconnect: false, shouldRetryOnError: false },
  );
  return {
    dashboards: data?.items ?? [],
    page: data?.page ?? page,
    pageSize: data?.pageSize ?? pageSize,
    totalCount: data?.totalCount ?? 0,
    canManage: data?.canManage ?? false,
    isOwner: data?.isOwner ?? false,
    isLoading: data === undefined && error === undefined && Boolean(deviceId),
    error,
    refresh: mutate,
  };
}

export function useDisplayedDashboard(dashboardId?: string | null, deviceId?: string | null) {
  const { dashboards, isLoading, error, refresh } = useDashboards(deviceId, 1, 100);
  const dashboardItem = dashboards.find((item) => item.id === dashboardId);
  const dashboard: DisplayDashboard | undefined = dashboardItem
    ? {
        type: dashboardItem.type,
        configuration: {
          rows: dashboardItem.rows,
          columns: dashboardItem.columns,
          positionedWidgets: dashboardItem.positionedWidgets,
          calculatedWidgets: dashboardItem.calculatedWidgets,
        },
      }
    : undefined;
  const dashboardError =
    error ??
    (!isLoading && dashboardId && !dashboardItem
      ? new Error('Dashboard not found or you no longer have access.')
      : undefined);
  return {
    dashboard,
    isLoading,
    error: dashboardError,
    refresh,
  };
}

export function useDashboardMutations(deviceId: string) {
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const run = async <T>(action: string, callback: () => Promise<T>) => {
    setPendingAction(action);
    try {
      return await callback();
    } finally {
      setPendingAction(null);
    }
  };
  const createDashboard = (request: CreateDashboardRequest) =>
    run('create', async () => {
      const result = await apiClient.post(
        '/api/v1/devices/dashboards',
        createDashboardRequestSchema,
        request,
        dashboardCreatedResponseSchema,
      );
      refreshDeviceDashboards(deviceId);
      return result;
    });
  const updateDashboard = (dashboardId: string, request: { name: string; icon: string }) =>
    run(`update:${dashboardId}`, async () => {
      await apiClient.patch(
        `/api/v1/devices/dashboards/${dashboardId}`,
        updateDashboardRequestSchema,
        request,
        voidSchema,
      );
      refreshDeviceDashboards(deviceId);
      void globalMutate(`/api/v1/devices/dashboards/${dashboardId}`);
    });
  const deleteDashboard = (dashboardId: string) =>
    run(`delete:${dashboardId}`, async () => {
      await apiClient.delete(`/api/v1/devices/dashboards/${dashboardId}`, voidSchema);
      refreshDeviceDashboards(deviceId);
      void globalMutate(`/api/v1/devices/dashboards/${dashboardId}`, undefined, false);
    });
  const placeWidget = (dashboardId: string, placement: PositionedWidget) =>
    run(`place:${dashboardId}`, async () => {
      await apiClient.put(
        `/api/v1/devices/dashboards/${dashboardId}/widgets`,
        setWidgetOnDashboardRequestSchema,
        placement,
        voidSchema,
      );
      refreshDeviceDashboards(deviceId);
    });
  const removeWidget = (dashboardId: string, widgetId: string) =>
    run(`remove:${dashboardId}`, async () => {
      await apiClient.delete(`/api/v1/devices/dashboards/${dashboardId}/widgets/${widgetId}`, voidSchema);
      refreshDeviceDashboards(deviceId);
    });
  return { createDashboard, updateDashboard, deleteDashboard, placeWidget, removeWidget, pendingAction };
}
