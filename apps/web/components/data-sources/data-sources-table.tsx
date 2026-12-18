'use client';

import { Button } from '@workspace/ui/button';
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from '@workspace/ui/context-menu';
import { Skeleton } from '@workspace/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/table';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@workspace/ui/tooltip';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { DeleteDataSourceDialog } from '@/components/data-sources/delete-data-source-dialog';
import { EditDataSourceDialog } from '@/components/data-sources/edit-data-source-dialog';
import { DataTableFrame } from '@/components/patterns/data-table-frame';
import { formatDate } from '@/lib/utils/date';
import type { BrokerDto } from '../../lib/schemas/data-sources';

interface DataSourcesTableProps {
  items?: BrokerDto[];
  isLoading?: boolean;
}

export function DataSourcesTable({ items = [], isLoading }: DataSourcesTableProps) {
  const router = useRouter();
  const [editingBrokerId, setEditingBrokerId] = useState<string | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [deletingBroker, setDeletingBroker] = useState<{ id: string; name: string } | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const handleEdit = (id: string) => {
    setEditingBrokerId(id);
    setIsEditDialogOpen(true);
  };

  const handleDelete = (id: string, name: string) => {
    setDeletingBroker({ id, name });
    setIsDeleteDialogOpen(true);
  };

  return (
    <TooltipProvider delay={300}>
      <DataTableFrame label="Data sources">
        <Table
          density="comfortable"
          className="w-full table-fixed min-w-160"
        >
          <TableHeader>
            <TableRow>
              <TableHead className="w-[25%]">Name</TableHead>
              <TableHead className="w-[35%]">Server</TableHead>
              <TableHead className="w-[15%]">Created At</TableHead>
              <TableHead className="w-[15%]">Updated At</TableHead>
              <TableHead className="w-[10%] text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <TableRow
                  key={`skeleton-row-${index}`}
                  className="h-12"
                >
                  <TableCell>
                    <Skeleton className="h-4 w-3/4 max-w-36" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-6 w-4/5 max-w-56 rounded" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-28" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-28" />
                  </TableCell>
                  <TableCell className="text-right">
                    <Skeleton className="h-8 w-16 ml-auto" />
                  </TableCell>
                </TableRow>
              ))
            ) : items.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="h-24 text-center text-muted-foreground"
                >
                  No data sources available.
                </TableCell>
              </TableRow>
            ) : (
              items.map((broker) => (
                <ContextMenu key={broker.id}>
                  <ContextMenuTrigger
                    render={
                      <TableRow
                        className="h-12 cursor-pointer hover:bg-muted/50"
                        onDoubleClick={() => router.push(`/data-sources/${broker.id}`)}
                      />
                    }
                  >
                    <TableCell className="font-medium truncate">{broker.name}</TableCell>
                    <TableCell className="truncate">
                      <code className="inline-flex max-w-full items-center truncate rounded border border-border bg-muted px-2 py-0.5 align-middle text-xs text-muted-foreground">
                        {broker.server}
                      </code>
                    </TableCell>
                    <TableCell className="text-muted-foreground whitespace-nowrap">
                      {formatDate(broker.createdAt)}
                    </TableCell>
                    <TableCell className="text-muted-foreground whitespace-nowrap">
                      {formatDate(broker.updatedAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Tooltip>
                          <TooltipTrigger
                            render={
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  router.push(`/data-sources/${broker.id}`);
                                }}
                              >
                                <Eye />
                                <span className="sr-only">Details</span>
                              </Button>
                            }
                          />
                          <TooltipContent>Details</TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger
                            render={
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEdit(broker.id);
                                }}
                              >
                                <Pencil />
                                <span className="sr-only">Edit</span>
                              </Button>
                            }
                          />
                          <TooltipContent>Edit</TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger
                            render={
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-destructive hover:text-destructive"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDelete(broker.id, broker.name);
                                }}
                              >
                                <Trash2 />
                                <span className="sr-only">Delete</span>
                              </Button>
                            }
                          />
                          <TooltipContent>Delete</TooltipContent>
                        </Tooltip>
                      </div>
                    </TableCell>
                  </ContextMenuTrigger>
                  <ContextMenuContent>
                    <ContextMenuItem onClick={() => router.push(`/data-sources/${broker.id}`)}>
                      <Eye data-icon="inline-start" />
                      Details
                    </ContextMenuItem>
                    <ContextMenuItem onClick={() => handleEdit(broker.id)}>
                      <Pencil data-icon="inline-start" />
                      Edit
                    </ContextMenuItem>
                    <ContextMenuItem
                      variant="destructive"
                      onClick={() => handleDelete(broker.id, broker.name)}
                    >
                      <Trash2 data-icon="inline-start" />
                      Delete
                    </ContextMenuItem>
                  </ContextMenuContent>
                </ContextMenu>
              ))
            )}
          </TableBody>
        </Table>
      </DataTableFrame>

      <EditDataSourceDialog
        brokerId={editingBrokerId}
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
      />

      <DeleteDataSourceDialog
        brokerId={deletingBroker?.id ?? null}
        brokerName={deletingBroker?.name}
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      />
    </TooltipProvider>
  );
}
