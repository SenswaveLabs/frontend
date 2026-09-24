'use client';

import { Badge } from '@workspace/ui/badge';
import { Button, buttonVariants } from '@workspace/ui/button';
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from '@workspace/ui/context-menu';
import { cn } from '@workspace/ui/lib/utils';
import { Skeleton } from '@workspace/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/table';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@workspace/ui/tooltip';
import { ExternalLink, Eye, Pencil, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { DeleteDeviceDialog } from '@/components/devices/delete-device-dialog';
import { DeviceFormDialog } from '@/components/devices/device-form-dialog';
import { DataTableFrame } from '@/components/patterns/data-table-frame';
import { getDeviceIconComponent, getHomeIconComponent } from '@/components/ui/icon-picker';
import type { DeviceListItem } from '@/lib/schemas/devices';
import { formatDate } from '@/lib/utils/date';

interface DevicesTableProps {
  items?: DeviceListItem[];
  isLoading?: boolean;
  showHomeColumn?: boolean;
  onRefresh?: () => void;
}

export function DevicesTable({ items = [], isLoading, showHomeColumn = false, onRefresh }: DevicesTableProps) {
  const router = useRouter();

  const [editingDevice, setEditingDevice] = useState<DeviceListItem | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [deletingDevice, setDeletingDevice] = useState<{ id: string; name: string } | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const handleEdit = (device: DeviceListItem) => {
    setEditingDevice(device);
    setIsEditDialogOpen(true);
  };

  const handleDelete = (id: string, name: string) => {
    setDeletingDevice({ id, name });
    setIsDeleteDialogOpen(true);
  };

  return (
    <TooltipProvider delay={300}>
      <DataTableFrame label="Devices">
        <Table
          density="comfortable"
          className="w-full table-fixed min-w-160"
        >
          <TableHeader>
            <TableRow>
              <TableHead className={showHomeColumn ? 'w-[24%]' : 'w-[34%]'}>Name</TableHead>
              {showHomeColumn && <TableHead className="w-[28%]">Home</TableHead>}
              <TableHead className={showHomeColumn ? 'w-[17%]' : 'w-[24%]'}>Room</TableHead>
              <TableHead className={showHomeColumn ? 'w-[16%]' : 'w-[24%]'}>Last Updated</TableHead>
              <TableHead className={cn(showHomeColumn ? 'w-[15%]' : 'w-[18%]', 'text-right')}>Actions</TableHead>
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
                  {showHomeColumn && (
                    <TableCell>
                      <Skeleton className="h-4 w-24" />
                    </TableCell>
                  )}
                  <TableCell>
                    <Skeleton className="h-5 w-20 rounded-full" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell className="text-right">
                    <Skeleton className="h-8 w-16 ml-auto" />
                  </TableCell>
                </TableRow>
              ))
            ) : items.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={showHomeColumn ? 5 : 4}
                  className="h-24 text-center text-muted-foreground"
                >
                  No devices available.
                </TableCell>
              </TableRow>
            ) : (
              items.map((device) => {
                const IconComponent = getDeviceIconComponent(device.icon);
                const HomeIconComponent = getHomeIconComponent(device.home.icon);

                return (
                  <ContextMenu key={device.id}>
                    <ContextMenuTrigger
                      render={
                        <TableRow
                          className="h-12 cursor-pointer hover:bg-muted/50"
                          onDoubleClick={() => router.push(`/devices/${device.id}`)}
                        />
                      }
                    >
                      <TableCell className="font-medium truncate">
                        <div className="flex items-center gap-2 truncate">
                          <IconComponent className="size-4 shrink-0 text-foreground" />
                          <span className="truncate">{device.name}</span>
                        </div>
                      </TableCell>
                      {showHomeColumn && (
                        <TableCell className="truncate">
                          <div className="flex min-w-0 items-center truncate">
                            <HomeIconComponent className="mr-2 size-4 shrink-0 text-foreground" />
                            <span className="truncate font-medium">{device.home.name}</span>
                            <Link
                              href={`/homes/${device.home.id}`}
                              className={buttonVariants({ size: 'xs', variant: 'link' })}
                            >
                              <ExternalLink />
                              View
                            </Link>
                          </div>
                        </TableCell>
                      )}
                      <TableCell className="truncate">
                        {device.room ? (
                          <Badge
                            variant="secondary"
                            className="max-w-full truncate"
                          >
                            {device.room.name}
                          </Badge>
                        ) : (
                          <Badge variant="outline">Unassigned</Badge>
                        )}
                      </TableCell>
                      <TableCell className="truncate text-xs text-muted-foreground">
                        {formatDate(device.updatedAtUtc)}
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
                                    router.push(`/devices/${device.id}`);
                                  }}
                                >
                                  <Eye />
                                  <span className="sr-only">Details</span>
                                </Button>
                              }
                            />
                            <TooltipContent>Details</TooltipContent>
                          </Tooltip>

                          {device.canManage && (
                            <Tooltip>
                              <TooltipTrigger
                                render={
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleEdit(device);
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

                          {device.isOwner && (
                            <Tooltip>
                              <TooltipTrigger
                                render={
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="text-destructive hover:text-destructive"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDelete(device.id, device.name);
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
                      <ContextMenuItem onClick={() => router.push(`/devices/${device.id}`)}>
                        <Eye data-icon="inline-start" />
                        Details
                      </ContextMenuItem>
                      {device.canManage && (
                        <ContextMenuItem onClick={() => handleEdit(device)}>
                          <Pencil data-icon="inline-start" />
                          Edit
                        </ContextMenuItem>
                      )}
                      {device.isOwner && (
                        <ContextMenuItem
                          variant="destructive"
                          onClick={() => handleDelete(device.id, device.name)}
                        >
                          <Trash2 data-icon="inline-start" />
                          Delete
                        </ContextMenuItem>
                      )}
                    </ContextMenuContent>
                  </ContextMenu>
                );
              })
            )}
          </TableBody>
        </Table>
      </DataTableFrame>

      <DeviceFormDialog
        mode="edit"
        device={editingDevice}
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        onSuccess={onRefresh}
      />

      <DeleteDeviceDialog
        deviceId={deletingDevice?.id ?? null}
        deviceName={deletingDevice?.name}
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onSuccess={onRefresh}
      />
    </TooltipProvider>
  );
}
