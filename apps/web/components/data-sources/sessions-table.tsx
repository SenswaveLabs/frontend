import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from '@workspace/ui/context-menu';
import { IconAction } from '@workspace/ui/icon-action';
import { Skeleton } from '@workspace/ui/skeleton';
import { StatusBadge } from '@workspace/ui/status-badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/table';
import { TooltipProvider } from '@workspace/ui/tooltip';
import { FileText } from 'lucide-react';
import { SessionDto } from '@/lib/schemas/data-sources';
import { formatDate } from '@/lib/utils/date';

interface SessionsTableProps {
  sessions: SessionDto[];
  isLoading: boolean;
  onViewLogs: (sessionId: string) => void;
}

export function SessionsTable({ sessions, isLoading, onViewLogs }: SessionsTableProps) {
  return (
    <TooltipProvider delay={300}>
      <div className="rounded-md border min-h-71.75">
        <Table density="compact">
          <TableHeader>
            <TableRow>
              <TableHead>Session ID</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created At</TableHead>
              <TableHead>Updated At</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={`session-skel-${i}`}>
                  <TableCell>
                    <Skeleton className="h-4 w-28" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-32" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-32" />
                  </TableCell>
                  <TableCell className="text-right">
                    <Skeleton className="h-8 w-8 ml-auto" />
                  </TableCell>
                </TableRow>
              ))
            ) : sessions.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="h-24 text-center text-muted-foreground"
                >
                  No sessions recorded.
                </TableCell>
              </TableRow>
            ) : (
              sessions.map((session) => (
                <ContextMenu key={session.id}>
                  <ContextMenuTrigger
                    render={
                      <TableRow
                        className="cursor-pointer"
                        onDoubleClick={() => onViewLogs(session.id)}
                      />
                    }
                  >
                    <TableCell className="font-mono text-xs font-medium">{session.id}</TableCell>
                    <TableCell>
                      {session.isFinished ? (
                        <StatusBadge
                          tone="neutral"
                          label="Finished"
                        />
                      ) : (
                        <StatusBadge
                          tone="positive"
                          label="Active"
                          indicator
                        />
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground whitespace-nowrap">
                      {formatDate(session.createdAt)}
                    </TableCell>
                    <TableCell className="text-muted-foreground whitespace-nowrap">
                      {formatDate(session.updatedAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <IconAction
                        label="View logs"
                        icon={FileText}
                        variant="ghost"
                        onClick={() => onViewLogs(session.id)}
                      />
                    </TableCell>
                  </ContextMenuTrigger>
                  <ContextMenuContent>
                    <ContextMenuItem onClick={() => onViewLogs(session.id)}>
                      <FileText data-icon="inline-start" />
                      Logs
                    </ContextMenuItem>
                  </ContextMenuContent>
                </ContextMenu>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </TooltipProvider>
  );
}
