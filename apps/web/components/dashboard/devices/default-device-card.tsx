'use client';

import { Card } from '@workspace/ui/card';
import { DeviceCardHeader } from '@/components/dashboard/devices/device-card-header';
import type { DashboardDeviceItem } from '@/lib/schemas/dashboard-devices';

interface DefaultDeviceCardProps {
  device: DashboardDeviceItem;
  roomName?: string | null;
}

export function DefaultDeviceCard({ device, roomName }: DefaultDeviceCardProps) {
  return (
    <Card className="flex flex-col justify-between p-4 h-full">
      <DeviceCardHeader
        device={device}
        roomName={roomName}
      />
    </Card>
  );
}
