'use client';

import { Button } from '@workspace/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@workspace/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@workspace/ui/popover';
import { Check, ChevronsUpDown, Database } from 'lucide-react';
import { useState } from 'react';
import { useDataSources } from '@/hooks/api/use-data-sources';

interface DataSourcesComboboxProps {
  value?: string | null;
  onValueChange: (value: string | null) => void;
  disabled?: boolean;
  placeholder?: string;
}

export function DataSourcesCombobox({
  value,
  onValueChange,
  disabled = false,
  placeholder = 'Select Data Source...',
}: DataSourcesComboboxProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const { dataSources, isLoading } = useDataSources({
    page: 1,
    size: 50,
  });

  const items = dataSources?.items ?? [];
  const selectedItem = items.find((item) => item.id === value);

  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
    >
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between font-normal"
            disabled={disabled}
          />
        }
      >
        <span className="flex items-center gap-2 truncate">
          <Database className="size-4 shrink-0 text-muted-foreground" />
          {selectedItem ? (
            <span className="truncate">{selectedItem.name}</span>
          ) : (
            <span className="text-muted-foreground">{placeholder}</span>
          )}
        </span>
        <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
      </PopoverTrigger>
      <PopoverContent
        className="w-75 p-0"
        align="start"
      >
        <Command>
          <CommandInput
            placeholder="Search data source..."
            value={search}
            onValueChange={setSearch}
          />
          <CommandList>
            {isLoading ? (
              <div className="py-6 text-center text-sm text-muted-foreground">Loading data sources...</div>
            ) : items.length === 0 ? (
              <CommandEmpty>No data sources found.</CommandEmpty>
            ) : (
              <CommandGroup>
                <CommandItem
                  value="none-selected"
                  onSelect={() => {
                    onValueChange(null);
                    setOpen(false);
                  }}
                >
                  <span className="text-muted-foreground">None (No Data Source)</span>
                  {value === null || value === '' ? <Check className="ml-auto size-4" /> : null}
                </CommandItem>
                {items.map((item) => (
                  <CommandItem
                    key={item.id}
                    value={`${item.name} ${item.id}`}
                    onSelect={() => {
                      onValueChange(item.id === value ? null : item.id);
                      setOpen(false);
                    }}
                  >
                    <span className="truncate">{item.name}</span>
                    {item.id === value ? <Check className="ml-auto size-4" /> : null}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
