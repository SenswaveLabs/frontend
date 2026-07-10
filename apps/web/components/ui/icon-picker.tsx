'use client';

import { Button } from '@workspace/ui/button';
import { Input } from '@workspace/ui/input';
import { cn } from '@workspace/ui/lib/utils';
import { Popover, PopoverContent, PopoverTrigger } from '@workspace/ui/popover';
import { ScrollArea } from '@workspace/ui/scroll-area';
import {
  Battery,
  Box,
  Building,
  Building2,
  Castle,
  ChevronsUpDown,
  Cloud,
  Compass,
  Cpu,
  Droplet,
  Factory,
  Fan,
  Flame,
  Gauge,
  HelpCircle,
  Home as HomeIcon,
  Hotel,
  Key,
  Laptop,
  Layers,
  Lightbulb,
  Lock,
  MapPin,
  Moon,
  Plug,
  Radio,
  Search,
  Server,
  Shield,
  Store,
  Sun,
  Thermometer,
  Trees,
  Tv,
  Warehouse,
  Wifi,
  Wrench,
  Zap,
} from 'lucide-react';
import { useMemo, useState } from 'react';

export interface IconOption {
  name: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const availableIcons: IconOption[] = [
  { name: 'bulb-outline', label: 'Lightbulb', icon: Lightbulb },
  { name: 'thermometer-outline', label: 'Thermometer', icon: Thermometer },
  { name: 'radio-outline', label: 'Radio', icon: Radio },
  { name: 'plug-outline', label: 'Plug', icon: Plug },
  { name: 'zap-outline', label: 'Zap', icon: Zap },
  { name: 'fan-outline', label: 'Fan', icon: Fan },
  { name: 'tv-outline', label: 'Tv', icon: Tv },
  { name: 'lock-outline', label: 'Lock', icon: Lock },
  { name: 'key-outline', label: 'Key', icon: Key },
  { name: 'cpu-outline', label: 'Cpu', icon: Cpu },
  { name: 'wifi-outline', label: 'Wifi', icon: Wifi },
  { name: 'droplet-outline', label: 'Droplet', icon: Droplet },
  { name: 'flame-outline', label: 'Flame', icon: Flame },
  { name: 'home', label: 'Home', icon: HomeIcon },
  { name: 'building', label: 'Building', icon: Building },
  { name: 'building-2', label: 'Building 2', icon: Building2 },
  { name: 'factory', label: 'Factory', icon: Factory },
  { name: 'warehouse', label: 'Warehouse', icon: Warehouse },
  { name: 'map-pin', label: 'Map Pin', icon: MapPin },
  { name: 'sun', label: 'Sun', icon: Sun },
  { name: 'moon', label: 'Moon', icon: Moon },
  { name: 'shield', label: 'Shield', icon: Shield },
  { name: 'battery', label: 'Battery', icon: Battery },
  { name: 'gauge', label: 'Gauge', icon: Gauge },
  { name: 'trees', label: 'Trees', icon: Trees },
  { name: 'castle', label: 'Castle', icon: Castle },
  { name: 'hotel', label: 'Hotel', icon: Hotel },
  { name: 'store', label: 'Store', icon: Store },
  { name: 'compass', label: 'Compass', icon: Compass },
  { name: 'laptop', label: 'Laptop', icon: Laptop },
  { name: 'server', label: 'Server', icon: Server },
  { name: 'cloud', label: 'Cloud', icon: Cloud },
  { name: 'layers', label: 'Layers', icon: Layers },
  { name: 'box', label: 'Box', icon: Box },
  { name: 'wrench', label: 'Wrench', icon: Wrench },
];

const iconMap = new Map<string, IconOption['icon']>(availableIcons.map((item) => [item.name.toLowerCase(), item.icon]));

const iconAliases: Record<string, string> = {
  lightbulb: 'bulb-outline',
  bulb: 'bulb-outline',
  'bulb-outline': 'bulb-outline',
  thermometer: 'thermometer-outline',
  'thermometer-outline': 'thermometer-outline',
  radio: 'radio-outline',
  'radio-outline': 'radio-outline',
  plug: 'plug-outline',
  'plug-outline': 'plug-outline',
  zap: 'zap-outline',
  'zap-outline': 'zap-outline',
  fan: 'fan-outline',
  'fan-outline': 'fan-outline',
  tv: 'tv-outline',
  'tv-outline': 'tv-outline',
  lock: 'lock-outline',
  'lock-outline': 'lock-outline',
  key: 'key-outline',
  'key-outline': 'key-outline',
  cpu: 'cpu-outline',
  'cpu-outline': 'cpu-outline',
  wifi: 'wifi-outline',
  'wifi-outline': 'wifi-outline',
  droplet: 'droplet-outline',
  'droplet-outline': 'droplet-outline',
  flame: 'flame-outline',
  'flame-outline': 'flame-outline',
  flash: 'zap-outline',
  water: 'droplet-outline',
  power: 'plug-outline',
  desktop: 'laptop',
  'lock-closed': 'lock-outline',
  'lock-open': 'key-outline',
  'hardware-chip': 'cpu-outline',
};

export function resolveIconComponent(iconName?: string | null, fallback: IconOption['icon'] = HelpCircle) {
  if (!iconName) return fallback;
  const normalized = iconName.trim().toLowerCase();

  const directMatch = iconMap.get(normalized);
  if (directMatch) return directMatch;

  const aliasTarget = iconAliases[normalized];
  if (aliasTarget) {
    const aliasMatch = iconMap.get(aliasTarget);
    if (aliasMatch) return aliasMatch;
  }

  const baseName = normalized.replace(/-(outline|sharp|fill|solid)$/g, '').replace(/-(closed|open)$/g, '');
  const baseMatch = iconMap.get(baseName);
  if (baseMatch) return baseMatch;

  const baseAlias = iconAliases[baseName];
  if (baseAlias) {
    const baseAliasMatch = iconMap.get(baseAlias);
    if (baseAliasMatch) return baseAliasMatch;
  }

  return fallback;
}

export function getHomeIconComponent(iconName?: string | null) {
  return resolveIconComponent(iconName, HomeIcon);
}

export function getDeviceIconComponent(iconName?: string | null) {
  return resolveIconComponent(iconName, Cpu);
}

interface IconPickerProps {
  value?: string | null;
  onChange: (iconName: string) => void;
  disabled?: boolean;
  id?: string;
  placeholder?: string;
  className?: string;
}

export function IconPicker({
  value,
  onChange,
  disabled = false,
  id,
  placeholder = 'Select icon...',
  className,
}: IconPickerProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const CurrentIcon = useMemo(() => getHomeIconComponent(value), [value]);

  const selectedItem = useMemo(() => {
    if (!value) return undefined;
    const valLower = value.toLowerCase();
    const direct = availableIcons.find((item) => item.name.toLowerCase() === valLower);
    if (direct) return direct;
    const aliasKey = iconAliases[valLower];
    if (aliasKey) {
      return availableIcons.find((item) => item.name.toLowerCase() === aliasKey.toLowerCase());
    }
    return undefined;
  }, [value]);

  const filteredIcons = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return availableIcons;
    return availableIcons.filter((item) => item.name.toLowerCase().includes(q) || item.label.toLowerCase().includes(q));
  }, [search]);

  return (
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
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className={cn('w-full justify-between font-normal', className)}
            disabled={disabled}
          />
        }
      >
        <span className="flex items-center gap-2 truncate">
          <CurrentIcon className="size-4 shrink-0 text-muted-foreground" />
          {selectedItem ? (
            <span className="truncate">{selectedItem.label}</span>
          ) : value ? (
            <span className="truncate">{value}</span>
          ) : (
            <span className="text-muted-foreground">{placeholder}</span>
          )}
        </span>
        <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
      </PopoverTrigger>
      <PopoverContent
        className="w-72 p-2.5 flex flex-col gap-2"
        align="start"
      >
        <div className="relative flex items-center">
          <Search className="absolute left-2.5 size-3.5 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Search icon..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-8 pl-8 text-xs"
          />
        </div>
        {filteredIcons.length === 0 ? (
          <div className="text-xs text-muted-foreground text-center py-6">No icons found.</div>
        ) : (
          <ScrollArea className="h-60 p-0.5">
            <div className="grid grid-cols-4 gap-1.5 pr-2.5">
              {filteredIcons.map((item) => {
                const IconComponent = item.icon;
                const isSelected = value?.toLowerCase() === item.name.toLowerCase();

                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => {
                      onChange(item.name);
                      setOpen(false);
                    }}
                    className={cn(
                      'flex flex-col items-center justify-center gap-1 p-2 rounded-md border border-transparent cursor-pointer text-center hover:bg-muted/70 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      isSelected && 'bg-accent text-accent-foreground border-primary/50 font-medium',
                    )}
                  >
                    <IconComponent className="size-5 shrink-0" />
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
  );
}
