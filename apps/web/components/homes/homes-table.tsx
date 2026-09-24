'use client';

import { Badge } from '@workspace/ui/badge';
import { Button, buttonVariants } from '@workspace/ui/button';
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from '@workspace/ui/context-menu';
import { Skeleton } from '@workspace/ui/skeleton';
import { Spinner } from '@workspace/ui/spinner';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/table';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@workspace/ui/tooltip';
import { CheckCircle2, ExternalLink, Eye, Pencil, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { DeleteHomeDialog } from '@/components/homes/delete-home-dialog';
import { EditHomeDialog } from '@/components/homes/edit-home-dialog';
import { DataTableFrame } from '@/components/patterns/data-table-frame';
import { useCurrentHome } from '@/components/providers/current-home-provider';
import { getHomeIconComponent } from '@/components/ui/icon-picker';
import { handleApiError } from '@/lib/api/handle-api-error';
import type { HomeDto } from '@/lib/schemas/homes';

interface HomesTableProps {
  items?: HomeDto[];
  isLoading?: boolean;
  onRefresh?: () => void;
}

export function HomesTable({ items = [], isLoading, onRefresh }: HomesTableProps) {
  const router = useRouter();
  const { currentHomeId, selectCurrentHome, switchingHomeId } = useCurrentHome();
  const [editingHome, setEditingHome] = useState<HomeDto | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [deletingHome, setDeletingHome] = useState<{ id: string; name: string } | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const handleEdit = (home: HomeDto) => {
    setEditingHome(home);
    setIsEditDialogOpen(true);
  };

  const handleDelete = (id: string, name: string) => {
    setDeletingHome({ id, name });
    setIsDeleteDialogOpen(true);
  };

  const handleSelectCurrent = async (home: HomeDto) => {
    try {
      await selectCurrentHome(home.id);
      toast.success(`Set "${home.name}" as current home`);
    } catch (err) {
      handleApiError(err, 'Failed to set home as current');
    }
  };

  return (
    <TooltipProvider delay={300}>
      <DataTableFrame label="Homes">
        <Table
          density="comfortable"
          className="w-full table-fixed min-w-160"
        >
          <TableHeader>
            <TableRow>
              <TableHead className="w-[30%]">Name</TableHead>
              <TableHead className="w-[20%]">Role</TableHead>
              <TableHead className="w-[25%]">Data Source</TableHead>
              <TableHead className="w-[25%] text-right">Actions</TableHead>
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
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-40" />
                  </TableCell>
                  <TableCell className="text-right">
                    <Skeleton className="h-8 w-16 ml-auto" />
                  </TableCell>
                </TableRow>
              ))
            ) : items.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="h-24 text-center text-muted-foreground"
                >
                  No homes available.
                </TableCell>
              </TableRow>
            ) : (
              items.map((home) => (
                <ContextMenu key={home.id}>
                  <ContextMenuTrigger
                    render={
                      <TableRow
                        className="h-12 cursor-pointer hover:bg-muted/50"
                        onDoubleClick={() => router.push(`/homes/${home.id}`)}
                      />
                    }
                  >
                    <TableCell className="font-medium truncate">
                      <div className="flex items-center gap-2 truncate">
                        {(() => {
                          const IconComponent = getHomeIconComponent(home.icon);
                          return <IconComponent className="size-4 shrink-0 text-foreground" />;
                        })()}
                        <span className="truncate">{home.name}</span>
                        {home.id === currentHomeId && (
                          <Badge
                            variant="default"
                            className="ml-1 shrink-0"
                          >
                            Current
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {home.isOwner ? (
                        <Badge variant="default">Owner</Badge>
                      ) : home.canManage ? (
                        <Badge variant="secondary">Manager</Badge>
                      ) : (
                        <Badge variant="outline">Member</Badge>
                      )}
                    </TableCell>
                    <TableCell className="truncate">
                      {home.dataSource?.name || home.dataSource?.id ? (
                        <div className="flex items-center min-w-0 truncate">
                          <span className="truncate">{home.dataSource?.name ?? home.dataSource?.id}</span>
                          <Link
                            href={`/data-sources/${home.dataSource.id}`}
                            className={buttonVariants({ size: 'xs', variant: 'link' })}
                          >
                            <ExternalLink />
                            View
                          </Link>
                        </div>
                      ) : (
                        <span className="text-muted-foreground text-xs">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        {home.id !== currentHomeId && (
                          <Button
                            variant="outline"
                            size="xs"
                            disabled={switchingHomeId === home.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              void handleSelectCurrent(home);
                            }}
                          >
                            {switchingHomeId === home.id ? (
                              <Spinner data-icon="inline-start" />
                            ) : (
                              <CheckCircle2
                                data-icon="inline-start"
                                className="size-3.5"
                              />
                            )}
                            Set as current
                          </Button>
                        )}
                        <Tooltip>
                          <TooltipTrigger
                            render={
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  router.push(`/homes/${home.id}`);
                                }}
                              >
                                <Eye />
                                <span className="sr-only">Details</span>
                              </Button>
                            }
                          />
                          <TooltipContent>Details</TooltipContent>
                        </Tooltip>
                        {home.canManage && (
                          <Tooltip>
                            <TooltipTrigger
                              render={
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleEdit(home);
                                  }}
                                >
                                  <Pencil />
                                  <span className="sr-only">Edit</span>
                                </Button>
                              }
                            />
                            <TooltipContent>Edit</TooltipContent>
                          </Tooltip>
                        )}
                        {home.isOwner && (
                          <Tooltip>
                            <TooltipTrigger
                              render={
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="text-destructive hover:text-destructive"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDelete(home.id, home.name);
                                  }}
                                >
                                  <Trash2 />
                                  <span className="sr-only">Delete</span>
                                </Button>
                              }
                            />
                            <TooltipContent>Delete</TooltipContent>
                          </Tooltip>
                        )}
                      </div>
                    </TableCell>
                  </ContextMenuTrigger>
                  <ContextMenuContent>
                    {home.id !== currentHomeId ? (
                      <ContextMenuItem
                        disabled={switchingHomeId === home.id}
                        onClick={() => void handleSelectCurrent(home)}
                      >
                        {switchingHomeId === home.id ? (
                          <Spinner data-icon="inline-start" />
                        ) : (
                          <CheckCircle2 data-icon="inline-start" />
                        )}
                        Set as current
                      </ContextMenuItem>
                    ) : (
                      <ContextMenuItem disabled>
                        <CheckCircle2 data-icon="inline-start" />
                        Current Home
                      </ContextMenuItem>
                    )}
                    <ContextMenuItem onClick={() => router.push(`/homes/${home.id}`)}>
                      <Eye data-icon="inline-start" />
                      Details
                    </ContextMenuItem>
                    {home.canManage && (
                      <ContextMenuItem onClick={() => handleEdit(home)}>
                        <Pencil data-icon="inline-start" />
                        Edit
                      </ContextMenuItem>
                    )}
                    {home.isOwner && (
                      <ContextMenuItem
                        variant="destructive"
                        onClick={() => handleDelete(home.id, home.name)}
                      >
                        <Trash2 data-icon="inline-start" />
                        Delete
                      </ContextMenuItem>
                    )}
                  </ContextMenuContent>
                </ContextMenu>
              ))
            )}
          </TableBody>
        </Table>
      </DataTableFrame>

      <EditHomeDialog
        home={editingHome}
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        onSuccess={onRefresh}
      />

      <DeleteHomeDialog
        homeId={deletingHome?.id ?? null}
        homeName={deletingHome?.name}
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onSuccess={onRefresh}
      />
    </TooltipProvider>
  );
}
