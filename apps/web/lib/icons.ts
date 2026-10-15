import {
  AlarmClock,
  Battery,
  BatteryCharging,
  Box,
  Building,
  Building2,
  Camera,
  Castle,
  CircuitBoard,
  Cloud,
  Compass,
  Cpu,
  Droplet,
  Factory,
  Fan,
  Fingerprint,
  Flame,
  Gauge,
  Globe,
  Heart,
  HelpCircle,
  Home as HomeIcon,
  Hotel,
  House,
  HousePlug,
  Key,
  Landmark,
  Laptop,
  LaptopMinimal,
  Layers,
  Leaf,
  Lightbulb,
  LocateFixed,
  Lock,
  LockKeyhole,
  type LucideIcon,
  Map as MapIcon,
  MapPin,
  Mic,
  Monitor,
  Moon,
  Pin,
  Plug,
  Power,
  Radio,
  Server,
  ServerCog,
  Shield,
  ShoppingBag,
  Smartphone,
  Snowflake,
  Store,
  Sun,
  SunDim,
  Thermometer,
  Trees,
  Tv,
  Users,
  Warehouse,
  Waves,
  Wifi,
  Wrench,
  Zap,
} from 'lucide-react';

export type IconResource = 'homes' | 'devices';

export interface IconOption {
  name: string;
  label: string;
  icon: LucideIcon;
}

// Presentation only: selectable keys come from the resource's backend catalog.
const iconPresentations = new Map<string, Omit<IconOption, 'name'>>([
  ['bulb', { label: 'Lightbulb', icon: Lightbulb }],
  ['thermometer', { label: 'Thermometer', icon: Thermometer }],
  ['radio', { label: 'Radio', icon: Radio }],
  ['plug', { label: 'Plug', icon: Plug }],
  ['power', { label: 'Power', icon: Power }],
  ['zap', { label: 'Zap', icon: Zap }],
  ['fan', { label: 'Fan', icon: Fan }],
  ['tv', { label: 'TV', icon: Tv }],
  ['lock', { label: 'Lock', icon: Lock }],
  ['key', { label: 'Key', icon: Key }],
  ['cpu', { label: 'CPU', icon: Cpu }],
  ['wifi', { label: 'Wi-Fi', icon: Wifi }],
  ['droplet', { label: 'Water', icon: Droplet }],
  ['flame', { label: 'Flame', icon: Flame }],
  ['home', { label: 'Home', icon: House }],
  ['building', { label: 'Building', icon: Building }],
  ['building-2', { label: 'Building 2', icon: Building2 }],
  ['factory', { label: 'Factory', icon: Factory }],
  ['warehouse', { label: 'Warehouse', icon: Warehouse }],
  ['map-pin', { label: 'Location', icon: MapPin }],
  ['pin', { label: 'Pin', icon: Pin }],
  ['map', { label: 'Map', icon: MapIcon }],
  ['sun', { label: 'Sun', icon: Sun }],
  ['moon', { label: 'Moon', icon: Moon }],
  ['shield', { label: 'Shield', icon: Shield }],
  ['battery', { label: 'Battery', icon: Battery }],
  ['battery-charging', { label: 'Charging battery', icon: BatteryCharging }],
  ['gauge', { label: 'Gauge', icon: Gauge }],
  ['trees', { label: 'Trees', icon: Trees }],
  ['castle', { label: 'Castle', icon: Castle }],
  ['hotel', { label: 'Hotel', icon: Hotel }],
  ['store', { label: 'Store', icon: Store }],
  ['compass', { label: 'Compass', icon: Compass }],
  ['laptop', { label: 'Laptop', icon: Laptop }],
  ['desktop', { label: 'Desktop', icon: Monitor }],
  ['server', { label: 'Server', icon: Server }],
  ['cloud', { label: 'Cloud', icon: Cloud }],
  ['layers', { label: 'Layers', icon: Layers }],
  ['box', { label: 'Box', icon: Box }],
  ['wrench', { label: 'Wrench', icon: Wrench }],
  ['people', { label: 'People', icon: Users }],
  ['heart', { label: 'Heart', icon: Heart }],
  ['leaf', { label: 'Leaf', icon: Leaf }],
  ['globe', { label: 'Globe', icon: Globe }],
  ['camera', { label: 'Camera', icon: Camera }],
  ['phone-portrait', { label: 'Phone', icon: Smartphone }],
  ['alarm', { label: 'Alarm', icon: AlarmClock }],
  ['mic', { label: 'Microphone', icon: Mic }],
  ['finger-print', { label: 'Fingerprint', icon: Fingerprint }],
  ['snow', { label: 'Snow', icon: Snowflake }],
]);

const iconAliases = new Map([
  ['lightbulb', 'bulb'],
  ['flash', 'zap'],
  ['water', 'droplet'],
  ['lock-closed', 'lock'],
  ['lock-open', 'key'],
  ['hardware-chip', 'cpu'],
  ['business', 'building-2'],
  ['storefront', 'store'],
  ['location', 'map-pin'],
  ['sunny', 'sun'],
]);

const iconLabels = new Map<string, string>([
  ['icons.homes.home-outline', 'Home'],
  ['icons.homes.home', 'House'],
  ['icons.homes.business-outline', 'Business'],
  ['icons.homes.building', 'Building'],
  ['icons.homes.building-2', 'Apartment building'],
  ['icons.homes.factory', 'Factory'],
  ['icons.homes.warehouse', 'Warehouse'],
  ['icons.homes.castle', 'Castle'],
  ['icons.homes.hotel', 'Hotel'],
  ['icons.homes.storefront-outline', 'Storefront'],
  ['icons.homes.store', 'Store'],
  ['icons.homes.location-outline', 'Location'],
  ['icons.homes.map-pin', 'Map pin'],
  ['icons.homes.pin-outline', 'Pin'],
  ['icons.homes.map-outline', 'Map'],
  ['icons.homes.people-outline', 'People'],
  ['icons.homes.heart-outline', 'Heart'],
  ['icons.homes.leaf-outline', 'Leaf'],
  ['icons.homes.trees', 'Trees'],
  ['icons.homes.sunny-outline', 'Sunny'],
  ['icons.homes.sun', 'Sun'],
  ['icons.homes.globe-outline', 'Globe'],
  ['icons.devices.bulb-outline', 'Light bulb'],
  ['icons.devices.thermometer-outline', 'Thermometer'],
  ['icons.devices.lock-closed-outline', 'Closed lock'],
  ['icons.devices.lock-outline', 'Lock'],
  ['icons.devices.key-outline', 'Key'],
  ['icons.devices.camera-outline', 'Camera'],
  ['icons.devices.shield', 'Shield'],
  ['icons.devices.power-outline', 'Power'],
  ['icons.devices.plug-outline', 'Plug'],
  ['icons.devices.zap-outline', 'Electricity'],
  ['icons.devices.fan-outline', 'Fan'],
  ['icons.devices.hardware-chip-outline', 'Hardware chip'],
  ['icons.devices.cpu-outline', 'CPU'],
  ['icons.devices.wifi-outline', 'Wi-Fi'],
  ['icons.devices.radio-outline', 'Radio'],
  ['icons.devices.phone-portrait-outline', 'Phone'],
  ['icons.devices.laptop-outline', 'Laptop computer'],
  ['icons.devices.laptop', 'Laptop'],
  ['icons.devices.desktop-outline', 'Desktop'],
  ['icons.devices.tv-outline', 'TV'],
  ['icons.devices.server-outline', 'Server rack'],
  ['icons.devices.server', 'Server'],
  ['icons.devices.cloud', 'Cloud'],
  ['icons.devices.battery-charging-outline', 'Charging battery'],
  ['icons.devices.battery', 'Battery'],
  ['icons.devices.alarm-outline', 'Alarm'],
  ['icons.devices.mic-outline', 'Microphone'],
  ['icons.devices.finger-print-outline', 'Fingerprint'],
  ['icons.devices.water-outline', 'Water'],
  ['icons.devices.droplet-outline', 'Droplet'],
  ['icons.devices.leaf-outline', 'Leaf'],
  ['icons.devices.snow-outline', 'Snow'],
  ['icons.devices.flame-outline', 'Flame'],
  ['icons.devices.gauge', 'Gauge'],
  ['icons.devices.box', 'Box'],
  ['icons.devices.wrench', 'Wrench'],
]);

const catalogIconOverrides: Record<IconResource, Map<string, LucideIcon>> = {
  homes: new Map([
    ['home-outline', HousePlug],
    ['business-outline', Landmark],
    ['storefront-outline', ShoppingBag],
    ['location-outline', LocateFixed],
    ['sunny-outline', SunDim],
  ]),
  devices: new Map([
    ['lock-closed-outline', LockKeyhole],
    ['hardware-chip-outline', CircuitBoard],
    ['laptop-outline', LaptopMinimal],
    ['server-outline', ServerCog],
    ['water-outline', Waves],
  ]),
};

const iconSuffix = /-(outline|sharp|fill|solid)$/;

function getIconPresentation(iconName?: string | null, resource?: IconResource) {
  const key = iconName?.trim().toLowerCase() ?? '';
  const name = key.replace(iconSuffix, '');
  const presentation = iconPresentations.get(iconAliases.get(name) ?? name);
  const icon = resource && catalogIconOverrides[resource].get(key);
  return presentation && icon ? { ...presentation, icon } : presentation;
}

export function resolveIconComponent(iconName?: string | null, fallback: LucideIcon = HelpCircle) {
  return getIconPresentation(iconName)?.icon ?? fallback;
}

export function getHomeIconComponent(iconName?: string | null) {
  return getIconPresentation(iconName, 'homes')?.icon ?? HomeIcon;
}

export function getDeviceIconComponent(iconName?: string | null) {
  return getIconPresentation(iconName, 'devices')?.icon ?? Cpu;
}

export function getIconOption(name: string, resource: IconResource, labelKey?: string): IconOption {
  const presentation = getIconPresentation(name, resource);
  return {
    name,
    label: (labelKey && iconLabels.get(labelKey)) ?? presentation?.label ?? name,
    icon: presentation?.icon ?? (resource === 'homes' ? HomeIcon : Cpu),
  };
}

export function filterIconOptions(options: IconOption[], query: string) {
  const normalizedQuery = query.trim().toLowerCase();
  return options.filter(
    (item) => item.name.toLowerCase().includes(normalizedQuery) || item.label.toLowerCase().includes(normalizedQuery),
  );
}
