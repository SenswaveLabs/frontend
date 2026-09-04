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
import { Button } from '@workspace/ui/button';
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@workspace/ui/card';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@workspace/ui/empty';
import { Spinner } from '@workspace/ui/spinner';
import { TooltipProvider } from '@workspace/ui/tooltip';
import { Plus, Radio, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { AddSubscriptionDialog } from '@/components/data-sources/add-subscription-dialog';
import { SubscriptionsTable } from '@/components/data-sources/subscriptions-table';
import { useDataSourceSubscriptions, useDeleteSubscription } from '@/hooks/api/use-data-sources';
import { handleApiError } from '@/lib/api/handle-api-error';
import { SubscriptionDto } from '@/lib/schemas/data-sources';

interface SubscriptionsCardProps {
  brokerId: string;
}

export function SubscriptionsCard({ brokerId }: SubscriptionsCardProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [subscriptionToDelete, setSubscriptionToDelete] = useState<SubscriptionDto | null>(null);

  const { subscriptions, isLoading, refresh } = useDataSourceSubscriptions(brokerId);
  const { deleteSubscription, isDeleting } = useDeleteSubscription(brokerId);

  const handleDelete = async () => {
    if (!subscriptionToDelete) return;

    try {
      await deleteSubscription(subscriptionToDelete.id);
      toast.success(`Subscription '${subscriptionToDelete.topic}' removed`);
      setSubscriptionToDelete(null);
      refresh();
    } catch (err) {
      handleApiError(err, 'Failed to delete subscription');
    }
  };

  const items = subscriptions?.items ?? [];

  return (
    <TooltipProvider delay={300}>
      <Card>
        <CardHeader>
          <CardTitle>Subscriptions</CardTitle>
          <CardAction>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setIsAddDialogOpen(true)}
            >
              <Plus data-icon="inline-start" />
              Add Topic
            </Button>
          </CardAction>
        </CardHeader>

        <CardContent>
          {isLoading || items.length > 0 ? (
            <SubscriptionsTable
              items={items}
              isLoading={isLoading}
              onDelete={setSubscriptionToDelete}
            />
          ) : (
            <Empty className="border border-dashed py-8">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Radio />
                </EmptyMedia>
                <EmptyTitle>No subscriptions added yet</EmptyTitle>
                <EmptyDescription>
                  Add MQTT topic filters to listen for incoming messages on this broker.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsAddDialogOpen(true)}
                >
                  <Plus data-icon="inline-start" />
                  Add Topic
                </Button>
              </EmptyContent>
            </Empty>
          )}
        </CardContent>

        <AddSubscriptionDialog
          brokerId={brokerId}
          open={isAddDialogOpen}
          onOpenChange={setIsAddDialogOpen}
          onSuccess={refresh}
        />

        <AlertDialog
          open={Boolean(subscriptionToDelete)}
          onOpenChange={(open) => {
            if (!open) setSubscriptionToDelete(null);
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Subscription</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to remove subscription for topic filter{' '}
                <strong className="font-mono text-foreground">{subscriptionToDelete?.topic}</strong>?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                disabled={isDeleting}
                onClick={handleDelete}
              >
                {isDeleting ? <Spinner /> : <Trash2 data-icon="inline-start" />}
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Card>
    </TooltipProvider>
  );
}
