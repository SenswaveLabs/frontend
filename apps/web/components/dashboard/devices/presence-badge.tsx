'use client';

import { StatusBadge, type StatusTone } from '@workspace/ui/status-badge';
import { Tooltip, TooltipContent, TooltipTrigger } from '@workspace/ui/tooltip';
import type { DevicePresence } from '@/lib/schemas/dashboard-devices';
import { formatDate } from '@/lib/utils/date';

interface PresenceBadgeProps {
  presence?: DevicePresence | null;
  className?: string;
}

export function PresenceBadge({ presence, className }: PresenceBadgeProps) {
  let statusText = 'Unknown';
  let tone: StatusTone = 'neutral';

  if (presence) {
    if (presence.type === 'Default' || presence.type === 'BooleanOperation') {
      if (presence.value === true) {
        statusText = 'Online';
        tone = 'positive';
      } else if (presence.value === false) {
        statusText = 'Offline';
        tone = 'critical';
      } else {
        statusText = 'Unknown';
        tone = 'warning';
      }
    } else if (typeof presence.value === 'string' && presence.value.length > 0) {
      statusText = presence.value;
      tone = 'info';
    } else if (presence.value === true) {
      statusText = 'Online';
      tone = 'positive';
    } else if (presence.value === false) {
      statusText = 'Offline';
      tone = 'critical';
    }
  }

  const tooltipText = presence?.lastSeenAtUtc
    ? `Last seen: ${formatDate(presence.lastSeenAtUtc)}`
    : `Status: ${statusText}`;

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <StatusBadge
            tone={tone}
            label={statusText}
            indicator={tone === 'positive'}
            className={className}
          />
        }
      />
      <TooltipContent>{tooltipText}</TooltipContent>
    </Tooltip>
  );
}
