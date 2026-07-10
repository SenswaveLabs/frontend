import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from '@workspace/ui/pagination';

interface DataPaginationProps {
  page: number;
  pageSize: number;
  itemCount: number;
  totalCount?: number;
  isLoading?: boolean;
  onPageChange: (newPage: number) => void;
}

export function DataPagination({
  page,
  pageSize,
  itemCount,
  totalCount,
  isLoading,
  onPageChange,
}: DataPaginationProps) {
  const totalPages = totalCount ? Math.ceil(totalCount / pageSize) : undefined;
  const isPreviousDisabled = page <= 1 || isLoading;
  const isNextDisabled = (totalCount !== undefined ? page * pageSize >= totalCount : itemCount < pageSize) || isLoading;

  return (
    <div className="flex items-center justify-between">
      <div className="text-muted-foreground text-sm font-medium">
        Page {page}
        {totalPages ? ` of ${totalPages}` : ''}
      </div>
      <Pagination className="mx-0 w-auto">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              href="#"
              onClick={(e) => {
                e.preventDefault();
                if (!isPreviousDisabled) {
                  onPageChange(page - 1);
                }
              }}
              aria-disabled={isPreviousDisabled}
              className={isPreviousDisabled ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
            />
          </PaginationItem>
          <PaginationItem>
            <PaginationNext
              href="#"
              onClick={(e) => {
                e.preventDefault();
                if (!isNextDisabled) {
                  onPageChange(page + 1);
                }
              }}
              aria-disabled={isNextDisabled}
              className={isNextDisabled ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}
