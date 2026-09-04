'use client';

import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmActionDialog } from '@/components/patterns/confirm-action-dialog';
import { useCurrentHome } from '@/components/providers/current-home-provider';
import { useDeleteHome } from '@/hooks/api/use-homes';
import { handleApiError } from '@/lib/api/handle-api-error';

interface DeleteHomeDialogProps {
  homeId: string | null;
  homeName?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function DeleteHomeDialog({ homeId, homeName, open, onOpenChange, onSuccess }: DeleteHomeDialogProps) {
  const { deleteHome, isDeleting } = useDeleteHome(homeId ?? undefined);
  const { notifyHomeDeletedOrLeft } = useCurrentHome();

  const handleDelete = async () => {
    if (!homeId) return;

    try {
      await deleteHome(homeId);
      void notifyHomeDeletedOrLeft(homeId);
      toast.success('Home deleted successfully');
      onOpenChange(false);
      onSuccess?.();
    } catch (err) {
      handleApiError(err, 'Failed to delete home');
    }
  };

  return (
    <ConfirmActionDialog
      open={open}
      onOpenChange={onOpenChange}
      pending={isDeleting}
      title="Delete Home"
      description={
        <>
          Are you sure you want to delete{' '}
          {homeName ? <strong className="font-semibold text-foreground">{homeName}</strong> : 'this home'}? This action
          cannot be undone.
        </>
      }
      actionLabel="Delete"
      actionIcon={Trash2}
      onAction={handleDelete}
    />
  );
}
