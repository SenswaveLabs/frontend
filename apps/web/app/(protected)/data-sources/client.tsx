'use client';

import { Button } from '@workspace/ui/button';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { DataPagination } from '@/components/data-pagination';
import { AddDataSourceDialog } from '@/components/data-sources/add-data-source-dialog';
import { DataSourcesTable } from '@/components/data-sources/data-sources-table';
import { PageHeader } from '@/components/patterns/page-header';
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
      <PageHeader
        title="Data Sources"
        description="Configure MQTT connectivity and inspect broker activity."
        actions={
          <Button
            size="sm"
            onClick={() => setIsAddDialogOpen(true)}
          >
            <Plus data-icon="inline-start" />
            Add Data Source
          </Button>
        }
      />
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
