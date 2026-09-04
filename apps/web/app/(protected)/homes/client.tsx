'use client';

import { Button } from '@workspace/ui/button';
import { LogIn, Plus } from 'lucide-react';
import { useState } from 'react';
import { DataPagination } from '@/components/data-pagination';
import { AddHomeDialog } from '@/components/homes/add-home-dialog';
import { HomesTable } from '@/components/homes/homes-table';
import { JoinHomeDialog } from '@/components/homes/join-home-dialog';
import { PageHeader } from '@/components/patterns/page-header';
import { useHomes } from '@/hooks/api/use-homes';

export function HomesClient() {
  const [page, setPage] = useState(1);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isJoinDialogOpen, setIsJoinDialogOpen] = useState(false);
  const pageSize = 10;

  const { homes, isLoading, refresh } = useHomes({
    page,
    size: pageSize,
  });

  const items = homes?.items ?? [];

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Homes"
        description="Organize locations, data-source bindings, and member access."
        actions={
          <>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setIsJoinDialogOpen(true)}
            >
              <LogIn data-icon="inline-start" />
              Join Home
            </Button>
            <Button
              size="sm"
              onClick={() => setIsAddDialogOpen(true)}
            >
              <Plus data-icon="inline-start" />
              Add Home
            </Button>
          </>
        }
      />

      <HomesTable
        items={items}
        isLoading={isLoading}
        onRefresh={refresh}
      />

      <DataPagination
        page={page}
        pageSize={pageSize}
        itemCount={items.length}
        isLoading={isLoading}
        onPageChange={setPage}
      />

      <AddHomeDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onSuccess={refresh}
      />

      <JoinHomeDialog
        open={isJoinDialogOpen}
        onOpenChange={setIsJoinDialogOpen}
        onSuccess={refresh}
      />
    </div>
  );
}
