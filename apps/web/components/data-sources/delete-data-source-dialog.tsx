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
import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useDeleteDataSource } from '@/hooks/api/use-data-sources';
import { handleApiError } from '@/lib/api/handle-api-error';

interface DeleteDataSourceDialogProps {
  brokerId: string | null;
  brokerName?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function DeleteDataSourceDialog({
  brokerId,
  brokerName,
  open,
  onOpenChange,
  onSuccess,
}: DeleteDataSourceDialogProps) {
  const { deleteDataSource, isDeleting } = useDeleteDataSource(brokerId ?? undefined);

  const handleDelete = async () => {
    if (!brokerId) return;

    try {
      await deleteDataSource(brokerId);
      toast.success('Data source deleted successfully');
      onOpenChange(false);
      onSuccess?.();
    } catch (err) {
      handleApiError(err, 'Failed to delete data source');
    }
  };

  return (
    <AlertDialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Data Source</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete{' '}
            {brokerName ? <strong className="font-semibold text-foreground">{brokerName}</strong> : 'this data source'}?
            This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={isDeleting}
            onClick={handleDelete}
          >
            {isDeleting ? <Spinner /> : <Trash2 data-icon="inline-start" />}
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
