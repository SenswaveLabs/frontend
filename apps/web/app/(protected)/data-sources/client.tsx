'use client';

import { Button } from '@workspace/ui/button';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { DataPagination } from '@/components/data-pagination';
import { AddDataSourceDialog } from '@/components/data-sources/add-data-source-dialog';
import { DataSourcesTable } from '@/components/data-sources/data-sources-table';
import { useDataSources } from '@/hooks/api/use-data-sources';

export function DataSourcesClient() {
  const [page, setPage] = useState(1);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const pageSize = 10;

  const { dataSources, isLoading, refresh } = useDataSources({
    page,
    size: pageSize,
  });

  const items = dataSources?.items ?? [];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Data Sources</h1>
        <Button
          size="sm"
          onClick={() => setIsAddDialogOpen(true)}
        >
          <Plus />
          Add Data Source
        </Button>
      </div>
      <DataSourcesTable
        items={items}
        isLoading={isLoading}
      />
      <DataPagination
        page={page}
        pageSize={pageSize}
        itemCount={items.length}
        isLoading={isLoading}
        onPageChange={setPage}
      />
      <AddDataSourceDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onSuccess={refresh}
      />
    </div>
  );
}
