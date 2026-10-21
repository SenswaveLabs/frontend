'use client';

import { Button } from '@workspace/ui/button';
import { cn } from '@workspace/ui/lib/utils';
import { Spinner } from '@workspace/ui/spinner';
import { StatusBadge, type StatusTone } from '@workspace/ui/status-badge';
import { Tooltip, TooltipContent, TooltipTrigger } from '@workspace/ui/tooltip';
import { RadioTower, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { useCurrentHome } from '@/components/providers/current-home-provider';
import { useLiveUpdates } from '@/components/providers/live-updates-provider';

interface LiveStatusIndicatorProps {
  className?: string;
  onRefreshData?: () => Promise<void>;
}

export function LiveStatusIndicator({ className, onRefreshData }: LiveStatusIndicatorProps) {
  const { currentHomeId } = useCurrentHome();
  const { status, initializedHomeId, error, retry } = useLiveUpdates();
  const [isRetrying, setIsRetrying] = useState(false);
  const [isRefreshingData, setIsRefreshingData] = useState(false);

  const isSubscribedToCurrentHome = Boolean(
    currentHomeId && initializedHomeId === currentHomeId && status === 'connected',
  );

  let label = 'Live updates offline';
  let tone: StatusTone = 'neutral';
  let pulse = false;
  let tooltipMessage = 'Live updates are not connected. You can refresh device data manually.';

  if (status === 'connected' && isSubscribedToCurrentHome) {
    label = 'Live';
    tone = 'positive';
    tooltipMessage = 'Real-time updates active for this home.';
  } else if (status === 'connecting') {
    label = 'Connecting...';
    tone = 'warning';
    pulse = true;
    tooltipMessage = 'Connecting to live updates hub...';
  } else if (status === 'reconnecting') {
    label = 'Reconnecting...';
    tone = 'warning';
    pulse = true;
    tooltipMessage = 'Attempting to restore real-time connection...';
  } else if (status === 'connected' && !isSubscribedToCurrentHome) {
    label = 'Syncing...';
    tone = 'warning';
    pulse = true;
    tooltipMessage = 'Subscribing to current home updates...';
  } else if (status === 'unavailable') {
    label = 'Offline';
    tone = 'critical';
    tooltipMessage = error ? `Live updates unavailable: ${error}` : 'Live updates unavailable. Using REST refresh.';
  }

  const handleRetry = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsRetrying(true);
    try {
      await retry();
    } finally {
      setIsRetrying(false);
    }
  };

  const isLiveUnavailable = status === 'unavailable' || status === 'disconnected';
  const showRetry = isLiveUnavailable && currentHomeId;
  const showDataRefresh = Boolean(onRefreshData) && isLiveUnavailable && currentHomeId;

  const handleDataRefresh = async () => {
    if (!onRefreshData) return;

    setIsRefreshingData(true);
    try {
      await onRefreshData();
    } finally {
      setIsRefreshingData(false);
    }
  };

  return (
    <div className={cn('flex items-center gap-1.5', className)}>
      <Tooltip>
        <TooltipTrigger
          render={
            <StatusBadge
              tone={tone}
              label={label}
              indicator={tone === 'positive' || pulse}
              pulse={pulse}
              className="cursor-default select-none font-normal"
            />
          }
        />
        <TooltipContent className="max-w-xs text-xs">
          <p>{tooltipMessage}</p>
        </TooltipContent>
      </Tooltip>

      {showDataRefresh && (
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="ghost"
                size="icon-xs"
                onClick={() => void handleDataRefresh()}
                disabled={isRefreshingData}
              >
                {isRefreshingData ? <Spinner /> : <RefreshCw />}
                <span className="sr-only">Refresh device data</span>
              </Button>
            }
          />
          <TooltipContent>Refresh device data</TooltipContent>
        </Tooltip>
      )}

      {showRetry && (
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="ghost"
                size="icon-xs"
                onClick={handleRetry}
                disabled={isRetrying}
              >
                {isRetrying ? <Spinner /> : <RadioTower />}
                <span className="sr-only">Retry live connection</span>
              </Button>
            }
          />
          <TooltipContent>Reconnect live updates</TooltipContent>
        </Tooltip>
      )}
    </div>
  );
}
