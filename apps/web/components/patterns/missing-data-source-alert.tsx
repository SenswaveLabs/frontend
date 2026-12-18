import { Alert, AlertDescription, AlertTitle } from '@workspace/ui/alert';
import { buttonVariants } from '@workspace/ui/button';
import { AlertCircle, ExternalLink } from 'lucide-react';
import Link from 'next/link';

interface MissingDataSourceAlertProps {
  homeId: string;
  homeName: string;
  canManageHome: boolean;
}

export function MissingDataSourceAlert({ homeId, homeName, canManageHome }: MissingDataSourceAlertProps) {
  return (
    <Alert className="border-warning-border bg-warning-surface text-warning-foreground">
      <AlertCircle aria-hidden="true" />
      <AlertTitle>No Data Source Configured</AlertTitle>
      <AlertDescription className="flex flex-col gap-2 text-warning-foreground sm:flex-row sm:items-center sm:justify-between">
        <span className="min-w-0 break-words">
          The home “{homeName}” has no Data Source. Device actions are unavailable until one is configured.
        </span>
        {canManageHome ? (
          <Link
            href={`/homes/${homeId}`}
            className={buttonVariants({
              size: 'xs',
              variant: 'outline',
              className: 'min-h-11 shrink-0 bg-background sm:min-h-0',
            })}
          >
            <ExternalLink
              data-icon="inline-start"
              aria-hidden="true"
            />
            Configure Home
          </Link>
        ) : (
          <span className="shrink-0 text-xs">Contact a home administrator to configure a Data Source.</span>
        )}
      </AlertDescription>
    </Alert>
  );
}
