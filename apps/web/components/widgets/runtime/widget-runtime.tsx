'use client';

import { Badge } from '@workspace/ui/badge';
import { Button } from '@workspace/ui/button';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@workspace/ui/card';
import { FieldLabel } from '@workspace/ui/field';
import { Input } from '@workspace/ui/input';
import { RadioGroup, RadioGroupItem } from '@workspace/ui/radio-group';
import { Slider } from '@workspace/ui/slider';
import { Spinner } from '@workspace/ui/spinner';
import { Switch } from '@workspace/ui/switch';
import { AlertCircle } from 'lucide-react';
import { useMemo } from 'react';
import { useWidgetAction } from '@/hooks/api/use-widgets';
import { handleApiError } from '@/lib/api/handle-api-error';
import type { DisplayWidget } from '@/lib/schemas/widgets';

type JsonObject = Record<string, unknown>;
const asObject = (value: unknown): JsonObject =>
  value && typeof value === 'object' && !Array.isArray(value) ? (value as JsonObject) : {};
const asNumber = (value: unknown, fallback = 0) =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback;
const asString = (value: unknown, fallback = '') => (typeof value === 'string' ? value : fallback);

function RuntimeCard({
  widget,
  children,
  unavailable,
}: {
  widget: DisplayWidget;
  children: React.ReactNode;
  unavailable?: boolean;
}) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="truncate text-base">{widget.name}</CardTitle>
        <CardAction>
          <Badge variant="outline">{widget.type}</Badge>
        </CardAction>
        {unavailable && <CardDescription>Action unavailable</CardDescription>}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function InvalidWidget({ widget }: { widget: DisplayWidget }) {
  return (
    <RuntimeCard widget={widget}>
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <AlertCircle />
        This widget type or payload cannot be displayed.
      </div>
    </RuntimeCard>
  );
}

function Graph({
  values,
  displayType,
}: {
  values: Array<{ value: number; processedAtUtc: string }>;
  displayType: string;
}) {
  const points = useMemo(() => {
    if (!values.length) return '';
    const min = Math.min(...values.map((item) => item.value));
    const max = Math.max(...values.map((item) => item.value));
    const range = max - min || 1;
    return values
      .map(
        (item, index) =>
          `${(index / Math.max(values.length - 1, 1)) * 100},${100 - ((item.value - min) / range) * 100}`,
      )
      .join(' ');
  }, [values]);
  if (!values.length) return <p className="text-sm text-muted-foreground">No samples received yet.</p>;
  return (
    <svg
      aria-label="Time series graph"
      className="h-36 w-full"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
    >
      {displayType === 'bars' ? (
        values.map((item, index) => {
          const max = Math.max(...values.map((entry) => entry.value));
          const min = Math.min(...values.map((entry) => entry.value));
          const height = ((item.value - min) / (max - min || 1)) * 100;
          return (
            <rect
              key={`${item.processedAtUtc}-${index}`}
              x={(index / values.length) * 100}
              y={100 - height}
              width={100 / values.length - 1}
              height={height}
              className="fill-primary"
            />
          );
        })
      ) : (
        <>
          {displayType === 'lines' && (
            <polyline
              fill="none"
              points={points}
              className="stroke-primary"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          )}
          {displayType === 'points' &&
            points.split(' ').map((point, index) => {
              const [cx, cy] = point.split(',');
              return (
                <circle
                  key={values[index]?.processedAtUtc ?? index}
                  cx={cx}
                  cy={cy}
                  r="2"
                  className="fill-primary"
                />
              );
            })}
        </>
      )}
    </svg>
  );
}

export function WidgetRuntime({
  widget,
  deviceId,
  canAct,
  dataSourceAvailable,
}: {
  widget: DisplayWidget;
  deviceId: string;
  canAct: boolean;
  dataSourceAvailable: boolean;
}) {
  const { executeWidgetAction, pendingWidgetId } = useWidgetAction(deviceId);
  const config = asObject(widget.display);
  const disabled = !widget.enabled || !canAct || !dataSourceAvailable;
  const pending = pendingWidgetId === widget.id;
  const execute = (value: boolean | number | string) =>
    void executeWidgetAction(widget.id, value).catch((err) => handleApiError(err, 'Could not perform widget action.'));

  if (widget.type === 'Button')
    return (
      <RuntimeCard
        widget={widget}
        unavailable={disabled}
      >
        <Button
          className="w-full"
          disabled={disabled || pending}
          onClick={() => execute(config.value as boolean | number | string)}
        >
          {pending && <Spinner data-icon="inline-start" />}
          {widget.name}
        </Button>
      </RuntimeCard>
    );
  if (widget.type === 'Display')
    return (
      <RuntimeCard widget={widget}>
        <p className="text-3xl font-semibold">
          {String(config.runtime ?? '—')}
          <span className="ml-2 text-base font-normal text-muted-foreground">{asString(config.unit)}</span>
        </p>
      </RuntimeCard>
    );
  if (widget.type === 'Switch')
    return (
      <RuntimeCard
        widget={widget}
        unavailable={disabled}
      >
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">{config.runtime === true ? 'On' : 'Off'}</span>
          {pending ? (
            <Spinner />
          ) : (
            <Switch
              aria-label={`Toggle ${widget.name}`}
              checked={config.runtime === true}
              disabled={disabled}
              onCheckedChange={execute}
            />
          )}
        </div>
      </RuntimeCard>
    );
  if (widget.type === 'Radio') {
    const options = Array.isArray(config.options) ? config.options.map(asObject) : [];
    return (
      <RuntimeCard
        widget={widget}
        unavailable={disabled}
      >
        <RadioGroup
          value={asString(config.runtime)}
          disabled={disabled || pending}
          onValueChange={execute}
        >
          {options.map((option) => {
            const optionName = asString(option.optionName);
            const optionId = `${widget.id}-${optionName}`;
            return (
              <div
                key={asString(option.optionName)}
                className="flex items-center gap-2 text-sm"
              >
                <RadioGroupItem
                  id={optionId}
                  value={optionName}
                />
                <FieldLabel htmlFor={optionId}>{asString(option.displayName, optionName)}</FieldLabel>
              </div>
            );
          })}
        </RadioGroup>
        {pending && <Spinner className="mt-3" />}
      </RuntimeCard>
    );
  }
  if (widget.type === 'Slider') {
    const range = asObject(config.range);
    const min = asNumber(range.min);
    const max = asNumber(range.max, 100);
    const step = asNumber(config.step, 1);
    return (
      <RuntimeCard
        widget={widget}
        unavailable={disabled}
      >
        <div className="flex flex-col gap-3">
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>{min}</span>
            <span>{String(config.runtime ?? '—')}</span>
            <span>{max}</span>
          </div>
          <Slider
            value={[asNumber(config.runtime, min)]}
            min={min}
            max={max}
            step={step}
            disabled={disabled || pending}
            onValueCommitted={(values) => execute(Array.isArray(values) ? (values[0] ?? min) : values)}
          />
          {pending && <Spinner />}
        </div>
      </RuntimeCard>
    );
  }
  if (widget.type === 'Color')
    return (
      <RuntimeCard
        widget={widget}
        unavailable={disabled}
      >
        <div className="flex items-center gap-3">
          <Input
            type="color"
            value={asString(config.runtime, '#000000')}
            disabled={disabled || pending}
            onChange={(event) => execute(event.target.value)}
          />
          {pending && <Spinner />}
        </div>
      </RuntimeCard>
    );
  if (widget.type === 'TimeSeriesGraph') {
    const runtime = asObject(config.runtime);
    const values = Array.isArray(runtime.values)
      ? runtime.values
          .map(asObject)
          .filter((item) => typeof item.value === 'number' && typeof item.processedAtUtc === 'string')
          .map((item) => ({ value: item.value as number, processedAtUtc: item.processedAtUtc as string }))
      : [];
    return (
      <RuntimeCard widget={widget}>
        <Graph
          values={values}
          displayType={asString(config.displayType, 'lines').toLowerCase()}
        />
        <p className="mt-2 text-sm text-muted-foreground">{asString(config.displayUnit)}</p>
      </RuntimeCard>
    );
  }
  return <InvalidWidget widget={widget} />;
}
