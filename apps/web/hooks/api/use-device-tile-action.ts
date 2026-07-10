import { useCallback, useState } from 'react';
import { toast } from 'sonner';
import { z } from 'zod';
import { apiClient } from '@/lib/api/api-client';
import { ApiError } from '@/lib/api/errors';
import { deviceTileActionRequestSchema } from '@/lib/schemas/dashboard-devices';

const voidSchema = z.unknown();

export interface DeviceTileActionOptions {
  onRefresh?: () => unknown;
  onSuccess?: () => void;
}

export function useDeviceTileAction() {
  const [pendingDevices, setPendingDevices] = useState<Record<string, boolean>>({});

  const isDevicePending = useCallback(
    (deviceId: string) => {
      return Boolean(pendingDevices[deviceId]);
    },
    [pendingDevices],
  );

  const executeAction = useCallback(
    async (deviceId: string, value: boolean | unknown, options?: DeviceTileActionOptions): Promise<boolean> => {
      if (!deviceId) return false;

      setPendingDevices((prev) => ({ ...prev, [deviceId]: true }));

      try {
        await apiClient.post(
          `/api/v1/devices/${deviceId}/tile/action`,
          deviceTileActionRequestSchema,
          { value },
          voidSchema,
        );

        // Revalidate the active dashboard page only
        if (options?.onRefresh) {
          void options.onRefresh();
        }

        options?.onSuccess?.();
        return true;
      } catch (err) {
        if (err instanceof ApiError) {
          if (err.status === 404) {
            toast.error('Device not found or you no longer have access.');
            // Revalidate current page to remove stale device
            if (options?.onRefresh) {
              void options.onRefresh();
            }
          } else if (err.status === 409) {
            toast.error(err.message || 'Device is currently unavailable or offline.');
          } else if (err.status === 400) {
            toast.error(err.message || 'Invalid action or Data Source communication error.');
          } else if (err.status !== 401) {
            toast.error(err.message || 'Failed to perform device action.');
          }
        } else {
          toast.error('An unexpected error occurred while executing the action.');
        }
        return false;
      } finally {
        setPendingDevices((prev) => {
          const next = { ...prev };
          delete next[deviceId];
          return next;
        });
      }
    },
    [],
  );

  return {
    executeAction,
    isDevicePending,
  };
}
