'use client';

import { Alert, AlertAction, AlertDescription, AlertTitle } from '@workspace/ui/alert';
import { Badge } from '@workspace/ui/badge';
import { Button } from '@workspace/ui/button';
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@workspace/ui/card';
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from '@workspace/ui/context-menu';
import { Skeleton } from '@workspace/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/table';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@workspace/ui/tooltip';
import { AlertCircle, Eye, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { DataPagination } from '@/components/data-pagination';
import { CreateOperationDialog } from '@/components/operations/create-operation-dialog';
import { DeleteOperationDialog } from '@/components/operations/delete-operation-dialog';
import { OperationDetailsDialog } from '@/components/operations/operation-details-dialog';
import { DataTableFrame } from '@/components/patterns/data-table-frame';
import { useOperation, useOperations } from '@/hooks/api/use-operations';
import type { OperationListItem } from '@/lib/schemas/operations';

function OperationConfigurationCells({ operationId }: { operationId: string }) {
  // ponytail: fetch details for five visible rows until the list API includes topic/configuration.
  const { operation, isLoading, error, refresh } = useOperation(operationId);
  return (
    <>
      <TableCell className="max-w-64 whitespace-normal break-all">
        {isLoading ? (
          <Skeleton className="h-4 w-32" />
        ) : operation && !error ? (
          <code className="text-xs">{operation.topic}</code>
        ) : (
          <span className="text-muted-foreground">Unavailable</span>
        )}
      </TableCell>
      <TableCell className="max-w-64 whitespace-normal break-all">
        {isLoading ? (
          <Skeleton className="h-4 w-24" />
        ) : operation && !error ? (
          <div className="flex flex-col gap-1">
            <span>{operation.configuration.isJson ? 'JSON' : 'Plain'}</span>
            {operation.configuration.isJson && (
              <code className="text-xs text-muted-foreground">{operation.configuration.jsonNames.join(' → ')}</code>
            )}
          </div>
        ) : (
          <Button
            size="sm"
            variant="outline"
            aria-label="Retry Operation configuration"
            onClick={() => void refresh()}
          >
            Retry
          </Button>
        )}
      </TableCell>
    </>
  );
}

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
      <Card
        id="operations"
        className="scroll-mt-6"
      >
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
              <AlertDescription>Try again.</AlertDescription>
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
          ) : (
            <DataTableFrame label="Operations">
              <Table
                density="compact"
                className="min-w-180"
              >
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>MQTT topic</TableHead>
                    <TableHead>Payload mapping</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    Array.from({ length: 3 }, (_, index) => (
                      <TableRow
                        key={index}
                        className="h-12"
                      >
                        {Array.from({ length: 5 }, (_, cell) => (
                          <TableCell key={cell}>
                            <Skeleton className="h-4 w-20" />
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : items.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="h-24 text-center text-muted-foreground"
                      >
                        {operations?.totalCount ? 'No Operations on this page.' : 'No Operations configured.'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    items.map((operation) => (
                      <ContextMenu key={operation.id}>
                        <ContextMenuTrigger render={<TableRow className="h-12" />}>
                          <TableCell className="font-medium whitespace-normal break-words">{operation.name}</TableCell>
                          <TableCell>
                            <Badge variant="secondary">{operation.type}</Badge>
                          </TableCell>
                          <OperationConfigurationCells operationId={operation.id} />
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
                    ))
                  )}
                </TableBody>
              </Table>
            </DataTableFrame>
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
