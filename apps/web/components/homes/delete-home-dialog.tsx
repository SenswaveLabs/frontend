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
    <AlertDialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Home</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete{' '}
            {homeName ? <strong className="font-semibold text-foreground">{homeName}</strong> : 'this home'}? This
            action cannot be undone.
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
