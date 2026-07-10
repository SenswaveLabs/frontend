'use client';

import { Card, CardContent } from '@workspace/ui/card';
import { DeviceCardHeader } from '@/components/dashboard/devices/device-card-header';
import type { DashboardDeviceItem } from '@/lib/schemas/dashboard-devices';

interface DisplayDeviceCardProps {
  device: DashboardDeviceItem;
  roomName?: string | null;
}

function formatDisplayValue(value: unknown): string {
  if (value === null || value === undefined) {
    return '—';
  }
  if (typeof value === 'number') {
    return Number.isInteger(value) ? value.toString() : value.toFixed(1);
  }
  if (typeof value === 'boolean') {
    return value ? 'Active' : 'Inactive';
  }
  return String(value);
}

export function DisplayDeviceCard({ device, roomName }: DisplayDeviceCardProps) {
  const formattedValue = formatDisplayValue(device.tile.value);
  const unit = device.tile.configuration?.unit;

  return (
    <Card className="flex flex-col justify-between p-4 h-full">
      <DeviceCardHeader
        device={device}
        roomName={roomName}
      />
      <CardContent className="p-0 pt-4 flex items-baseline gap-1">
        <span className="text-2xl font-bold tracking-tight text-foreground">{formattedValue}</span>
        {unit && <span className="text-sm font-medium text-muted-foreground">{unit}</span>}
      </CardContent>
    </Card>
  );
}
