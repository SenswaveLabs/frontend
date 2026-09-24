'use client';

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
import { Button } from '@workspace/ui/button';
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@workspace/ui/card';
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from '@workspace/ui/context-menu';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@workspace/ui/empty';
import { Skeleton } from '@workspace/ui/skeleton';
import { Spinner } from '@workspace/ui/spinner';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/table';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@workspace/ui/tooltip';
import { UserPlus, Users, UserX } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { InviteUserDialog } from '@/components/homes/invite-user-dialog';
import { useDeleteHomeSharing, useHomeSharings } from '@/hooks/api/use-home-sharings';
import { handleApiError } from '@/lib/api/handle-api-error';
import { HomeSharingDto } from '@/lib/schemas/home-sharings';

interface HomeSharingCardProps {
  homeId: string;
  isOwner?: boolean;
  isLoading?: boolean;
}

export function HomeSharingCard({ homeId, isOwner = false, isLoading: isHomeLoading = false }: HomeSharingCardProps) {
  const { sharings, isLoading: isSharingsLoading, refresh } = useHomeSharings(homeId, isOwner && !isHomeLoading);
  const isLoading = isHomeLoading || isSharingsLoading;
  const { deleteSharing, isDeleting } = useDeleteHomeSharing();

  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [targetRevoke, setTargetRevoke] = useState<HomeSharingDto | null>(null);

  if (!isOwner && !isHomeLoading) {
    return null;
  }

  const handleRevoke = async () => {
    if (!targetRevoke) return;
    try {
      await deleteSharing(targetRevoke.sharingId);
      toast.success(`Revoked access for ${targetRevoke.friendEmail}.`);
      setTargetRevoke(null);
      void refresh();
    } catch (err) {
      handleApiError(err, 'Failed to revoke access.');
    }
  };

  return (
    <TooltipProvider delay={300}>
      <Card className="flex flex-col h-full w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="size-5 text-muted-foreground" />
            Home Sharing
          </CardTitle>
          <CardAction>
            {isHomeLoading ? (
              <Skeleton className="h-8 w-24 rounded-md" />
            ) : (
              <Button
                size="sm"
                variant="outline"
                onClick={() => setIsInviteOpen(true)}
              >
                <UserPlus data-icon="inline-start" />
                Invite User
              </Button>
            )}
          </CardAction>
        </CardHeader>

        <CardContent className="flex flex-col flex-1 justify-between gap-4">
          {isLoading || sharings.length > 0 ? (
            <div className="rounded-md border">
              <Table density="compact">
                <TableHeader>
                  <TableRow>
                    <TableHead>User Email</TableHead>
                    <TableHead className="w-28">Role</TableHead>
                    <TableHead className="w-20 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading
                    ? Array.from({ length: 3 }).map((_, i) => (
                        <TableRow
                          key={`sharing-skel-${i}`}
                          className="h-12"
                        >
                          <TableCell>
                            <Skeleton className="h-4 w-48" />
                          </TableCell>
                          <TableCell>
                            <Skeleton className="h-5 w-16 rounded-full" />
                          </TableCell>
                          <TableCell className="text-right">
                            <Skeleton className="h-8 w-8 ml-auto rounded-md" />
                          </TableCell>
                        </TableRow>
                      ))
                    : sharings.map((member) => (
                        <ContextMenu key={member.sharingId}>
                          <ContextMenuTrigger render={<TableRow className="h-12" />}>
                            <TableCell className="font-medium truncate">{member.friendEmail}</TableCell>
                            <TableCell>
                              <Badge variant={member.sharingType === 'Manage' ? 'secondary' : 'outline'}>
                                {member.sharingType === 'Manage' ? 'Manager' : 'Display'}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <Tooltip>
                                <TooltipTrigger
                                  render={
                                    <Button
                                      size="icon"
                                      variant="ghost"
                                      className="text-destructive hover:text-destructive"
                                      onClick={() => setTargetRevoke(member)}
                                    >
                                      <UserX />
                                      <span className="sr-only">Revoke access</span>
                                    </Button>
                                  }
                                />
                                <TooltipContent>Revoke access</TooltipContent>
                              </Tooltip>
                            </TableCell>
                          </ContextMenuTrigger>
                          <ContextMenuContent>
                            <ContextMenuItem
                              variant="destructive"
                              onClick={() => setTargetRevoke(member)}
                            >
                              <UserX data-icon="inline-start" />
                              Revoke
                            </ContextMenuItem>
                          </ContextMenuContent>
                        </ContextMenu>
                      ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <Empty className="border border-dashed py-8 flex-1 justify-center">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Users />
                </EmptyMedia>
                <EmptyTitle>No members yet</EmptyTitle>
                <EmptyDescription>
                  Invite family or team members to share access to this home and its smart devices.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsInviteOpen(true)}
                >
                  <UserPlus data-icon="inline-start" />
                  Invite User
                </Button>
              </EmptyContent>
            </Empty>
          )}
        </CardContent>

        <InviteUserDialog
          homeId={homeId}
          open={isInviteOpen}
          onOpenChange={setIsInviteOpen}
          onSuccess={refresh}
        />

        <AlertDialog
          open={Boolean(targetRevoke)}
          onOpenChange={(open) => {
            if (!isDeleting && !open) setTargetRevoke(null);
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Revoke Access?</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to revoke access for <strong>{targetRevoke?.friendEmail}</strong>? They will
                immediately lose access to this home and all of its devices.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                onClick={(e) => {
                  e.preventDefault();
                  void handleRevoke();
                }}
                disabled={isDeleting}
              >
                {isDeleting && <Spinner data-icon="inline-start" />}
                Revoke Access
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Card>
    </TooltipProvider>
  );
}
