import { StatusBadge } from '@workspace/ui/status-badge';
import { ClientStatus } from '@/lib/schemas/data-sources';

interface ClientStatusBadgeProps {
  status?: ClientStatus;
}

export function ClientStatusBadge({ status }: ClientStatusBadgeProps) {
  switch (status) {
    case ClientStatus.Connected:
      return (
        <StatusBadge
          tone="positive"
          label="Connected"
          indicator
        />
      );
    case ClientStatus.Error:
      return (
        <StatusBadge
          tone="critical"
          label="Error"
          indicator
        />
      );
    case ClientStatus.Connecting:
    case ClientStatus.Restarting:
      return (
        <StatusBadge
          tone="warning"
          label={status === ClientStatus.Restarting ? 'Restarting' : 'Connecting'}
          indicator
          pulse
        />
      );
    default:
      return (
        <StatusBadge
          tone="neutral"
          label="Disconnected"
          indicator
        />
      );
  }
}
