'use client';

import { Button } from '@workspace/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@workspace/ui/card';
import { Field, FieldGroup, FieldLabel } from '@workspace/ui/field';
import { Input } from '@workspace/ui/input';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@workspace/ui/select';
import { Spinner } from '@workspace/ui/spinner';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useDashboardMutations } from '@/hooks/api/use-dashboards';
import { handleApiError } from '@/lib/api/handle-api-error';
import { type DisplayDashboard, type PositionedWidget, positionedWidgetSchema } from '@/lib/schemas/dashboards';
import type { WidgetOperationGroup } from '@/lib/schemas/widgets';

function overlaps(candidate: PositionedWidget, current: PositionedWidget[]) {
  return current.some(
    (item) =>
      candidate.row < item.row + item.rowSpan &&
      candidate.row + candidate.rowSpan > item.row &&
      candidate.column < item.column + item.columnSpan &&
      candidate.column + candidate.columnSpan > item.column,
  );
}

export function GridEditor({
  dashboardId,
  deviceId,
  dashboard,
  groups,
  onChanged,
}: {
  dashboardId: string;
  deviceId: string;
  dashboard: DisplayDashboard;
  groups: WidgetOperationGroup[];
  onChanged: () => void;
}) {
  const { placeWidget, removeWidget, pendingAction } = useDashboardMutations(deviceId);
  const [widgetId, setWidgetId] = useState('');
  const [row, setRow] = useState('0');
  const [column, setColumn] = useState('0');
  const [rowSpan, setRowSpan] = useState('1');
  const [columnSpan, setColumnSpan] = useState('1');
  const allWidgets = groups.flatMap((group) => group.widgets);
  const positions = dashboard.configuration.positionedWidgets;
  const add = async () => {
    const placementResult = positionedWidgetSchema.safeParse({
      widgetId,
      row: Number(row),
      column: Number(column),
      rowSpan: Number(rowSpan),
      columnSpan: Number(columnSpan),
    });
    if (!placementResult.success) {
      toast.error('Use valid whole-number coordinates and positive spans.');
      return;
    }
    const placement = placementResult.data;
    const { rows, columns } = dashboard.configuration;
    if (
      positions.some((position) => position.widgetId === placement.widgetId) ||
      placement.row < 0 ||
      placement.column < 0 ||
      placement.row + placement.rowSpan > rows ||
      placement.column + placement.columnSpan > columns ||
      overlaps(placement, positions)
    ) {
      toast.error('Choose a free position within the dashboard grid.');
      return;
    }
    try {
      await placeWidget(dashboardId, placement);
      toast.success('Widget placed.');
      onChanged();
    } catch (err) {
      handleApiError(err, 'Could not place widget.');
    }
  };
  return (
    <Card>
      <CardHeader>
        <CardTitle>Grid editor</CardTitle>
        <CardDescription>Remove a widget before placing it again to change its span or location.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="dashboard-widget">Widget</FieldLabel>
            <Select
              value={widgetId}
              onValueChange={(value) => setWidgetId(value ?? '')}
              disabled={pendingAction !== null}
            >
              <SelectTrigger id="dashboard-widget">
                <SelectValue placeholder="Choose a widget" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {allWidgets
                    .filter((widget) => !positions.some((position) => position.widgetId === widget.id))
                    .map((widget) => (
                      <SelectItem
                        key={widget.id}
                        value={widget.id}
                      >
                        {widget.name} ({widget.type})
                      </SelectItem>
                    ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Field>
              <FieldLabel htmlFor="grid-row">Row</FieldLabel>
              <Input
                id="grid-row"
                type="number"
                min="0"
                value={row}
                onChange={(event) => setRow(event.target.value)}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="grid-column">Column</FieldLabel>
              <Input
                id="grid-column"
                type="number"
                min="0"
                value={column}
                onChange={(event) => setColumn(event.target.value)}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="grid-row-span">Row span</FieldLabel>
              <Input
                id="grid-row-span"
                type="number"
                min="1"
                value={rowSpan}
                onChange={(event) => setRowSpan(event.target.value)}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="grid-column-span">Column span</FieldLabel>
              <Input
                id="grid-column-span"
                type="number"
                min="1"
                value={columnSpan}
                onChange={(event) => setColumnSpan(event.target.value)}
              />
            </Field>
          </div>
        </FieldGroup>
        <Button
          disabled={!widgetId || pendingAction !== null}
          onClick={() => void add()}
        >
          {pendingAction?.startsWith('place') && <Spinner data-icon="inline-start" />}Place Widget
        </Button>
        <div className="flex flex-col gap-2">
          {positions.map((position) => (
            <div
              key={position.widgetId}
              className="flex items-center justify-between rounded-md border px-3 py-2 text-sm"
            >
              <span>{allWidgets.find((widget) => widget.id === position.widgetId)?.name ?? position.widgetId}</span>
              <Button
                size="sm"
                variant="ghost"
                disabled={pendingAction !== null}
                onClick={() =>
                  void removeWidget(dashboardId, position.widgetId)
                    .then(() => {
                      toast.success('Widget removed from dashboard.');
                      onChanged();
                    })
                    .catch((err) => handleApiError(err, 'Could not remove widget.'))
                }
              >
                {pendingAction?.startsWith('remove') ? (
                  <Spinner data-icon="inline-start" />
                ) : (
                  <Trash2 data-icon="inline-start" />
                )}
                Remove
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
