'use client';

import { Button } from '@workspace/ui/button';
import { Skeleton } from '@workspace/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/table';
import { Tooltip, TooltipContent, TooltipTrigger } from '@workspace/ui/tooltip';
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
      <Table>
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
            : items.map((room) => (
                <TableRow
                  key={room.id ?? room.name}
                  className="h-12"
                >
                  <TableCell className="font-medium">{room.name}</TableCell>
                  {canManage && (
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Tooltip>
                          <TooltipTrigger
                            render={
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => onEdit(room)}
                              >
                                <Pencil />
                                <span className="sr-only">Edit room</span>
                              </Button>
                            }
                          />
                          <TooltipContent>Edit room</TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger
                            render={
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => onDelete(room)}
                              >
                                <Trash2 className="text-destructive" />
                                <span className="sr-only">Delete room</span>
                              </Button>
                            }
                          />
                          <TooltipContent>Delete room</TooltipContent>
                        </Tooltip>
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))}
        </TableBody>
      </Table>
    </div>
  );
}
