'use client';

import { Card, CardContent } from '@workspace/ui/card';
import { Spinner } from '@workspace/ui/spinner';
import { Switch } from '@workspace/ui/switch';
import { Tooltip, TooltipContent, TooltipTrigger } from '@workspace/ui/tooltip';
import { DeviceCardHeader } from '@/components/dashboard/devices/device-card-header';
import type { DashboardDeviceItem } from '@/lib/schemas/dashboard-devices';

interface SwitchDeviceCardProps {
  device: DashboardDeviceItem;
  roomName?: string | null;
  isDataSourceDisconnected: boolean;
  isActionPending: boolean;
  onToggle: (deviceId: string, targetValue: boolean) => void;
}

export function SwitchDeviceCard({
  device,
  roomName,
  isDataSourceDisconnected,
  isActionPending,
  onToggle,
}: SwitchDeviceCardProps) {
  const isValueValidBoolean = typeof device.tile?.value === 'boolean';
  const isChecked = isValueValidBoolean ? (device.tile.value as boolean) : false;
  const isPresenceOnline = device.presence?.value === true;
  const isPresenceOffline = device.presence?.value === false;

  let disabledReason: string | null = null;
  if (!isValueValidBoolean) {
    disabledReason = 'Tile value is invalid or unsupported.';
  } else if (!device.canAct) {
    disabledReason = 'You do not have permission to control this device.';
  } else if (isDataSourceDisconnected) {
    disabledReason = 'Data Source is not connected.';
  } else if (isPresenceOffline) {
    disabledReason = 'Device is offline and cannot receive commands.';
  } else if (!isPresenceOnline) {
    disabledReason = 'Device presence is unknown and cannot receive commands.';
  } else if (isActionPending) {
    disabledReason = 'Executing command...';
  }

  const isSwitchDisabled = Boolean(disabledReason) || isActionPending || !isValueValidBoolean;

  const handleCheckedChange = (nextChecked: boolean) => {
    if (isSwitchDisabled) return;
    onToggle(device.id, nextChecked);
  };

  const switchElement = (
    <div className="flex items-center gap-2">
      {isActionPending && <Spinner className="size-3.5 text-muted-foreground" />}
      <Switch
        checked={isChecked}
        onCheckedChange={handleCheckedChange}
        disabled={isSwitchDisabled}
        aria-label={`Toggle ${device.name}`}
      />
    </div>
  );

  const statusLabel = !isValueValidBoolean ? 'Unknown' : isChecked ? 'On' : 'Off';

  return (
    <Card className="flex flex-col justify-between p-4 h-full">
      <DeviceCardHeader
        device={device}
        roomName={roomName}
      />
      <CardContent className="p-0 pt-4 flex items-center justify-between">
        <span className="text-xs text-muted-foreground font-medium">{statusLabel}</span>

        {disabledReason ? (
          <Tooltip>
            <TooltipTrigger render={<div className="cursor-not-allowed">{switchElement}</div>} />
            <TooltipContent>{disabledReason}</TooltipContent>
          </Tooltip>
        ) : (
          switchElement
        )}
      </CardContent>
    </Card>
  );
}
