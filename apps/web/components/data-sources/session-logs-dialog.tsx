'use client';

import { Badge } from '@workspace/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@workspace/ui/dialog';
import { ScrollArea } from '@workspace/ui/scroll-area';
import { Skeleton } from '@workspace/ui/skeleton';
import { useDataSourceSessionDetails } from '@/hooks/api/use-data-sources';
import { formatDate } from '@/lib/utils/date';

interface SessionLogsDialogProps {
  brokerId: string;
  sessionId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SessionLogsDialog({ brokerId, sessionId, open, onOpenChange }: SessionLogsDialogProps) {
  const { sessionDetails, isLoading } = useDataSourceSessionDetails(brokerId, open ? sessionId : null);

  const logs = sessionDetails?.logs ?? [];

  const getLogLevelVariant = (level: string) => {
    const normalized = level.toLowerCase();
    if (normalized.includes('err') || normalized.includes('fail')) return 'destructive';
    if (normalized.includes('warn')) return 'secondary';
    if (normalized.includes('info')) return 'default';
    return 'outline';
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <DialogContent
        size="lg"
        className="flex flex-col"
      >
        <DialogHeader>
          <DialogTitle>Session Logs</DialogTitle>
          <DialogDescription className="font-mono text-xs truncate">
            {sessionId ? `Session ID: ${sessionId}` : 'View log events for the selected session.'}
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="flex-1 max-h-[60vh] border rounded-md p-4 bg-muted/30">
          {isLoading ? (
            <div className="flex flex-col gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={`log-skel-${i}`}
                  className="flex flex-col gap-1.5"
                >
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-5 w-14 rounded-full" />
                  </div>
                  <Skeleton className="h-4 w-full" />
                </div>
              ))}
            </div>
          ) : logs.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground">
              No log entries recorded for this session.
            </div>
          ) : (
            <div className="flex flex-col gap-3 font-mono text-xs">
              {logs.map((log, index) => (
                <div
                  key={`${log.timestamp}-${index}`}
                  className="flex flex-col gap-1 border-b border-border/50 pb-2 last:border-0 last:pb-0"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">{formatDate(log.timestamp)}</span>
                    <Badge
                      variant={getLogLevelVariant(log.level)}
                      className="uppercase text-[10px] px-1.5 py-0"
                    >
                      {log.level}
                    </Badge>
                  </div>
                  <div className="text-foreground break-all whitespace-pre-wrap">{log.message}</div>
                  {log.details && (
                    <pre className="mt-1 rounded bg-muted p-2 text-[11px] text-muted-foreground overflow-x-auto">
                      {log.details}
                    </pre>
                  )}
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
