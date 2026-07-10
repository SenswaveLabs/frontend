import { useState } from 'react';
import useSWR, { mutate as globalMutate } from 'swr';
import { z } from 'zod';
import { refreshDeviceDashboards } from '@/hooks/api/use-dashboards';
import { apiClient } from '@/lib/api/api-client';
import { ApiError } from '@/lib/api/errors';
import {
  type CreateWidgetRequest,
  createWidgetRequestSchema,
  type WidgetsV2Response,
  widgetCreatedResponseSchema,
  widgetStateRequestSchema,
  widgetsV2ResponseSchema,
} from '@/lib/schemas/widgets';
import { useAuthStore } from '@/stores/auth';

const widgetsDisplayPrefix = '/api/v2/devices/widgets/display';
const voidSchema = z.union([z.object({}).loose(), z.void(), z.null(), z.undefined(), z.unknown()]);

export function refreshDeviceWidgets(deviceId: string, widgetId?: string, discardWidget = false) {
  void globalMutate((key) => typeof key === 'string' && key.startsWith(widgetsDisplayPrefix) && key.includes(deviceId));
  if (widgetId) refreshWidgetDetails(widgetId, discardWidget);
  refreshDeviceDashboards(deviceId);
}

export function refreshWidgetDetails(widgetId: string, discardWidget = false) {
  void globalMutate(
    `/api/v1/devices/widgets/${widgetId}`,
    undefined,
    discardWidget ? { revalidate: false } : undefined,
  );
}

export function useWidgets(deviceId?: string | null, page = 1, pageSize = 100) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const url =
    isAuthenticated && deviceId
      ? `${widgetsDisplayPrefix}?deviceId=${encodeURIComponent(deviceId)}&page=${page}&pageSize=${pageSize}`
      : null;
  const { data, error, mutate } = useSWR<WidgetsV2Response, ApiError>(
    url,
    (fetchUrl: string) => apiClient.get(fetchUrl, widgetsV2ResponseSchema),
    { revalidateOnFocus: false, revalidateOnReconnect: false, shouldRetryOnError: false },
  );
  const groups = Object.values(
    (data?.items ?? []).reduce<
      Record<string, { operation: { id: string; name: string; type: string }; widgets: WidgetsV2Response['items'] }>
    >((result, widget) => {
      const group = result[widget.operationId] ?? {
        operation: { id: widget.operationId, name: widget.operationName, type: widget.operationType },
        widgets: [],
      };
      group.widgets.push({
        id: widget.id,
        name: widget.name,
        type: widget.type,
        enabled: widget.enabled,
        configuration: widget.configuration,
        operationId: widget.operationId,
        operationName: widget.operationName,
        operationType: widget.operationType,
      });
      result[widget.operationId] = group;
      return result;
    }, {}),
  );
  return {
    groups,
    widgets: data?.items ?? [],
    page: data?.page ?? page,
    pageSize: data?.pageSize ?? pageSize,
    totalCount: data?.totalCount ?? 0,
    canAct: data?.canAct ?? false,
    canManage: data?.canManage ?? false,
    isOwner: data?.isOwner ?? false,
    isLoading: data === undefined && error === undefined && Boolean(deviceId),
    error,
    refresh: mutate,
  };
}

export function useCreateWidget(deviceId: string) {
  const [isCreating, setIsCreating] = useState(false);
  const createWidget = async (request: CreateWidgetRequest) => {
    setIsCreating(true);
    try {
      const result = await apiClient.post(
        '/api/v1/devices/widgets',
        createWidgetRequestSchema,
        request,
        widgetCreatedResponseSchema,
      );
      refreshDeviceWidgets(deviceId);
      return result;
    } finally {
      setIsCreating(false);
    }
  };
  return { createWidget, isCreating };
}

export function useDeleteWidget(deviceId: string) {
  const [isDeleting, setIsDeleting] = useState(false);
  const deleteWidget = async (widgetId: string) => {
    setIsDeleting(true);
    try {
      await apiClient.delete(`/api/v1/devices/widgets/${widgetId}`, voidSchema);
      refreshDeviceWidgets(deviceId);
      void globalMutate(`/api/v1/devices/widgets/${widgetId}`, undefined, false);
    } finally {
      setIsDeleting(false);
    }
  };
  return { deleteWidget, isDeleting };
}

export function useWidgetState(deviceId: string) {
  const [isUpdating, setIsUpdating] = useState(false);
  const setWidgetState = async (widgetId: string, enabled: boolean) => {
    setIsUpdating(true);
    try {
      await apiClient.put(
        `/api/v1/devices/widgets/${widgetId}/state`,
        widgetStateRequestSchema,
        { enabled },
        voidSchema,
      );
      refreshDeviceWidgets(deviceId);
      void globalMutate(`/api/v1/devices/widgets/${widgetId}`);
    } finally {
      setIsUpdating(false);
    }
  };
  return { setWidgetState, isUpdating };
}

export function useWidgetAction(deviceId: string) {
  const [pendingWidgetId, setPendingWidgetId] = useState<string | null>(null);
  const executeWidgetAction = async (widgetId: string, value: boolean | number | string) => {
    setPendingWidgetId(widgetId);
    try {
      await apiClient.post(
        `/api/v1/devices/widgets/${widgetId}/action`,
        z.object({ value: z.union([z.boolean(), z.number().finite(), z.string().max(512)]) }),
        { value },
        voidSchema,
      );
      refreshDeviceDashboards(deviceId);
    } finally {
      setPendingWidgetId(null);
    }
  };
  return { executeWidgetAction, pendingWidgetId, isPending: pendingWidgetId !== null, deviceId };
}
