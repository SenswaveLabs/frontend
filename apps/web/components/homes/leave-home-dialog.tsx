'use client';

import { LogOut } from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmActionDialog } from '@/components/patterns/confirm-action-dialog';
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
    <ConfirmActionDialog
      open={open}
      onOpenChange={onOpenChange}
      pending={isLeaving}
      title={`Leave ${homeName ?? 'Home'}?`}
      description="Are you sure you want to leave this home? You will lose access to all devices and rooms in this home."
      actionLabel="Leave Home"
      actionIcon={LogOut}
      onAction={handleLeave}
    />
  );
}
