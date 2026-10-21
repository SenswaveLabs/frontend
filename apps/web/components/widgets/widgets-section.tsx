'use client';

import { Alert, AlertAction, AlertDescription, AlertTitle } from '@workspace/ui/alert';
import { Badge } from '@workspace/ui/badge';
import { Button } from '@workspace/ui/button';
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@workspace/ui/card';
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from '@workspace/ui/context-menu';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@workspace/ui/dialog';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@workspace/ui/empty';
import { Field, FieldError, FieldGroup, FieldLabel } from '@workspace/ui/field';
import { Input } from '@workspace/ui/input';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@workspace/ui/select';
import { Skeleton } from '@workspace/ui/skeleton';
import { Spinner } from '@workspace/ui/spinner';
import { StatusBadge } from '@workspace/ui/status-badge';
import { Switch } from '@workspace/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/table';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@workspace/ui/tooltip';
import { AlertCircle, Eye, Plus, Trash2, Wrench } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { DataPagination } from '@/components/data-pagination';
import { useOperation, useOperations } from '@/hooks/api/use-operations';
import { useCreateWidget, useDeleteWidget, useWidgetState, useWidgets } from '@/hooks/api/use-widgets';
import { handleApiError } from '@/lib/api/handle-api-error';
import { validateWidgetForOperation } from '@/lib/schemas/widget-operation-validation';
import type { CreateWidgetRequest, WidgetType, WidgetV2 } from '@/lib/schemas/widgets';

const compatibleWidgetTypes: Record<string, WidgetType[]> = {
  Boolean: ['Button', 'Switch'],
  Number: ['Button', 'Display', 'Slider', 'TimeSeriesGraph'],
  Integer: ['Button', 'Display', 'Slider', 'TimeSeriesGraph'],
  Text: ['Button', 'Display'],
  HexColor: ['Button', 'Color'],
  Options: ['Button', 'Radio'],
};

function WidgetForm({ deviceId, onSuccess }: { deviceId: string; onSuccess: () => void }) {
  const { operations, isLoading, error, refresh } = useOperations(deviceId, 1, 100);
  const { createWidget, isCreating } = useCreateWidget(deviceId);
  const [operationId, setOperationId] = useState('');
  const [type, setType] = useState<WidgetType>('Button');
  const [name, setName] = useState('');
  const [value, setValue] = useState('');
  const [unit, setUnit] = useState('');
  const [step, setStep] = useState('1');
  const [displayType, setDisplayType] = useState('lines');
  const [initialNumberOfData, setInitialNumberOfData] = useState('100');
  const [radioPresentation, setRadioPresentation] = useState<Record<string, { displayName: string; icon: string }>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const selectedOperation = operations?.items.find((operation) => operation.id === operationId);
  const { operation, isLoading: isLoadingOperation } = useOperation(operationId || null);
  const availableTypes = selectedOperation ? (compatibleWidgetTypes[selectedOperation.type] ?? []) : [];
  const operationItems = (operations?.items ?? []).map((item) => ({
    value: item.id,
    label: `${item.name} (${item.type})`,
  }));
  const actionValueItems =
    operation?.type === 'Boolean'
      ? [
          { value: 'true', label: 'True' },
          { value: 'false', label: 'False' },
        ]
      : operation?.type === 'Options'
        ? operation.configuration.options.map((option) => ({ value: option.name, label: option.name }))
        : [];

  const errorFor = (field: string) => fieldErrors[field];
  const radioOptions =
    operation?.type === 'Options'
      ? operation.configuration.options.map((option) => ({
          optionName: option.name,
          displayName: radioPresentation[option.name]?.displayName ?? option.name,
          icon: radioPresentation[option.name]?.icon ?? 'circle',
        }))
      : [];

  const create = async () => {
    if (!selectedOperation || !operation) return;
    const numericValue = Number(value);
    const buttonValue =
      operation.type === 'Boolean'
        ? value === 'true'
        : operation.type === 'Number' || operation.type === 'Integer'
          ? numericValue
          : value;
    const request =
      type === 'Button'
        ? { operationId, name: name.trim(), type, configuration: { value: buttonValue } }
        : type === 'Display'
          ? { operationId, name: name.trim(), type, configuration: { unit: unit.trim() } }
          : type === 'Switch' || type === 'Color'
            ? { operationId, name: name.trim(), type, configuration: {} }
            : type === 'Slider'
              ? { operationId, name: name.trim(), type, configuration: { step: Number(step) } }
              : type === 'Radio'
                ? { operationId, name: name.trim(), type, configuration: { options: radioOptions } }
                : {
                    operationId,
                    name: name.trim(),
                    type,
                    configuration: {
                      displayUnit: unit.trim(),
                      displayType,
                      initialNumberOfData: Number(initialNumberOfData),
                    },
                  };
    const validation = validateWidgetForOperation(request as CreateWidgetRequest, operation);
    if (!validation.success) {
      setFieldErrors(Object.fromEntries(validation.error.issues.map((issue) => [issue.path.join('.'), issue.message])));
      return;
    }
    setFieldErrors({});
    try {
      await createWidget(validation.data);
      toast.success(`Widget "${name.trim()}" created.`);
      onSuccess();
    } catch (err) {
      handleApiError(err, 'Could not create widget.');
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-32 items-center justify-center gap-2 text-muted-foreground">
        <Spinner />
        Loading operations...
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle />
        <AlertTitle>Could not load operations</AlertTitle>
        <AlertDescription>Try again to choose an operation for this widget.</AlertDescription>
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
    );
  }

  if (operations?.items.length === 0) {
    return (
      <Empty className="border border-dashed py-8">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Wrench />
          </EmptyMedia>
          <EmptyTitle>No operations yet</EmptyTitle>
          <EmptyDescription>Add an operation in the section above before creating a widget.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <FieldGroup className="min-w-0">
        <Field data-invalid={Boolean(errorFor('operationId'))}>
          <FieldLabel htmlFor="widget-operation">Operation</FieldLabel>
          <Select
            items={operationItems}
            value={operationId}
            onValueChange={(nextOperationId) => {
              setOperationId(nextOperationId ?? '');
              setValue('');
              const operation = operations?.items.find((item) => item.id === nextOperationId);
              const nextType = operation ? compatibleWidgetTypes[operation.type]?.[0] : undefined;
              if (nextType) setType(nextType);
            }}
            disabled={isLoading || isCreating}
          >
            <SelectTrigger id="widget-operation">
              <SelectValue placeholder="Choose an operation" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {operationItems.map((operation) => (
                  <SelectItem
                    key={operation.value}
                    value={operation.value}
                  >
                    {operation.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          {errorFor('operationId') && <FieldError>{errorFor('operationId')}</FieldError>}
        </Field>
        <Field data-invalid={Boolean(errorFor('name'))}>
          <FieldLabel htmlFor="widget-name">Name</FieldLabel>
          <Input
            id="widget-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            disabled={isCreating}
            aria-invalid={Boolean(errorFor('name'))}
          />
          {errorFor('name') && <FieldError>{errorFor('name')}</FieldError>}
        </Field>
        <Field data-invalid={Boolean(errorFor('type'))}>
          <FieldLabel htmlFor="widget-type">Type</FieldLabel>
          <Select
            value={type}
            onValueChange={(next) => next && setType(next as WidgetType)}
            disabled={!selectedOperation || isLoadingOperation || isCreating}
          >
            <SelectTrigger id="widget-type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {availableTypes.map((widgetType) => (
                  <SelectItem
                    key={widgetType}
                    value={widgetType}
                  >
                    {widgetType}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          {errorFor('type') && <FieldError>{errorFor('type')}</FieldError>}
        </Field>
        {type === 'Button' && (
          <Field data-invalid={Boolean(errorFor('configuration.value'))}>
            <FieldLabel htmlFor="widget-value">Action value</FieldLabel>
            {operation?.type === 'Boolean' || operation?.type === 'Options' ? (
              <Select
                items={actionValueItems}
                value={value}
                onValueChange={(next) => setValue(next ?? '')}
                disabled={isCreating}
              >
                <SelectTrigger
                  id="widget-value"
                  aria-invalid={Boolean(errorFor('configuration.value'))}
                >
                  <SelectValue placeholder="Choose a value" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {actionValueItems.map((item) => (
                      <SelectItem
                        key={item.value}
                        value={item.value}
                      >
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            ) : (
              <Input
                id="widget-value"
                type={
                  operation?.type === 'HexColor'
                    ? 'color'
                    : operation?.type === 'Number' || operation?.type === 'Integer'
                      ? 'number'
                      : 'text'
                }
                value={value}
                onChange={(event) => setValue(event.target.value)}
                disabled={isCreating}
                aria-invalid={Boolean(errorFor('configuration.value'))}
              />
            )}
            {errorFor('configuration.value') && <FieldError>{errorFor('configuration.value')}</FieldError>}
          </Field>
        )}
        {(type === 'Display' || type === 'TimeSeriesGraph') && (
          <Field
            data-invalid={Boolean(errorFor(type === 'Display' ? 'configuration.unit' : 'configuration.displayUnit'))}
          >
            <FieldLabel htmlFor="widget-unit">Unit</FieldLabel>
            <Input
              id="widget-unit"
              value={unit}
              onChange={(event) => setUnit(event.target.value)}
              disabled={isCreating}
              aria-invalid={Boolean(errorFor(type === 'Display' ? 'configuration.unit' : 'configuration.displayUnit'))}
            />
            {errorFor(type === 'Display' ? 'configuration.unit' : 'configuration.displayUnit') && (
              <FieldError>
                {errorFor(type === 'Display' ? 'configuration.unit' : 'configuration.displayUnit')}
              </FieldError>
            )}
          </Field>
        )}
        {type === 'Slider' && (
          <Field data-invalid={Boolean(errorFor('configuration.step'))}>
            <FieldLabel htmlFor="widget-step">Step</FieldLabel>
            <Input
              id="widget-step"
              type="number"
              min={
                operation?.type === 'Number' || operation?.type === 'Integer' ? operation.configuration.min : undefined
              }
              max={
                operation?.type === 'Number' || operation?.type === 'Integer' ? operation.configuration.max : undefined
              }
              step="any"
              value={step}
              onChange={(event) => setStep(event.target.value)}
              disabled={isCreating}
              aria-invalid={Boolean(errorFor('configuration.step'))}
            />
            {errorFor('configuration.step') && <FieldError>{errorFor('configuration.step')}</FieldError>}
          </Field>
        )}
        {type === 'Radio' && (
          <FieldGroup>
            <Field>
              <FieldLabel>Operation options</FieldLabel>
              <p className="text-sm text-muted-foreground">Every value comes directly from the selected operation.</p>
            </Field>
            {radioOptions.map((option, index) => (
              <FieldGroup key={option.optionName}>
                <Field>
                  <FieldLabel htmlFor={`widget-radio-label-${option.optionName}`}>{option.optionName} label</FieldLabel>
                  <Input
                    id={`widget-radio-label-${option.optionName}`}
                    value={option.displayName}
                    disabled={isCreating}
                    onChange={(event) =>
                      setRadioPresentation((current) => ({
                        ...current,
                        [option.optionName]: {
                          ...(current[option.optionName] ?? {}),
                          displayName: event.target.value,
                          icon: option.icon,
                        },
                      }))
                    }
                  />
                  {errorFor(`configuration.options.${index}.displayName`) && (
                    <FieldError>{errorFor(`configuration.options.${index}.displayName`)}</FieldError>
                  )}
                </Field>
                <Field>
                  <FieldLabel htmlFor={`widget-radio-icon-${option.optionName}`}>{option.optionName} icon</FieldLabel>
                  <Input
                    id={`widget-radio-icon-${option.optionName}`}
                    value={option.icon}
                    disabled={isCreating}
                    onChange={(event) =>
                      setRadioPresentation((current) => ({
                        ...current,
                        [option.optionName]: {
                          ...(current[option.optionName] ?? {}),
                          displayName: option.displayName,
                          icon: event.target.value,
                        },
                      }))
                    }
                  />
                  {errorFor(`configuration.options.${index}.icon`) && (
                    <FieldError>{errorFor(`configuration.options.${index}.icon`)}</FieldError>
                  )}
                </Field>
              </FieldGroup>
            ))}
          </FieldGroup>
        )}
        {type === 'TimeSeriesGraph' && (
          <>
            <Field>
              <FieldLabel htmlFor="widget-display-type">Display type</FieldLabel>
              <Select
                value={displayType}
                onValueChange={(next) => setDisplayType(next ?? 'lines')}
                disabled={isCreating}
              >
                <SelectTrigger id="widget-display-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {['lines', 'points', 'bars'].map((item) => (
                      <SelectItem
                        key={item}
                        value={item}
                      >
                        {item}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel htmlFor="widget-samples">Initial samples</FieldLabel>
              <Input
                id="widget-samples"
                type="number"
                min="1"
                max="1000"
                value={initialNumberOfData}
                onChange={(event) => setInitialNumberOfData(event.target.value)}
                disabled={isCreating}
              />
            </Field>
          </>
        )}
      </FieldGroup>
      <Button
        onClick={() => void create()}
        disabled={!selectedOperation || !name.trim() || isCreating}
      >
        {isCreating && <Spinner data-icon="inline-start" />}Create Widget
      </Button>
    </div>
  );
}

function WidgetDetails({
  deviceId,
  widget,
  open,
  onOpenChange,
  onDeleted,
}: {
  deviceId: string;
  widget: WidgetV2 | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDeleted: () => void;
}) {
  const { setWidgetState, isUpdating } = useWidgetState(deviceId);
  const { deleteWidget, isDeleting } = useDeleteWidget(deviceId);
  const busy = isUpdating || isDeleting;
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => !busy && onOpenChange(next)}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{widget?.name ?? 'Widget details'}</DialogTitle>
          <DialogDescription>Configuration and runtime availability.</DialogDescription>
        </DialogHeader>
        {!widget ? (
          <Alert variant="destructive">
            <AlertCircle />
            <AlertTitle>Could not load widget</AlertTitle>
            <AlertDescription>Widget not found.</AlertDescription>
          </Alert>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Type</span>
              <Badge variant="secondary">{widget.type}</Badge>
            </div>
            <Field
              orientation="horizontal"
              className="justify-between"
            >
              <FieldLabel htmlFor="widget-enabled">Enabled</FieldLabel>
              <Switch
                id="widget-enabled"
                checked={widget.enabled}
                disabled={busy}
                onCheckedChange={(enabled) =>
                  void setWidgetState(widget.id, enabled).catch((err) =>
                    handleApiError(err, 'Could not update widget state.'),
                  )
                }
              />
            </Field>
            <pre className="max-h-48 min-w-0 overflow-auto rounded-md bg-muted p-3 text-xs">
              {JSON.stringify(widget.configuration, null, 2)}
            </pre>
            <Button
              variant="destructive"
              disabled={busy}
              onClick={() =>
                void deleteWidget(widget.id)
                  .then(() => {
                    toast.success('Widget deleted.');
                    onOpenChange(false);
                    onDeleted();
                  })
                  .catch((err) => handleApiError(err, 'Could not delete widget.'))
              }
            >
              {isDeleting && <Spinner data-icon="inline-start" />}
              <Trash2 data-icon="inline-start" />
              Delete Widget
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function WidgetsSection({ deviceId }: { deviceId: string }) {
  const [page, setPage] = useState(1);
  const pageSize = 5;
  const { widgets, totalCount, isLoading, error, refresh, canManage } = useWidgets(deviceId, page, pageSize);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedWidgetId, setSelectedWidgetId] = useState<string | null>(null);
  const selectedWidget = widgets.find((widget) => widget.id === selectedWidgetId) ?? null;

  return (
    <TooltipProvider delay={300}>
      <Card>
        <CardHeader>
          <CardTitle>Widgets</CardTitle>
          {canManage && (
            <CardAction>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setIsCreateOpen(true)}
              >
                <Plus data-icon="inline-start" />
                Add Widget
              </Button>
            </CardAction>
          )}
        </CardHeader>
        <CardContent>
          {error ? (
            <Alert variant="destructive">
              <AlertCircle />
              <AlertTitle>Could not load widgets</AlertTitle>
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
                    <TableHead>Operation</TableHead>
                    <TableHead>Status</TableHead>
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
                        <Skeleton className="h-4 w-32" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-5 w-20" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-32" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-5 w-16" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="ml-auto h-8 w-8" />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : widgets.length === 0 ? (
            <Empty className="border border-dashed py-8">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Wrench />
                </EmptyMedia>
                <EmptyTitle>No widgets yet</EmptyTitle>
                <EmptyDescription>Create a widget to turn an operation into a control or display.</EmptyDescription>
              </EmptyHeader>
              {canManage && (
                <EmptyContent>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsCreateOpen(true)}
                  >
                    <Plus data-icon="inline-start" />
                    Add Widget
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
                    <TableHead>Operation</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {widgets.map((widget) => (
                    <ContextMenu key={widget.id}>
                      <ContextMenuTrigger render={<TableRow className="h-12" />}>
                        <TableCell className="font-medium">{widget.name}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{widget.type}</Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">{widget.operationName}</TableCell>
                        <TableCell>
                          {widget.enabled ? (
                            <StatusBadge
                              tone="positive"
                              label="Active"
                              indicator
                            />
                          ) : (
                            <Badge variant="outline">Disabled</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <Tooltip>
                            <TooltipTrigger
                              render={
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => setSelectedWidgetId(widget.id)}
                                >
                                  <Eye />
                                  <span className="sr-only">Widget details</span>
                                </Button>
                              }
                            />
                            <TooltipContent>Widget details</TooltipContent>
                          </Tooltip>
                        </TableCell>
                      </ContextMenuTrigger>
                      <ContextMenuContent>
                        <ContextMenuItem onClick={() => setSelectedWidgetId(widget.id)}>
                          <Eye data-icon="inline-start" />
                          Details
                        </ContextMenuItem>
                      </ContextMenuContent>
                    </ContextMenu>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
          {!error && !isLoading && totalCount > 0 && (
            <div className="mt-4">
              <DataPagination
                page={page}
                pageSize={pageSize}
                itemCount={widgets.length}
                totalCount={totalCount}
                onPageChange={setPage}
              />
            </div>
          )}
        </CardContent>
      </Card>
      <Dialog
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Widget</DialogTitle>
            <DialogDescription>
              Widget types are limited to values supported by the selected operation.
            </DialogDescription>
          </DialogHeader>
          <WidgetForm
            deviceId={deviceId}
            onSuccess={() => {
              setIsCreateOpen(false);
              void refresh();
            }}
          />
        </DialogContent>
      </Dialog>
      <WidgetDetails
        deviceId={deviceId}
        widget={selectedWidget}
        open={Boolean(selectedWidgetId)}
        onOpenChange={(open) => !open && setSelectedWidgetId(null)}
        onDeleted={() => void refresh()}
      />
    </TooltipProvider>
  );
}
