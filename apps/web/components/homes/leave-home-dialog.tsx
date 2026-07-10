'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@workspace/ui/alert-dialog';
import { Spinner } from '@workspace/ui/spinner';
import { toast } from 'sonner';
import { useCurrentHome } from '@/components/providers/current-home-provider';
import { useLeaveHome } from '@/hooks/api/use-home-sharings';
import { handleApiError } from '@/lib/api/handle-api-error';

interface LeaveHomeDialogProps {
  homeId: string;
  homeName?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function LeaveHomeDialog({ homeId, homeName, open, onOpenChange, onSuccess }: LeaveHomeDialogProps) {
  const { leaveHome, isLeaving } = useLeaveHome();
  const { notifyHomeDeletedOrLeft } = useCurrentHome();

  const handleLeave = async () => {
    try {
      await leaveHome(homeId);
      void notifyHomeDeletedOrLeft(homeId);
      toast.success(`You have left ${homeName ?? 'the home'}.`);
      onOpenChange(false);
      onSuccess?.();
    } catch (err) {
      handleApiError(err, 'Failed to leave home.');
    }
  };

  return (
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!isLeaving) {
          onOpenChange(nextOpen);
        }
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Leave {homeName ?? 'Home'}?</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to leave this home? You will lose access to all devices and rooms in this home.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLeaving}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={(e) => {
              e.preventDefault();
              void handleLeave();
            }}
            disabled={isLeaving}
          >
            {isLeaving && <Spinner data-icon="inline-start" />}
            Leave Home
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
