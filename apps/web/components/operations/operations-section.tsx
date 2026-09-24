'use client';

import { Alert, AlertAction, AlertDescription, AlertTitle } from '@workspace/ui/alert';
import { Badge } from '@workspace/ui/badge';
import { Button } from '@workspace/ui/button';
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@workspace/ui/card';
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from '@workspace/ui/context-menu';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@workspace/ui/empty';
import { Skeleton } from '@workspace/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/table';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@workspace/ui/tooltip';
import { AlertCircle, Eye, Plus, Trash2, Wrench } from 'lucide-react';
import { useState } from 'react';
import { DataPagination } from '@/components/data-pagination';
import { CreateOperationDialog } from '@/components/operations/create-operation-dialog';
import { DeleteOperationDialog } from '@/components/operations/delete-operation-dialog';
import { OperationDetailsDialog } from '@/components/operations/operation-details-dialog';
import { useOperations } from '@/hooks/api/use-operations';
import type { OperationListItem } from '@/lib/schemas/operations';

interface OperationsSectionProps {
  deviceId: string;
  canManage: boolean;
}

export function OperationsSection({ deviceId, canManage }: OperationsSectionProps) {
  const [page, setPage] = useState(1);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [operationToView, setOperationToView] = useState<OperationListItem | null>(null);
  const [operationToDelete, setOperationToDelete] = useState<OperationListItem | null>(null);
  const pageSize = 5;
  const { operations, isLoading, error, refresh } = useOperations(deviceId, page, pageSize);
  const items = operations?.items ?? [];

  return (
    <TooltipProvider delay={300}>
      <Card>
        <CardHeader>
          <CardTitle>Operations</CardTitle>
          {canManage && (
            <CardAction>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setIsCreateDialogOpen(true)}
              >
                <Plus data-icon="inline-start" /> Add Operation
              </Button>
            </CardAction>
          )}
        </CardHeader>
        <CardContent>
          {error ? (
            <Alert variant="destructive">
              <AlertCircle />
              <AlertTitle>Could not load operations</AlertTitle>
              <AlertDescription>{error.message}</AlertDescription>
              <AlertAction>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => void refresh()}
                >
                  Retry
                </Button>
              </AlertAction>
            </Alert>
          ) : isLoading ? (
            <div className="rounded-md border">
              <Table density="compact">
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {Array.from({ length: 3 }, (_, index) => (
                    <TableRow
                      key={index}
                      className="h-12"
                    >
                      <TableCell>
                        <Skeleton className="h-4 w-48" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-5 w-20" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="ml-auto h-8 w-20" />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : items.length === 0 ? (
            <Empty className="border border-dashed py-8">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Wrench />
                </EmptyMedia>
                <EmptyTitle>No operations yet</EmptyTitle>
                <EmptyDescription>This device does not have any configured operations.</EmptyDescription>
              </EmptyHeader>
              {canManage && (
                <EmptyContent>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setIsCreateDialogOpen(true)}
                  >
                    <Plus data-icon="inline-start" /> Add Operation
                  </Button>
                </EmptyContent>
              )}
            </Empty>
          ) : (
            <div className="rounded-md border">
              <Table density="compact">
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((operation) => (
                    <ContextMenu key={operation.id}>
                      <ContextMenuTrigger render={<TableRow className="h-12" />}>
                        <TableCell className="font-medium">{operation.name}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{operation.type}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex justify-end gap-1">
                            <Tooltip>
                              <TooltipTrigger
                                render={
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => setOperationToView(operation)}
                                  >
                                    <Eye />
                                    <span className="sr-only">Details</span>
                                  </Button>
                                }
                              />
                              <TooltipContent>Details</TooltipContent>
                            </Tooltip>
                            {canManage && (
                              <Tooltip>
                                <TooltipTrigger
                                  render={
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => setOperationToDelete(operation)}
                                    >
                                      <Trash2 className="text-destructive" />
                                      <span className="sr-only">Delete</span>
                                    </Button>
                                  }
                                />
                                <TooltipContent>Delete operation</TooltipContent>
                              </Tooltip>
                            )}
                          </div>
                        </TableCell>
                      </ContextMenuTrigger>
                      <ContextMenuContent>
                        <ContextMenuItem onClick={() => setOperationToView(operation)}>
                          <Eye data-icon="inline-start" />
                          Details
                        </ContextMenuItem>
                        {canManage && (
                          <ContextMenuItem
                            variant="destructive"
                            onClick={() => setOperationToDelete(operation)}
                          >
                            <Trash2 data-icon="inline-start" />
                            Delete
                          </ContextMenuItem>
                        )}
                      </ContextMenuContent>
                    </ContextMenu>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
          {!error && !isLoading && operations && operations.totalCount > 0 && (
            <div className="mt-4">
              <DataPagination
                page={page}
                pageSize={pageSize}
                itemCount={items.length}
                totalCount={operations.totalCount}
                onPageChange={setPage}
              />
            </div>
          )}
        </CardContent>
      </Card>

      <CreateOperationDialog
        deviceId={deviceId}
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        onSuccess={() => void refresh()}
      />
      <OperationDetailsDialog
        deviceId={deviceId}
        operationId={operationToView?.id ?? null}
        canManage={canManage}
        open={Boolean(operationToView)}
        onOpenChange={(open) => !open && setOperationToView(null)}
        onDeleted={() => void refresh()}
      />
      <DeleteOperationDialog
        deviceId={deviceId}
        operation={operationToDelete}
        open={Boolean(operationToDelete)}
        onOpenChange={(open) => !open && setOperationToDelete(null)}
        onSuccess={() => void refresh()}
      />
    </TooltipProvider>
  );
}
