'use client';

import { Alert, AlertDescription, AlertTitle } from '@workspace/ui/alert';
import { Badge } from '@workspace/ui/badge';
import { Button } from '@workspace/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@workspace/ui/card';
import { Skeleton } from '@workspace/ui/skeleton';
import { Spinner } from '@workspace/ui/spinner';
import { StatusBadge } from '@workspace/ui/status-badge';
import { AlertCircle, Pencil, Play, RotateCw, ShieldAlert, Square, Trash2 } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { DataPagination } from '@/components/data-pagination';
import { ClientStatusBadge } from '@/components/data-sources/client-status-badge';
import { DeleteDataSourceDialog } from '@/components/data-sources/delete-data-source-dialog';
import { EditDataSourceDialog } from '@/components/data-sources/edit-data-source-dialog';
import { SessionLogsDialog } from '@/components/data-sources/session-logs-dialog';
import { SessionsTable } from '@/components/data-sources/sessions-table';
import { StartClientDialog } from '@/components/data-sources/start-client-dialog';
import { SubscriptionsCard } from '@/components/data-sources/subscriptions-card';
import { PageHeader } from '@/components/patterns/page-header';
import { useLiveUpdates } from '@/components/providers/live-updates-provider';
import {
  useDataSource,
  useDataSourceClientActions,
  useDataSourceClientState,
  useDataSourceSessions,
} from '@/hooks/api/use-data-sources';
import { handleApiError } from '@/lib/api/handle-api-error';
import { isDeletedDataSourceEventFor } from '@/lib/live-updates/events';
import { ClientStatus, formatProtocolVersion, StartClientRequest } from '@/lib/schemas/data-sources';
import { formatDate } from '@/lib/utils/date';

export function DataSourceDetailsClient() {
  const router = useRouter();
  const params = useParams();
  const id = (params?.id as string) ?? '';
  const [sessionsPage, setSessionsPage] = useState(1);
  const pageSize = 5;

  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [isLogsDialogOpen, setIsLogsDialogOpen] = useState(false);
  const [isStartDialogOpen, setIsStartDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const { subscribeToLiveUpdates } = useLiveUpdates();

  const { dataSource, isLoading: isDataSourceLoading, refresh: refreshDetails } = useDataSource(id);
  const { clientState, isLoading: isStateLoading, refresh: refreshState } = useDataSourceClientState(id);
  const {
    sessions,
    isLoading: isSessionsLoading,
    refresh: refreshSessions,
  } = useDataSourceSessions(id, {
    page: sessionsPage,
    size: pageSize,
  });
  const { startClient, stopClient, restartClient, isStarting, isStopping, isRestarting } =
    useDataSourceClientActions(id);

  useEffect(() => {
    return subscribeToLiveUpdates((event) => {
      if (isDeletedDataSourceEventFor(event, id)) {
        toast.info('This Data Source is no longer available.');
        router.replace('/data-sources');
      }
    });
  }, [id, router, subscribeToLiveUpdates]);

  const isActionPending = isStarting || isStopping || isRestarting;
  const isConnected = clientState?.status === ClientStatus.Connected;
  const isConnecting =
    clientState?.status === ClientStatus.Connecting || clientState?.status === ClientStatus.Restarting;

  const handleAction = async (actionFn: () => Promise<void>, actionName: string) => {
    try {
      await actionFn();
      toast.success(`Client ${actionName} requested successfully`);
      refreshState();
      refreshDetails();
      refreshSessions();
    } catch (err) {
      handleApiError(err, `Failed to ${actionName.toLowerCase()} client`);
    }
  };

  const handleStartSubmit = async (credentials: StartClientRequest) => {
    try {
      await startClient(credentials);
      toast.success('Client Start requested successfully');
      setIsStartDialogOpen(false);
      refreshState();
      refreshDetails();
      refreshSessions();
    } catch (err) {
      handleApiError(err, 'Failed to start client');
    }
  };

  const sessionItems = sessions?.items ?? [];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={isDataSourceLoading ? <Skeleton className="h-8 w-48" /> : (dataSource?.name ?? 'Data Source Details')}
        description="MQTT connection parameters, client state, subscriptions, and session history."
        status={isStateLoading ? undefined : <ClientStatusBadge status={clientState?.status} />}
        actions={
          <>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setIsEditDialogOpen(true)}
            >
              <Pencil data-icon="inline-start" />
              Edit
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={() => setIsDeleteDialogOpen(true)}
            >
              <Trash2 data-icon="inline-start" />
              Delete
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={isActionPending || isConnected || isConnecting}
              onClick={() => setIsStartDialogOpen(true)}
            >
              {isStarting ? <Spinner /> : <Play data-icon="inline-start" />}
              Start
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={isActionPending || !isConnected}
              onClick={() => handleAction(stopClient, 'Stop')}
            >
              {isStopping ? <Spinner /> : <Square data-icon="inline-start" />}
              Stop
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={isActionPending || isConnected}
              onClick={() => handleAction(restartClient, 'Restart')}
            >
              {isRestarting ? <Spinner /> : <RotateCw data-icon="inline-start" />}
              Restart
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Connection Information</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-6 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Server URL</span>
              {isDataSourceLoading ? (
                <Skeleton className="h-5 w-36" />
              ) : (
                <code className="font-mono text-xs rounded bg-muted px-2 py-0.5">{dataSource?.url ?? '-'}</code>
              )}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Port</span>
              {isDataSourceLoading ? (
                <Skeleton className="h-5 w-12" />
              ) : (
                <span className="font-mono">{dataSource?.port ?? '-'}</span>
              )}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Client Name</span>
              {isDataSourceLoading ? (
                <Skeleton className="h-5 w-28" />
              ) : (
                <span className="font-mono text-xs">{dataSource?.clientName ?? '-'}</span>
              )}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Protocol Version</span>
              {isDataSourceLoading ? (
                <Skeleton className="h-5 w-16" />
              ) : (
                <span>{formatProtocolVersion(dataSource?.protocolVersion)}</span>
              )}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">TLS Security</span>
              {isDataSourceLoading ? (
                <Skeleton className="h-5 w-20" />
              ) : dataSource?.useTls ? (
                <StatusBadge
                  tone="positive"
                  label="Enabled"
                  indicator
                />
              ) : (
                <Badge
                  variant="secondary"
                  className="gap-1 text-muted-foreground"
                >
                  <ShieldAlert data-icon="inline-start" /> Disabled
                </Badge>
              )}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Created At</span>
              {isDataSourceLoading ? (
                <Skeleton className="h-5 w-32" />
              ) : (
                <span>{dataSource?.createdAt ? formatDate(dataSource.createdAt) : '-'}</span>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Client Connection State</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-6 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Current Status</span>
              {isStateLoading ? <Skeleton className="h-5 w-24" /> : <ClientStatusBadge status={clientState?.status} />}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Latest Session ID</span>
              {isStateLoading ? (
                <Skeleton className="h-5 w-36" />
              ) : clientState?.latestSessionId ? (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSessionId(clientState.latestSessionId ?? null);
                    setIsLogsDialogOpen(true);
                  }}
                  className="font-mono text-xs underline text-primary hover:text-primary/80"
                >
                  {clientState.latestSessionId}
                </button>
              ) : (
                <span className="text-muted-foreground">-</span>
              )}
            </div>

            {!isStateLoading && clientState?.errorMessage && (
              <Alert
                variant="destructive"
                className="mt-2"
              >
                <AlertCircle />
                <AlertTitle>Connection Failure</AlertTitle>
                <AlertDescription>{clientState.errorMessage}</AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      </div>

      <section
        id="subscriptions"
        aria-label="Subscriptions"
        className="scroll-mt-6"
      >
        <SubscriptionsCard brokerId={id} />
      </section>

      <Card
        id="sessions"
        className="scroll-mt-6"
      >
        <CardHeader>
          <CardTitle>Sessions History</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <SessionsTable
            sessions={sessionItems}
            isLoading={isSessionsLoading}
            onViewLogs={(sessionId) => {
              setSelectedSessionId(sessionId);
              setIsLogsDialogOpen(true);
            }}
          />

          <DataPagination
            page={sessionsPage}
            pageSize={pageSize}
            itemCount={sessionItems.length}
            isLoading={isSessionsLoading}
            onPageChange={setSessionsPage}
          />
        </CardContent>
      </Card>

      <EditDataSourceDialog
        brokerId={id}
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        onSuccess={() => {
          refreshDetails();
          refreshState();
        }}
      />

      <DeleteDataSourceDialog
        brokerId={id}
        brokerName={dataSource?.name}
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onSuccess={() => {
          router.push('/data-sources');
        }}
      />

      <StartClientDialog
        open={isStartDialogOpen}
        onOpenChange={setIsStartDialogOpen}
        onSubmit={handleStartSubmit}
        isStarting={isStarting}
      />

      <SessionLogsDialog
        brokerId={id}
        sessionId={selectedSessionId}
        open={isLogsDialogOpen}
        onOpenChange={setIsLogsDialogOpen}
      />
    </div>
  );
}
