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
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => !isDeleting && onOpenChange(nextOpen)}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Operation</AlertDialogTitle>
          <AlertDialogDescription>
            Delete <strong className="text-foreground">{operation?.name ?? 'this operation'}</strong>? This action
            cannot be undone. Operations used by a widget or device tile cannot be deleted.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={isDeleting || !operation}
            onClick={() => void handleDelete()}
          >
            {isDeleting && <Spinner data-icon="inline-start" />} Delete Operation
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
