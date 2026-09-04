'use client';

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@workspace/ui/alert-dialog';
import { Button } from '@workspace/ui/button';
import { Spinner } from '@workspace/ui/spinner';
import { toast } from 'sonner';
import { useDeleteDevice } from '@/hooks/api/use-devices';
import { handleApiError } from '@/lib/api/handle-api-error';

interface DeleteDeviceDialogProps {
  deviceId: string | null;
  deviceName?: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function DeleteDeviceDialog({ deviceId, deviceName, open, onOpenChange, onSuccess }: DeleteDeviceDialogProps) {
  const { deleteDevice, isDeleting } = useDeleteDevice();

  const handleDelete = async () => {
    if (!deviceId) return;
    try {
      await deleteDevice(deviceId);
      toast.success(`Device "${deviceName ?? 'device'}" deleted successfully`);
      onOpenChange(false);
      onSuccess?.();
    } catch (err) {
      handleApiError(err, 'Failed to delete device');
    }
  };

  return (
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!isDeleting) {
          onOpenChange(nextOpen);
        }
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Device</AlertDialogTitle>
          <AlertDialogDescription className="flex flex-col gap-2">
            <span>
              Are you sure you want to delete <strong className="text-foreground">{deviceName ?? 'this device'}</strong>
              ? This action cannot be undone.
            </span>
            <span className="block text-xs text-muted-foreground font-medium">
              Note: Devices linked to active Operations or Dashboards cannot be deleted.
            </span>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={isDeleting || !deviceId}
            onClick={() => void handleDelete()}
          >
            {isDeleting && <Spinner data-icon="inline-start" />}
            Delete Device
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
