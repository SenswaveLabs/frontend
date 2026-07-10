'use client';

import { Button } from '@workspace/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@workspace/ui/card';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@workspace/ui/empty';
import { TooltipProvider } from '@workspace/ui/tooltip';
import { DoorClosed, Plus } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { DataPagination } from '@/components/data-pagination';
import { DeleteRoomDialog } from '@/components/rooms/delete-room-dialog';
import { RoomFormDialog } from '@/components/rooms/room-form-dialog';
import { RoomsTable } from '@/components/rooms/rooms-table';
import { RoomDto } from '@/lib/schemas/rooms';

interface RoomsCardProps {
  homeId: string;
  rooms?: RoomDto[] | null;
  canManage?: boolean;
  isLoading?: boolean;
  onRefresh?: () => void;
}

const PAGE_SIZE = 5;

export function RoomsCard({ homeId, rooms, canManage = true, isLoading = false, onRefresh }: RoomsCardProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<RoomDto | null>(null);

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deletingRoom, setDeletingRoom] = useState<RoomDto | null>(null);

  const [page, setPage] = useState(1);

  const sortedRooms = useMemo(() => {
    if (!rooms) return [];
    return [...rooms].sort((a, b) => (a.name ?? '').localeCompare(b.name ?? ''));
  }, [rooms]);

  const totalPages = Math.max(1, Math.ceil(sortedRooms.length / PAGE_SIZE));

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  const paginatedRooms = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return sortedRooms.slice(start, start + PAGE_SIZE);
  }, [sortedRooms, page]);

  const handleAddClick = () => {
    setEditingRoom(null);
    setIsFormOpen(true);
  };

  const handleEditClick = (room: RoomDto) => {
    setEditingRoom(room);
    setIsFormOpen(true);
  };

  const handleDeleteClick = (room: RoomDto) => {
    setDeletingRoom(room);
    setIsDeleteOpen(true);
  };

  return (
    <TooltipProvider delay={300}>
      <Card className="flex flex-col h-full w-full">
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle>Rooms</CardTitle>
          {canManage && (
            <Button
              size="sm"
              variant="outline"
              onClick={handleAddClick}
            >
              <Plus data-icon="inline-start" />
              Add Room
            </Button>
          )}
        </CardHeader>

        <CardContent className="flex flex-col flex-1 justify-between gap-4">
          {isLoading || sortedRooms.length > 0 ? (
            <div className="flex flex-col justify-between flex-1 gap-4">
              <RoomsTable
                items={paginatedRooms}
                canManage={canManage}
                isLoading={isLoading}
                onEdit={handleEditClick}
                onDelete={handleDeleteClick}
              />

              {!isLoading && sortedRooms.length > PAGE_SIZE && (
                <DataPagination
                  page={page}
                  pageSize={PAGE_SIZE}
                  itemCount={paginatedRooms.length}
                  totalCount={sortedRooms.length}
                  isLoading={isLoading}
                  onPageChange={setPage}
                />
              )}
            </div>
          ) : (
            <Empty className="border border-dashed py-8 flex-1 justify-center">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <DoorClosed />
                </EmptyMedia>
                <EmptyTitle>No rooms added yet</EmptyTitle>
                <EmptyDescription>
                  {canManage
                    ? 'Add rooms to organize your smart devices and manage them easily.'
                    : 'No rooms have been added to this home yet.'}
                </EmptyDescription>
              </EmptyHeader>
              {canManage && (
                <EmptyContent>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleAddClick}
                  >
                    <Plus data-icon="inline-start" />
                    Add Room
                  </Button>
                </EmptyContent>
              )}
            </Empty>
          )}
        </CardContent>

        {isFormOpen && (
          <RoomFormDialog
            open={isFormOpen}
            onOpenChange={setIsFormOpen}
            homeId={homeId}
            room={editingRoom}
            onSuccess={onRefresh}
          />
        )}

        {isDeleteOpen && (
          <DeleteRoomDialog
            open={isDeleteOpen}
            onOpenChange={setIsDeleteOpen}
            homeId={homeId}
            room={deletingRoom}
            onSuccess={onRefresh}
          />
        )}
      </Card>
    </TooltipProvider>
  );
}
