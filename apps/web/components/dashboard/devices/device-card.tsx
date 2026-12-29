'use client';

import { DefaultDeviceCard } from '@/components/dashboard/devices/default-device-card';
import { DisplayDeviceCard } from '@/components/dashboard/devices/display-device-card';
import { SwitchDeviceCard } from '@/components/dashboard/devices/switch-device-card';
import { UnsupportedDeviceCard } from '@/components/dashboard/devices/unsupported-device-card';
import type { DashboardDeviceItem } from '@/lib/schemas/dashboard-devices';

interface DeviceCardProps {
  device: DashboardDeviceItem;
  roomName?: string | null;
  isDataSourceDisconnected: boolean;
  isActionPending: boolean;
  onToggle: (deviceId: string, targetValue: boolean) => void;
}

export function DeviceCard({ device, roomName, isDataSourceDisconnected, isActionPending, onToggle }: DeviceCardProps) {
  const tileType = device.tile?.type;

  switch (tileType) {
    case 'Default':
      return (
        <DefaultDeviceCard
          device={device}
          roomName={roomName}
        />
      );
    case 'Switch':
      return (
        <SwitchDeviceCard
          device={device}
          roomName={roomName}
          isDataSourceDisconnected={isDataSourceDisconnected}
          isActionPending={isActionPending}
          onToggle={onToggle}
        />
      );
    case 'Display':
      return (
        <DisplayDeviceCard
          device={device}
          roomName={roomName}
        />
      );
    default:
      return (
        <UnsupportedDeviceCard
          device={device}
          roomName={roomName}
        />
      );
  }
}
