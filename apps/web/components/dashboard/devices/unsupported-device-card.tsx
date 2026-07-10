'use client';

import { Badge } from '@workspace/ui/badge';
import { Card, CardContent } from '@workspace/ui/card';
import { DeviceCardHeader } from '@/components/dashboard/devices/device-card-header';
import type { DashboardDeviceItem } from '@/lib/schemas/dashboard-devices';

interface UnsupportedDeviceCardProps {
  device: DashboardDeviceItem;
  roomName?: string | null;
}

export function UnsupportedDeviceCard({ device, roomName }: UnsupportedDeviceCardProps) {
  const isInvalid = !device.tile?.type || device.tile.type === 'Invalid';
  const badgeLabel = isInvalid ? 'Invalid tile configuration' : `Unsupported tile (${device.tile.type})`;

  return (
    <Card className="flex flex-col justify-between p-4 h-full border-dashed opacity-80">
      <DeviceCardHeader
        device={device}
        roomName={roomName}
      />
      <CardContent className="p-0 pt-4 flex items-center justify-between text-xs text-muted-foreground">
        <Badge
          variant="secondary"
          className="text-[11px] font-normal"
        >
          {badgeLabel}
        </Badge>
        <span>Read-only</span>
      </CardContent>
    </Card>
  );
}
