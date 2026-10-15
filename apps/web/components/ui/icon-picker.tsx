'use client';

import { Alert, AlertDescription, AlertTitle } from '@workspace/ui/alert';
import { Button } from '@workspace/ui/button';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@workspace/ui/empty';
import { FieldDescription } from '@workspace/ui/field';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@workspace/ui/input-group';
import { cn } from '@workspace/ui/lib/utils';
import { Popover, PopoverContent, PopoverTrigger } from '@workspace/ui/popover';
import { ScrollArea } from '@workspace/ui/scroll-area';
import { Spinner } from '@workspace/ui/spinner';
import { ChevronsUpDown, Search } from 'lucide-react';
import { useState } from 'react';
import type { useIconCatalog } from '@/hooks/api/use-icon-catalog';
import { filterIconOptions, getIconOption, type IconResource } from '@/lib/icons';

interface IconPickerProps {
  resource: IconResource;
  catalog: ReturnType<typeof useIconCatalog>;
  value?: string | null;
  onChange: (iconName: string) => void;
  disabled?: boolean;
  id?: string;
  'aria-invalid'?: boolean;
  placeholder?: string;
  className?: string;
}

export function IconPicker({
  resource,
  catalog,
  value,
  onChange,
  disabled = false,
  id,
  'aria-invalid': ariaInvalid,
  placeholder = 'Select icon…',
  className,
}: IconPickerProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const selectedLabelKey = catalog.metadata?.find((entry) => entry.key === value)?.labelKey;
  const selectedItem = getIconOption(value ?? '', resource, selectedLabelKey);
  const CurrentIcon = selectedItem.icon;
  const options = (catalog.metadata ?? []).map(({ key, labelKey }) => getIconOption(key, resource, labelKey));
  const filteredIcons = filterIconOptions(options, search);
  const unavailable = !catalog.icons?.length;

  return (
    <div className="flex flex-col gap-2">
      <Popover
        open={open}
        onOpenChange={(nextOpen) => {
          setOpen(nextOpen);
          if (!nextOpen) setSearch('');
        }}
      >
        <PopoverTrigger
          render={
            <Button
              id={id}
              type="button"
              variant="outline"
              aria-invalid={ariaInvalid}
              aria-expanded={open}
              className={cn('w-full justify-between font-normal', className)}
              disabled={disabled || unavailable}
            />
          }
        >
          <span className="flex items-center gap-2 truncate">
            <CurrentIcon
              aria-hidden="true"
              className="size-4 shrink-0 text-muted-foreground"
            />
            {value ? (
              <span className="truncate">{selectedItem.label}</span>
            ) : (
              <span className="text-muted-foreground">{placeholder}</span>
            )}
          </span>
          <ChevronsUpDown
            aria-hidden="true"
            data-icon="inline-end"
          />
        </PopoverTrigger>
        <PopoverContent
          className="w-72 max-w-[calc(100vw-2rem)] p-2.5 flex flex-col gap-2"
          align="start"
        >
          <InputGroup>
            <InputGroupInput
              aria-label="Search icons"
              placeholder="Search icons…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <InputGroupAddon>
              <Search aria-hidden="true" />
            </InputGroupAddon>
          </InputGroup>
          {filteredIcons.length === 0 ? (
            <Empty className="py-6">
              <EmptyHeader>
                <EmptyTitle>No icons found</EmptyTitle>
                <EmptyDescription>Try a different search.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <ScrollArea className="h-60 p-0.5">
              <div className="grid grid-cols-4 gap-1.5 pr-2.5">
                {filteredIcons.map((item) => {
                  const IconComponent = item.icon;
                  const isSelected = value === item.name;

                  return (
                    <button
                      key={item.name}
                      type="button"
                      disabled={disabled}
                      aria-pressed={isSelected}
                      aria-label={`${item.label} (${item.name})`}
                      title={`${item.label} (${item.name})`}
                      onClick={() => {
                        onChange(item.name);
                        setOpen(false);
                        setSearch('');
                      }}
                      className={cn(
                        'flex flex-col items-center justify-center gap-1 min-h-11 p-2 rounded-md border border-transparent cursor-pointer text-center hover:bg-muted/70 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50',
                        isSelected && 'bg-accent text-accent-foreground border-primary/50 font-medium',
                      )}
                    >
                      <IconComponent
                        aria-hidden="true"
                        className="size-5 shrink-0"
                      />
                      <span className="text-xs leading-tight truncate w-full text-center text-muted-foreground">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </ScrollArea>
          )}
        </PopoverContent>
      </Popover>
      {catalog.isLoading ? (
        <FieldDescription
          role="status"
          className="flex items-center gap-2"
        >
          <Spinner />
          Loading icons…
        </FieldDescription>
      ) : catalog.error || catalog.icons?.length === 0 ? (
        <Alert variant={catalog.error ? 'destructive' : 'default'}>
          <AlertTitle>{catalog.error ? 'Unable to load icons' : 'No icons available'}</AlertTitle>
          <AlertDescription>
            Retry to choose an icon. Your current icon is kept.
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled || catalog.isRefreshing}
              onClick={() => void catalog.refresh()}
            >
              {catalog.isRefreshing && <Spinner data-icon="inline-start" />}
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      ) : null}
    </div>
  );
}
