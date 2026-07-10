'use client';

import { Badge } from '@workspace/ui/badge';
import { cn } from '@workspace/ui/lib/utils';
import { Tooltip, TooltipContent, TooltipTrigger } from '@workspace/ui/tooltip';
import type { DevicePresence } from '@/lib/schemas/dashboard-devices';
import { formatDate } from '@/lib/utils/date';

interface PresenceBadgeProps {
  presence?: DevicePresence | null;
  className?: string;
}

export function PresenceBadge({ presence, className }: PresenceBadgeProps) {
  let statusText = 'Unknown';
  let dotColor = 'bg-muted-foreground/60';
  const badgeVariant: 'outline' | 'secondary' = 'outline';

  if (presence) {
    if (presence.type === 'Default' || presence.type === 'BooleanOperation') {
      if (presence.value === true) {
        statusText = 'Online';
        dotColor = 'bg-emerald-500';
      } else if (presence.value === false) {
        statusText = 'Offline';
        dotColor = 'bg-rose-500';
      } else {
        statusText = 'Unknown';
        dotColor = 'bg-amber-500';
      }
    } else if (typeof presence.value === 'string' && presence.value.length > 0) {
      statusText = presence.value;
      dotColor = 'bg-primary';
    } else if (presence.value === true) {
      statusText = 'Online';
      dotColor = 'bg-emerald-500';
    } else if (presence.value === false) {
      statusText = 'Offline';
      dotColor = 'bg-rose-500';
    }
  }

  const tooltipText = presence?.lastSeenAtUtc
    ? `Last seen: ${formatDate(presence.lastSeenAtUtc)}`
    : `Status: ${statusText}`;

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Badge
            variant={badgeVariant}
            className={cn('inline-flex items-center gap-1.5 font-normal text-xs py-0.5 px-2 cursor-default', className)}
          >
            <span
              className={cn('size-1.5 rounded-full shrink-0', dotColor)}
              aria-hidden="true"
            />
            <span>{statusText}</span>
          </Badge>
        }
      />
      <TooltipContent>{tooltipText}</TooltipContent>
    </Tooltip>
  );
}
