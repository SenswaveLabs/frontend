import { Badge } from '@workspace/ui/badge';
import { Button } from '@workspace/ui/button';
import { Skeleton } from '@workspace/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/table';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@workspace/ui/tooltip';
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
        <Table>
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
                <TableRow key={session.id}>
                  <TableCell className="font-mono text-xs font-medium">{session.id}</TableCell>
                  <TableCell>
                    {session.isFinished ? (
                      <Badge
                        variant="secondary"
                        className="font-normal"
                      >
                        Finished
                      </Badge>
                    ) : (
                      <Badge
                        variant="default"
                        className="bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-400 border-emerald-500/30 font-normal"
                      >
                        Active
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-muted-foreground whitespace-nowrap">
                    {formatDate(session.createdAt)}
                  </TableCell>
                  <TableCell className="text-muted-foreground whitespace-nowrap">
                    {formatDate(session.updatedAt)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Tooltip>
                      <TooltipTrigger
                        render={
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => onViewLogs(session.id)}
                          >
                            <FileText />
                            <span className="sr-only">View Logs</span>
                          </Button>
                        }
                      />
                      <TooltipContent>View Logs</TooltipContent>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </TooltipProvider>
  );
}
