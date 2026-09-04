'use client';

import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmActionDialog } from '@/components/patterns/confirm-action-dialog';
import { useDeleteOperation } from '@/hooks/api/use-operations';
import { handleApiError } from '@/lib/api/handle-api-error';

export function DeleteOperationDialog({
  deviceId,
  operation,
  open,
  onOpenChange,
  onSuccess,
}: {
  deviceId: string;
  operation: { id: string; name: string } | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}) {
  const { deleteOperation, isDeleting } = useDeleteOperation(deviceId);

  const handleDelete = async () => {
    if (!operation) return;
    try {
      await deleteOperation(operation.id);
      toast.success(`Operation "${operation.name}" deleted successfully`);
      onOpenChange(false);
      onSuccess?.();
    } catch (error) {
      handleApiError(error, 'Failed to delete operation');
    }
  };

  return (
    <ConfirmActionDialog
      open={open}
      onOpenChange={onOpenChange}
      pending={isDeleting}
      disabled={!operation}
      title="Delete Operation"
      description={
        <>
          Delete <strong className="text-foreground">{operation?.name ?? 'this operation'}</strong>? This action cannot
          be undone. Operations used by a widget or device tile cannot be deleted.
        </>
      }
      actionLabel="Delete Operation"
      actionIcon={Trash2}
      onAction={handleDelete}
    />
  );
}
