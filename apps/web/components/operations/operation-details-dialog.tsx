'use client';

import { Alert, AlertDescription, AlertTitle } from '@workspace/ui/alert';
import { Badge } from '@workspace/ui/badge';
import { Button } from '@workspace/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@workspace/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@workspace/ui/dialog';
import { Skeleton } from '@workspace/ui/skeleton';
import { AlertCircle, Trash2 } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { DeleteOperationDialog } from '@/components/operations/delete-operation-dialog';
import { useOperation } from '@/hooks/api/use-operations';
import type { OperationDetails } from '@/lib/schemas/operations';

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right font-medium">{children}</span>
    </div>
  );
}

function formatMapping(value: boolean | number | string | undefined) {
  if (value === undefined) return 'Default';
  return typeof value === 'string' ? `“${value}”` : String(value);
}

function formatLimit(value: number | undefined, side: 'min' | 'max', integer = false) {
  if (value === undefined) return 'Unbounded';
  if (integer && ((side === 'min' && value === -2147483648) || (side === 'max' && value === 2147483647))) {
    return 'Unbounded';
  }
  if (!integer && ((side === 'min' && value <= -1e308) || (side === 'max' && value >= 1e308))) {
    return 'Unbounded';
  }
  return value;
}

function TypeConfiguration({ operation }: { operation: OperationDetails }) {
  switch (operation.type) {
    case 'Boolean':
      return (
        <>
          <DetailRow label="True value">{formatMapping(operation.configuration.trueValue)}</DetailRow>
          <DetailRow label="False value">{formatMapping(operation.configuration.falseValue)}</DetailRow>
        </>
      );
    case 'Number':
      return (
        <>
          <DetailRow label="Decimal separator">{operation.configuration.decimalSeparator}</DetailRow>
          <DetailRow label="Minimum">{formatLimit(operation.configuration.min, 'min')}</DetailRow>
          <DetailRow label="Maximum">{formatLimit(operation.configuration.max, 'max')}</DetailRow>
        </>
      );
    case 'Integer':
      return (
        <>
          <DetailRow label="Minimum">{formatLimit(operation.configuration.min, 'min', true)}</DetailRow>
          <DetailRow label="Maximum">{formatLimit(operation.configuration.max, 'max', true)}</DetailRow>
        </>
      );
    case 'Options':
      return (
        <div className="flex flex-col gap-2">
          <span className="text-muted-foreground">Available options</span>
          {operation.configuration.options.map((option) => (
            <div
              key={option.name}
              className="flex items-center justify-between gap-4 rounded-md border px-3 py-2"
            >
              <span className="font-medium">{option.name}</span>
              <code className="text-xs">{formatMapping(option.value)}</code>
            </div>
          ))}
        </div>
      );
    case 'Text':
      return <DetailRow label="Value format">Text</DetailRow>;
    case 'HexColor':
      return <DetailRow label="Value format">Hex color</DetailRow>;
  }
}

interface OperationDetailsDialogProps {
  deviceId: string;
  operationId: string | null;
  canManage: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDeleted: () => void;
}

export function OperationDetailsDialog({
  deviceId,
  operationId,
  canManage,
  open,
  onOpenChange,
  onDeleted,
}: OperationDetailsDialogProps) {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const { operation, isLoading, error, refresh } = useOperation(open ? operationId : null);

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={onOpenChange}
      >
        <DialogContent className="max-h-[calc(100svh-3rem)] overflow-y-auto sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>{operation?.name ?? 'Operation details'}</DialogTitle>
            <DialogDescription>Read-only MQTT configuration for this device function.</DialogDescription>
          </DialogHeader>
          {isLoading ? (
            <div className="flex flex-col gap-4">
              <Skeleton className="h-40 w-full" />
              <Skeleton className="h-48 w-full" />
            </div>
          ) : error || !operation ? (
            <Alert variant="destructive">
              <AlertCircle />
              <AlertTitle>Could not load operation</AlertTitle>
              <AlertDescription className="flex items-center justify-between gap-3">
                <span>{error?.message ?? 'Operation not found.'}</span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => void refresh()}
                >
                  Retry
                </Button>
              </AlertDescription>
            </Alert>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="grid gap-4 md:grid-cols-2">
                <Card size="sm">
                  <CardHeader>
                    <CardTitle>General information</CardTitle>
                    <CardDescription>Identity and MQTT binding.</CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-4">
                    <DetailRow label="Name">{operation.name}</DetailRow>
                    <DetailRow label="Type">
                      <Badge variant="secondary">{operation.type}</Badge>
                    </DetailRow>
                    <DetailRow label="MQTT topic">
                      <code className="text-xs">{operation.topic}</code>
                    </DetailRow>
                  </CardContent>
                </Card>
                <Card size="sm">
                  <CardHeader>
                    <CardTitle>Payload mapping</CardTitle>
                    <CardDescription>How the value is located and persisted.</CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-4">
                    <DetailRow label="Payload format">
                      <Badge variant="outline">{operation.configuration.isJson ? 'JSON' : 'Plain'}</Badge>
                    </DetailRow>
                    {operation.configuration.isJson && (
                      <DetailRow label="JSON path">
                        <code className="text-xs">{operation.configuration.jsonNames.join(' → ')}</code>
                      </DetailRow>
                    )}
                    <DetailRow label="Save on user action">
                      {operation.configuration.saveOnUserAction ? 'Yes' : 'No'}
                    </DetailRow>
                  </CardContent>
                </Card>
              </div>
              <Card size="sm">
                <CardHeader>
                  <CardTitle>{operation.type} configuration</CardTitle>
                  <CardDescription>Type-specific validation and value mapping.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  <TypeConfiguration operation={operation} />
                </CardContent>
              </Card>
              {canManage && (
                <div className="flex justify-end">
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => setDeleteOpen(true)}
                  >
                    <Trash2 data-icon="inline-start" /> Delete
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
      <DeleteOperationDialog
        deviceId={deviceId}
        operation={operation ? { id: operation.id, name: operation.name } : null}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onSuccess={() => {
          onOpenChange(false);
          onDeleted();
        }}
      />
    </>
  );
}
