'use client';

import { Alert, AlertAction, AlertDescription, AlertTitle } from '@workspace/ui/alert';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@workspace/ui/alert-dialog';
import { Button, buttonVariants } from '@workspace/ui/button';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@workspace/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@workspace/ui/dialog';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@workspace/ui/empty';
import { Field, FieldGroup, FieldLabel } from '@workspace/ui/field';
import { Input } from '@workspace/ui/input';
import { Skeleton } from '@workspace/ui/skeleton';
import { Spinner } from '@workspace/ui/spinner';
import { AlertCircle, LayoutDashboard, Pencil, Plus, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { useDashboardMutations, useDashboards } from '@/hooks/api/use-dashboards';
import { handleApiError } from '@/lib/api/handle-api-error';
import type { DashboardV2 } from '@/lib/schemas/dashboards';

function DashboardForm({
  deviceId,
  dashboard,
  onSuccess,
}: {
  deviceId: string;
  dashboard?: DashboardV2 | null;
  onSuccess: () => void;
}) {
  const { createDashboard, updateDashboard, pendingAction } = useDashboardMutations(deviceId);
  const [name, setName] = useState(dashboard?.name ?? '');
  const [icon, setIcon] = useState(dashboard?.icon ?? 'layout-dashboard');
  const [rows, setRows] = useState('3');
  const [columns, setColumns] = useState('2');
  const isSaving = pendingAction !== null;
  const submit = async () => {
    try {
      if (dashboard) await updateDashboard(dashboard.id, { name: name.trim(), icon: icon.trim() });
      else
        await createDashboard({
          deviceId,
          name: name.trim(),
          icon: icon.trim(),
          configuration: { rows: Number(rows), columns: Number(columns), positionedWidgets: [] },
        });
      toast.success(dashboard ? 'Dashboard updated.' : 'Dashboard created.');
      onSuccess();
    } catch (err) {
      handleApiError(err, dashboard ? 'Could not update dashboard.' : 'Could not create dashboard.');
    }
  };
  return (
    <div className="flex flex-col gap-4">
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="dashboard-name">Name</FieldLabel>
          <Input
            id="dashboard-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            disabled={isSaving}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="dashboard-icon">Icon</FieldLabel>
          <Input
            id="dashboard-icon"
            value={icon}
            onChange={(event) => setIcon(event.target.value)}
            disabled={isSaving}
          />
        </Field>
        {!dashboard && (
          <div className="grid grid-cols-2 gap-3">
            <Field>
              <FieldLabel htmlFor="dashboard-rows">Rows</FieldLabel>
              <Input
                id="dashboard-rows"
                type="number"
                min="1"
                max="10"
                value={rows}
                onChange={(event) => setRows(event.target.value)}
                disabled={isSaving}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="dashboard-columns">Columns</FieldLabel>
              <Input
                id="dashboard-columns"
                type="number"
                min="1"
                max="5"
                value={columns}
                onChange={(event) => setColumns(event.target.value)}
                disabled={isSaving}
              />
            </Field>
          </div>
        )}
      </FieldGroup>
      <Button
        disabled={!name.trim() || !icon.trim() || isSaving}
        onClick={() => void submit()}
      >
        {isSaving && <Spinner data-icon="inline-start" />}
        {dashboard ? 'Save Dashboard' : 'Create Dashboard'}
      </Button>
    </div>
  );
}

export function DashboardList({ deviceId }: { deviceId: string }) {
  const { dashboards, isLoading, error, refresh, canManage } = useDashboards(deviceId);
  const { deleteDashboard, pendingAction } = useDashboardMutations(deviceId);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editDashboard, setEditDashboard] = useState<DashboardV2 | null>(null);
  const [deleteDashboardTarget, setDeleteDashboardTarget] = useState<DashboardV2 | null>(null);
  const deleteTarget = deleteDashboardTarget;
  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Dashboards</CardTitle>
          <CardDescription>Arrange device widgets in configurable grids.</CardDescription>
          {canManage && (
            <CardAction>
              <Button
                size="sm"
                onClick={() => setIsCreateOpen(true)}
              >
                <Plus data-icon="inline-start" />
                Add Dashboard
              </Button>
            </CardAction>
          )}
        </CardHeader>
        <CardContent>
          {error ? (
            <Alert variant="destructive">
              <AlertCircle />
              <AlertTitle>Could not load dashboards</AlertTitle>
              <AlertDescription>{error.message}</AlertDescription>
              <AlertAction>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => void refresh()}
                >
                  Retry
                </Button>
              </AlertAction>
            </Alert>
          ) : isLoading ? (
            <div className="grid gap-4 md:grid-cols-2">
              {Array.from({ length: 2 }, (_, index) => (
                <Skeleton
                  key={index}
                  className="h-36 w-full"
                />
              ))}
            </div>
          ) : dashboards.length === 0 ? (
            <Empty className="border border-dashed py-8">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <LayoutDashboard />
                </EmptyMedia>
                <EmptyTitle>No dashboards yet</EmptyTitle>
                <EmptyDescription>Create a grid dashboard to arrange this device’s widgets.</EmptyDescription>
              </EmptyHeader>
              {canManage && (
                <EmptyContent>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setIsCreateOpen(true)}
                  >
                    <Plus data-icon="inline-start" />
                    Add Dashboard
                  </Button>
                </EmptyContent>
              )}
            </Empty>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {dashboards.map((dashboard) => (
                <Card
                  key={dashboard.id}
                  size="sm"
                >
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <LayoutDashboard />
                      {dashboard.name}
                    </CardTitle>
                    <CardDescription>
                      {dashboard.type} · {dashboard.rows} rows × {dashboard.columns} columns
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex gap-2">
                    <Link
                      href={`/devices/${deviceId}/dashboards/${dashboard.id}`}
                      className={buttonVariants({ size: 'sm' })}
                    >
                      Open
                    </Link>
                    {canManage && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setEditDashboard(dashboard)}
                      >
                        <Pencil data-icon="inline-start" />
                        Edit
                      </Button>
                    )}
                    {canManage && (
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => setDeleteDashboardTarget(dashboard)}
                      >
                        <Trash2 />
                        <span className="sr-only">Delete dashboard</span>
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      <Dialog
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create dashboard</DialogTitle>
            <DialogDescription>Grid positions are configured after the dashboard is created.</DialogDescription>
          </DialogHeader>
          <DashboardForm
            deviceId={deviceId}
            onSuccess={() => {
              setIsCreateOpen(false);
              void refresh();
            }}
          />
        </DialogContent>
      </Dialog>
      <Dialog
        open={Boolean(editDashboard)}
        onOpenChange={(open) => !open && setEditDashboard(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit dashboard</DialogTitle>
            <DialogDescription>Change dashboard metadata without moving widgets.</DialogDescription>
          </DialogHeader>
          <DashboardForm
            deviceId={deviceId}
            dashboard={editDashboard}
            onSuccess={() => {
              setEditDashboard(null);
              void refresh();
            }}
          />
        </DialogContent>
      </Dialog>
      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !pendingAction && !open && setDeleteDashboardTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete dashboard?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the dashboard layout, but keeps its widget definitions.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pendingAction !== null}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={pendingAction !== null}
              onClick={(event) => {
                event.preventDefault();
                if (!deleteTarget) return;
                void deleteDashboard(deleteTarget.id)
                  .then(() => {
                    toast.success('Dashboard deleted.');
                    setDeleteDashboardTarget(null);
                    void refresh();
                  })
                  .catch((err) => handleApiError(err, 'Could not delete dashboard.'));
              }}
            >
              {pendingAction !== null && <Spinner data-icon="inline-start" />}Delete Dashboard
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
