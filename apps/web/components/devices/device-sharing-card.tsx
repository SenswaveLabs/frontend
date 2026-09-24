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
import { Badge } from '@workspace/ui/badge';
import { Button, buttonVariants } from '@workspace/ui/button';
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@workspace/ui/card';
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from '@workspace/ui/context-menu';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@workspace/ui/dialog';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@workspace/ui/empty';
import { Field, FieldGroup, FieldLabel } from '@workspace/ui/field';
import { Input } from '@workspace/ui/input';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@workspace/ui/select';
import { Skeleton } from '@workspace/ui/skeleton';
import { Spinner } from '@workspace/ui/spinner';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/table';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@workspace/ui/tooltip';
import { AlertCircle, Pencil, Plus, Users, UserX } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { useDeviceSharingMutations, useDeviceSharings } from '@/hooks/api/use-device-sharings';
import { handleApiError } from '@/lib/api/handle-api-error';
import type { DeviceSharing, DeviceSharingType } from '@/lib/schemas/device-sharings';

export function DeviceSharingCard({
  deviceId,
  homeId,
  isOwner,
  canInviteHomeMembers,
}: {
  deviceId: string;
  homeId: string;
  isOwner: boolean;
  canInviteHomeMembers: boolean;
}) {
  const { sharings, isLoading, error, refresh } = useDeviceSharings(deviceId, isOwner);
  const { setSharing, deleteSharing, isSaving } = useDeviceSharingMutations(deviceId);
  const [isOpen, setIsOpen] = useState(false);
  const [isEditingExisting, setIsEditingExisting] = useState(false);
  const [email, setEmail] = useState('');
  const [sharingType, setSharingType] = useState<DeviceSharingType>('Display');
  const [targetRevoke, setTargetRevoke] = useState<DeviceSharing | null>(null);

  if (!isOwner) return null;

  const handleOpenCreate = () => {
    setEmail('');
    setSharingType('Display');
    setIsEditingExisting(false);
    setIsOpen(true);
  };

  const handleOpenEdit = (sharing: DeviceSharing) => {
    setEmail(sharing.friendEmail);
    setSharingType(sharing.sharingType);
    setIsEditingExisting(true);
    setIsOpen(true);
  };

  const handleRevoke = async () => {
    if (!targetRevoke?.sharingId) return;
    try {
      await deleteSharing(targetRevoke.sharingId);
      toast.success(`Removed device access override for ${targetRevoke.friendEmail}.`);
      setTargetRevoke(null);
      void refresh();
    } catch (err) {
      handleApiError(err, 'Could not remove device access.');
    }
  };

  const submit = async () => {
    try {
      await setSharing({ deviceId, friendEmail: email.trim(), sharingType });
      toast.success('Device access saved.');
      setEmail('');
      setIsOpen(false);
      void refresh();
    } catch (err) {
      handleApiError(err, 'Could not save device access.');
    }
  };

  return (
    <TooltipProvider delay={300}>
      <Card>
        <CardHeader>
          <CardTitle>Device Sharing</CardTitle>
          <CardAction>
            {(isLoading || sharings.length > 0) && !error ? (
              <Button
                size="sm"
                variant="outline"
                onClick={handleOpenCreate}
                disabled={isLoading}
              >
                <Plus data-icon="inline-start" />
                Set Access
              </Button>
            ) : null}
          </CardAction>
        </CardHeader>
        <CardContent>
          {error ? (
            <Alert variant="destructive">
              <AlertCircle />
              <AlertTitle>Could not load device sharing</AlertTitle>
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
            <div className="rounded-md border">
              <Table density="compact">
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Effective override</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {Array.from({ length: 3 }, (_, index) => (
                    <TableRow
                      key={index}
                      className="h-12"
                    >
                      <TableCell>
                        <Skeleton className="h-4 w-48" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-5 w-20" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="ml-auto h-8 w-8" />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : sharings.length === 0 ? (
            <Empty className="border border-dashed py-8">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Users />
                </EmptyMedia>
                <EmptyTitle>No home members yet</EmptyTitle>
                <EmptyDescription>
                  {canInviteHomeMembers
                    ? 'Invite someone to this home before setting device access.'
                    : 'Ask the home owner to invite a member before setting device access.'}
                </EmptyDescription>
              </EmptyHeader>
              {canInviteHomeMembers ? (
                <EmptyContent>
                  <Link
                    href={`/homes/${homeId}`}
                    className={buttonVariants({ variant: 'outline', size: 'sm' })}
                  >
                    Manage Home Sharing
                  </Link>
                </EmptyContent>
              ) : null}
            </Empty>
          ) : (
            <div className="rounded-md border">
              <Table density="compact">
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Effective override</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sharings.map((sharing) => (
                    <ContextMenu key={sharing.sharingId ?? sharing.friendEmail}>
                      <ContextMenuTrigger render={<TableRow className="h-12" />}>
                        <TableCell className="font-medium">{sharing.friendEmail}</TableCell>
                        <TableCell>
                          <Badge variant={sharing.sharingType === 'Manage' ? 'secondary' : 'outline'}>
                            {sharing.sharingType}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Tooltip>
                              <TooltipTrigger
                                render={
                                  <Button
                                    size="icon"
                                    variant="ghost"
                                    onClick={() => handleOpenEdit(sharing)}
                                  >
                                    <Pencil />
                                    <span className="sr-only">Edit access</span>
                                  </Button>
                                }
                              />
                              <TooltipContent>Edit access override</TooltipContent>
                            </Tooltip>

                            {sharing.sharingId && (
                              <Tooltip>
                                <TooltipTrigger
                                  render={
                                    <Button
                                      size="icon"
                                      variant="ghost"
                                      disabled={isSaving}
                                      onClick={() => setTargetRevoke(sharing)}
                                    >
                                      <UserX className="text-destructive" />
                                      <span className="sr-only">Remove override</span>
                                    </Button>
                                  }
                                />
                                <TooltipContent>Remove override</TooltipContent>
                              </Tooltip>
                            )}
                          </div>
                        </TableCell>
                      </ContextMenuTrigger>
                      <ContextMenuContent>
                        <ContextMenuItem onClick={() => handleOpenEdit(sharing)}>
                          <Pencil data-icon="inline-start" />
                          Edit
                        </ContextMenuItem>
                        {sharing.sharingId && (
                          <ContextMenuItem
                            variant="destructive"
                            disabled={isSaving}
                            onClick={() => setTargetRevoke(sharing)}
                          >
                            <UserX data-icon="inline-start" />
                            Remove
                          </ContextMenuItem>
                        )}
                      </ContextMenuContent>
                    </ContextMenu>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={isOpen}
        onOpenChange={(open) => !isSaving && setIsOpen(open)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isEditingExisting ? 'Edit device access' : 'Set device access'}</DialogTitle>
            <DialogDescription>
              {isEditingExisting
                ? 'Update the device access override for this member.'
                : 'This creates or updates an override for a Home member.'}
            </DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="device-sharing-email">Member email</FieldLabel>
              <Input
                id="device-sharing-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={isSaving || isEditingExisting}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="device-sharing-type">Access level</FieldLabel>
              <Select
                value={sharingType}
                onValueChange={(value) => setSharingType(value as DeviceSharingType)}
                disabled={isSaving}
              >
                <SelectTrigger id="device-sharing-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {(['Display', 'Action', 'Manage'] as const).map((item) => (
                      <SelectItem
                        key={item}
                        value={item}
                      >
                        {item}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
          </FieldGroup>
          <Button
            disabled={!email.trim() || isSaving}
            onClick={() => void submit()}
          >
            {isSaving && <Spinner data-icon="inline-start" />}
            {isEditingExisting ? 'Save Changes' : 'Save Access'}
          </Button>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={Boolean(targetRevoke)}
        onOpenChange={(open) => {
          if (!isSaving && !open) setTargetRevoke(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Device Override?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove the access override for <strong>{targetRevoke?.friendEmail}</strong>? Home
              permissions will apply instead.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isSaving}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={(e) => {
                e.preventDefault();
                void handleRevoke();
              }}
              disabled={isSaving}
            >
              {isSaving && <Spinner data-icon="inline-start" />}
              Remove Override
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </TooltipProvider>
  );
}
