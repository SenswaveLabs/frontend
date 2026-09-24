'use client';

import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from '@workspace/ui/context-menu';
import { IconAction } from '@workspace/ui/icon-action';
import { Skeleton } from '@workspace/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/table';
import { Pencil, Trash2 } from 'lucide-react';
import { RoomDto } from '@/lib/schemas/rooms';

interface RoomsTableProps {
  items: RoomDto[];
  canManage?: boolean;
  isLoading?: boolean;
  onEdit: (room: RoomDto) => void;
  onDelete: (room: RoomDto) => void;
}

export function RoomsTable({ items, canManage = true, isLoading = false, onEdit, onDelete }: RoomsTableProps) {
  return (
    <div className="rounded-md border">
      <Table density="comfortable">
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            {canManage && <TableHead className="w-25 text-right">Actions</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading
            ? Array.from({ length: 5 }).map((_, i) => (
                <TableRow
                  key={`room-skel-${i}`}
                  className="h-12"
                >
                  <TableCell>
                    <Skeleton className="h-4 w-36" />
                  </TableCell>
                  {canManage && (
                    <TableCell className="text-right">
                      <Skeleton className="h-8 w-17 ml-auto" />
                    </TableCell>
                  )}
                </TableRow>
              ))
            : items.map((room) => {
                const cells = (
                  <>
                    <TableCell className="font-medium">{room.name}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <IconAction
                          label="Edit room"
                          icon={Pencil}
                          variant="ghost"
                          onClick={() => onEdit(room)}
                        />
                        <IconAction
                          label="Delete room"
                          icon={Trash2}
                          variant="ghost"
                          className="text-destructive hover:text-destructive"
                          onClick={() => onDelete(room)}
                        />
                      </div>
                    </TableCell>
                  </>
                );

                if (!canManage) {
                  return (
                    <TableRow
                      key={room.id ?? room.name}
                      className="h-12"
                    >
                      <TableCell className="font-medium">{room.name}</TableCell>
                    </TableRow>
                  );
                }

                return (
                  <ContextMenu key={room.id ?? room.name}>
                    <ContextMenuTrigger render={<TableRow className="h-12" />}>{cells}</ContextMenuTrigger>
                    <ContextMenuContent>
                      <ContextMenuItem onClick={() => onEdit(room)}>
                        <Pencil data-icon="inline-start" />
                        Edit
                      </ContextMenuItem>
                      <ContextMenuItem
                        variant="destructive"
                        onClick={() => onDelete(room)}
                      >
                        <Trash2 data-icon="inline-start" />
                        Delete
                      </ContextMenuItem>
                    </ContextMenuContent>
                  </ContextMenu>
                );
              })}
        </TableBody>
      </Table>
    </div>
  );
}
