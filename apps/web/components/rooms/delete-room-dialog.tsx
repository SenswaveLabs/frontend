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
import { useDeleteRoom } from '@/hooks/api/use-rooms';
import { handleApiError } from '@/lib/api/handle-api-error';
import { RoomDto } from '@/lib/schemas/rooms';

interface DeleteRoomDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  homeId: string;
  room: RoomDto | null;
  onSuccess?: () => void;
}

export function DeleteRoomDialog({ open, onOpenChange, homeId, room, onSuccess }: DeleteRoomDialogProps) {
  const { deleteRoom, isDeleting } = useDeleteRoom(homeId);

  const handleDelete = async () => {
    if (!room) return;

    try {
      await deleteRoom(room.id);
      toast.success('Room deleted successfully');
      onOpenChange(false);
      onSuccess?.();
    } catch (err) {
      handleApiError(err, 'Failed to delete room');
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
          <AlertDialogTitle>Delete Room</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete{' '}
            {room ? <strong className="font-semibold text-foreground">{room.name}</strong> : 'this room'}? Devices
            assigned to this room will remain in your home, but will no longer be assigned to any room.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={isDeleting}
            onClick={handleDelete}
          >
            {isDeleting ? <Spinner data-icon="inline-start" /> : <Trash2 data-icon="inline-start" />}
            Delete Room
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
