import { Badge } from '@workspace/ui/badge';
import { Spinner } from '@workspace/ui/spinner';
import { AlertCircle, CheckCircle2, XCircle } from 'lucide-react';
import { ClientStatus } from '@/lib/schemas/data-sources';

interface ClientStatusBadgeProps {
  status?: ClientStatus;
}

export function ClientStatusBadge({ status }: ClientStatusBadgeProps) {
  switch (status) {
    case ClientStatus.Connected:
      return (
        <Badge
          variant="outline"
          className="gap-1 border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:border-emerald-500/50 dark:bg-emerald-500/25 dark:text-emerald-300 font-medium"
        >
          <CheckCircle2 data-icon="inline-start" />
          Connected
        </Badge>
      );
    case ClientStatus.Error:
      return (
        <Badge
          variant="outline"
          className="gap-1 border-red-500/40 bg-red-500/15 text-red-700 dark:border-red-500/50 dark:bg-red-500/25 dark:text-red-300 font-medium"
        >
          <AlertCircle data-icon="inline-start" />
          Error
        </Badge>
      );
    case ClientStatus.Connecting:
    case ClientStatus.Restarting:
      return (
        <Badge
          variant="outline"
          className="gap-1 border-amber-500/40 bg-amber-500/15 text-amber-700 dark:border-amber-500/50 dark:bg-amber-500/25 dark:text-amber-300 font-medium"
        >
          <Spinner />
          {status === ClientStatus.Restarting ? 'Restarting' : 'Connecting'}
        </Badge>
      );
    default:
      return (
        <Badge
          variant="outline"
          className="gap-1 border-zinc-500/30 bg-zinc-500/10 text-zinc-600 dark:border-zinc-600/40 dark:bg-zinc-800/40 dark:text-zinc-400 font-medium"
        >
          <XCircle data-icon="inline-start" />
          Disconnected
        </Badge>
      );
  }
}
