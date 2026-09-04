'use client';

import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmActionDialog } from '@/components/patterns/confirm-action-dialog';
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
    <ConfirmActionDialog
      open={open}
      onOpenChange={onOpenChange}
      pending={isDeleting}
      title="Delete Room"
      description={
        <>
          Are you sure you want to delete{' '}
          {room ? <strong className="font-semibold text-foreground">{room.name}</strong> : 'this room'}? Devices
          assigned to this room will remain in your home, but will no longer be assigned to any room.
        </>
      }
      actionLabel="Delete Room"
      actionIcon={Trash2}
      onAction={handleDelete}
    />
  );
}
