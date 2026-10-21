import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from '@workspace/ui/context-menu';
import { IconAction } from '@workspace/ui/icon-action';
import { Skeleton } from '@workspace/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/table';
import { Trash2 } from 'lucide-react';
import { SubscriptionDto } from '@/lib/schemas/data-sources';
import { formatDate } from '@/lib/utils/date';

interface SubscriptionsTableProps {
  items: SubscriptionDto[];
  isLoading?: boolean;
  onDelete: (subscription: SubscriptionDto) => void;
}

export function SubscriptionsTable({ items, isLoading, onDelete }: SubscriptionsTableProps) {
  return (
    <div className="rounded-md border">
      <Table density="compact">
        <TableHeader>
          <TableRow>
            <TableHead>Topic Filter</TableHead>
            <TableHead>Created At</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading
            ? Array.from({ length: 3 }).map((_, i) => (
                <TableRow key={`sub-skel-${i}`}>
                  <TableCell>
                    <Skeleton className="h-4 w-44" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-32" />
                  </TableCell>
                  <TableCell className="text-right">
                    <Skeleton className="h-8 w-8 ml-auto" />
                  </TableCell>
                </TableRow>
              ))
            : items.map((sub) => (
                <ContextMenu key={sub.id}>
                  <ContextMenuTrigger render={<TableRow />}>
                    <TableCell className="font-mono text-xs font-medium">{sub.topic}</TableCell>
                    <TableCell className="text-muted-foreground text-xs whitespace-nowrap">
                      {sub.createdAt ? formatDate(sub.createdAt) : '-'}
                    </TableCell>
                    <TableCell className="text-right">
                      <IconAction
                        label="Delete subscription"
                        icon={Trash2}
                        variant="ghost"
                        className="text-destructive hover:text-destructive"
                        onClick={() => onDelete(sub)}
                      />
                    </TableCell>
                  </ContextMenuTrigger>
                  <ContextMenuContent>
                    <ContextMenuItem
                      variant="destructive"
                      onClick={() => onDelete(sub)}
                    >
                      <Trash2 data-icon="inline-start" />
                      Delete
                    </ContextMenuItem>
                  </ContextMenuContent>
                </ContextMenu>
              ))}
        </TableBody>
      </Table>
    </div>
  );
}
