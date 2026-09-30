'use client';

import { Badge } from '@workspace/ui/badge';
import { buttonVariants } from '@workspace/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@workspace/ui/tooltip';
import { ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { PresenceBadge } from '@/components/dashboard/devices/presence-badge';
import { getDeviceIconComponent } from '@/components/ui/icon-picker';
import type { DashboardDeviceItem } from '@/lib/schemas/dashboard-devices';

interface DeviceCardHeaderProps {
  device: DashboardDeviceItem;
  roomName?: string | null;
}

export function DeviceCardHeader({ device, roomName }: DeviceCardHeaderProps) {
  const IconComponent = getDeviceIconComponent(device.icon);
  const canAdmin = device.canManage || device.isOwner;

  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-primary">
          <IconComponent className="size-5" />
        </div>
        <div className="flex flex-col min-w-0 flex-1">
          <div className="flex items-center gap-1.5 min-w-0">
            <span
              className="font-medium text-foreground text-sm truncate"
              title={device.name}
            >
              {device.name}
            </span>
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            {roomName ? (
              <span className="text-xs text-muted-foreground truncate">{roomName}</span>
            ) : (
              <Badge
                variant="outline"
                className="text-[10px] h-4.5 px-1.5 font-normal text-muted-foreground"
              >
                Unassigned
              </Badge>
            )}
          </div>
          <Link
            href={`/devices/${device.id}/dashboards`}
            aria-label={`Open dashboards for ${device.name}`}
            className="mt-1 inline-flex min-h-11 items-center self-start text-xs font-medium underline underline-offset-4 hover:text-primary focus-visible:outline-2 focus-visible:outline-ring rounded-sm"
          >
            Open dashboards
          </Link>
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <PresenceBadge presence={device.presence} />
        {canAdmin && (
          <Tooltip>
            <TooltipTrigger
              render={
                <Link
                  href={`/devices/${device.id}`}
                  className={buttonVariants({
                    variant: 'ghost',
                    size: 'icon-xs',
                    className: 'text-muted-foreground hover:text-foreground',
                  })}
                >
                  <ExternalLink className="size-3.5" />
                  <span className="sr-only">Device configuration</span>
                </Link>
              }
            />
            <TooltipContent>Manage device</TooltipContent>
          </Tooltip>
        )}
      </div>
    </div>
  );
}
