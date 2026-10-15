import type { LucideIcon } from 'lucide-react';
import {
  Camera,
  Cpu,
  Fingerprint,
  Home as HomeIcon,
  HousePlug,
  Landmark,
  Lightbulb,
  LockKeyhole,
  Map as MapIcon,
  Power,
  Smartphone,
} from 'lucide-react';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { filterIconOptions, getDeviceIconComponent, getHomeIconComponent, getIconOption } from '@/lib/icons';
import { createDeviceRequestSchema, updateDeviceRequestSchema } from '@/lib/schemas/devices';
import { createHomeRequestSchema, updateHomeRequestSchema } from '@/lib/schemas/homes';
import { deviceIconKeys, homeIconKeys } from '@/lib/schemas/icon-catalogs.fixture';
import { createIconSelectionSchema, iconCatalogSchema } from '@/lib/schemas/icons';
import geometry from '@/lib/schemas/resource-icon-geometry.fixture.json';

const ROOT_SVG_REGEX = /^<svg\b([^>]*)>([\s\S]*)<\/svg>$/;
const SVG_ATTRIBUTE_REGEX = /([A-Za-z_:][\w:.-]*)="([^"]*)"/g;
const SVG_NODE_REGEX = /<([A-Za-z][\w-]*)\b([^>]*?)(?:\/>|><\/\1>)/g;

function renderGeometry(icon: LucideIcon) {
  const markup = renderToStaticMarkup(createElement(icon, { size: 24, strokeWidth: 2 }));
  const root = ROOT_SVG_REGEX.exec(markup);
  if (!root?.[1] || root[2] === undefined) throw new Error('Lucide icon did not render an SVG.');
  const rootAttributes = Object.fromEntries(
    [...root[1].matchAll(SVG_ATTRIBUTE_REGEX)].map(([, key, value]) => [key, value]),
  );
  const nodes = [...root[2].matchAll(SVG_NODE_REGEX)].map(([, type, rawAttributes]) => {
    if (type === undefined || rawAttributes === undefined) throw new Error('Lucide icon rendered an invalid node.');
    return {
      type,
      attributes: Object.fromEntries(
        [...rawAttributes.matchAll(SVG_ATTRIBUTE_REGEX)].map(([, key, value]) => [key, value]),
      ),
    };
  });
  return {
    viewBox: rootAttributes.viewBox,
    strokeWidth: Number(rootAttributes['stroke-width']),
    nodes,
  };
}

const catalogEntries = [
  ...geometry.resources.homes.map((entry) => [entry.key, 'homes', entry.labelKey, entry.labelEn] as const),
  ...geometry.resources.devices.map((entry) => [entry.key, 'devices', entry.labelKey, entry.labelEn] as const),
];

describe('backend icon contract', () => {
  it.each([
    ['home-outline', HousePlug],
    ['business-outline', Landmark],
    ['map-outline', MapIcon],
  ])('renders Home key %s with its local glyph', (key, glyph) => {
    expect(getHomeIconComponent(key)).toBe(glyph);
  });

  it.each([
    ['camera-outline', Camera],
    ['lock-closed-outline', LockKeyhole],
    ['phone-portrait-outline', Smartphone],
    ['finger-print-outline', Fingerprint],
    ['power-outline', Power],
  ])('renders Device key %s with its local glyph', (key, glyph) => {
    expect(getDeviceIconComponent(key)).toBe(glyph);
  });

  it('omits an unchanged Device icon without inserting the create default into PATCH', () => {
    expect(
      JSON.parse(JSON.stringify(updateDeviceRequestSchema.parse({ name: 'Renamed device', icon: undefined }))),
    ).toEqual({
      name: 'Renamed device',
    });
  });

  it('retains the Device create default', () => {
    expect(createDeviceRequestSchema.parse({ homeId: 'home-id', name: 'New device' }).icon).toBe('bulb-outline');
  });

  it.each(catalogEntries)('keeps exact key %s and uses its server labelKey', (key, resource, labelKey, labelEn) => {
    const option = getIconOption(key, resource, labelKey);
    expect(option.name).toBe(key);
    expect(option.label).toBe(labelEn);
  });

  it('uses every canonical key with its expected installed Lucide primitive geometry', () => {
    for (const resource of ['homes', 'devices'] as const) {
      for (const entry of geometry.resources[resource]) {
        expect(renderGeometry(getIconOption(entry.key, resource).icon)).toEqual({
          viewBox: geometry.viewBox,
          strokeWidth: geometry.strokeWidth,
          nodes: geometry.symbols[entry.symbol as keyof typeof geometry.symbols],
        });
      }
    }
  });

  it('keeps a unique glyph for every current Home catalog key', () => {
    const glyphs = homeIconKeys.map((key) => JSON.stringify(renderGeometry(getIconOption(key, 'homes').icon).nodes));
    expect(new Set(glyphs).size).toBe(homeIconKeys.length);
  });

  it('keeps a unique glyph for every current Device catalog key', () => {
    const glyphs = deviceIconKeys.map((key) =>
      JSON.stringify(renderGeometry(getIconOption(key, 'devices').icon).nodes),
    );
    expect(new Set(glyphs).size).toBe(deviceIconKeys.length);
  });

  it('uses the server-selected labelKey for the local English label', () => {
    expect(getIconOption('home-outline', 'homes', 'icons.homes.business-outline').label).toBe('Business');
  });

  it('searches catalog options by their labelKey-selected English label', () => {
    const option = getIconOption('building-2', 'homes', 'icons.homes.building-2');
    expect(filterIconOptions([option], 'apartment')).toEqual([option]);
  });

  it.each(['constructor', '__proto__'])('uses a safe fallback for unknown labelKey %s', (labelKey) => {
    expect(getIconOption('home', 'homes', labelKey).label).toBe('Home');
    expect(getIconOption('__proto__', 'homes', labelKey).label).toBe('__proto__');
  });

  it('renders historical aliases while preserving their stored keys', () => {
    expect(getIconOption('Lightbulb', 'devices')).toEqual({
      name: 'Lightbulb',
      label: 'Lightbulb',
      icon: Lightbulb,
    });
    expect(createIconSelectionSchema(undefined, 'Lightbulb').parse('Lightbulb')).toBe('Lightbulb');
  });

  it('uses resource fallbacks without rewriting unknown or historical keys', () => {
    expect(getIconOption('old-home', 'homes')).toEqual({ name: 'old-home', label: 'old-home', icon: HomeIcon });
    expect(getIconOption('Future.Device', 'devices')).toEqual({
      name: 'Future.Device',
      label: 'Future.Device',
      icon: Cpu,
    });
    expect(getHomeIconComponent(null)).toBe(HomeIcon);
    expect(getDeviceIconComponent('')).toBe(Cpu);
  });

  it('accepts a new unknown presentation key supplied by the backend', () => {
    const catalog = iconCatalogSchema.parse([{ key: 'Future.Device', labelKey: 'icons.devices.future-device' }]);
    expect(createIconSelectionSchema(catalog.map(({ key }) => key)).parse('Future.Device')).toBe('Future.Device');
  });

  it('accepts exact V1 metadata and rejects duplicate keys', () => {
    expect(iconCatalogSchema.parse([{ key: 'home-outline', labelKey: 'icons.homes.home-outline' }])).toEqual([
      { key: 'home-outline', labelKey: 'icons.homes.home-outline' },
    ]);
    expect(
      iconCatalogSchema.safeParse([
        { key: 'home-outline', labelKey: 'icons.homes.home-outline' },
        { key: 'home-outline', labelKey: 'icons.homes.other-home' },
      ]).success,
    ).toBe(false);
  });

  it.each(
    [
      null,
      {},
      'home',
      ['home'],
      ['home', 1],
      [{ key: 'home-outline' }],
      [{ key: '', labelKey: 'icons.homes.home-outline' }],
      [{ key: 'home-outline', labelKey: '' }],
      [{ key: 'home-outline', labelKey: 'icons.homes.home-outline', symbol: 'House' }],
    ].map((response) => ({ response })),
  )('rejects malformed or old catalog %j', ({ response }) => {
    expect(iconCatalogSchema.safeParse(response).success).toBe(false);
  });

  it('accepts empty catalogs without substituting local options', () => {
    expect(iconCatalogSchema.parse([])).toEqual([]);
    expect(createIconSelectionSchema([]).safeParse('home').success).toBe(false);
  });

  it.each([
    [homeIconKeys, 'home'],
    [homeIconKeys, 'home-outline'],
    [deviceIconKeys, 'bulb-outline'],
  ])('validates supported defaults against the loaded catalog', (catalog, key) => {
    expect(createIconSelectionSchema(catalog).parse(key)).toBe(key);
    expect(createIconSelectionSchema(undefined).safeParse(key).success).toBe(false);
    expect(createIconSelectionSchema(['different-key']).safeParse(key).success).toBe(false);
  });

  it('rejects wrong-resource, differently cased and padded keys', () => {
    expect(createIconSelectionSchema(homeIconKeys).safeParse('bulb-outline').success).toBe(false);
    expect(createIconSelectionSchema(deviceIconKeys).safeParse('home').success).toBe(false);
    expect(createIconSelectionSchema(homeIconKeys).safeParse('HOME').success).toBe(false);
    expect(createIconSelectionSchema(homeIconKeys).safeParse(' home ').success).toBe(false);
  });

  it.each([undefined, []])('allows unrelated edits retaining historical icons when catalog is %j', (catalog) => {
    expect(createIconSelectionSchema(catalog, 'old-icon').parse('old-icon')).toBe('old-icon');
    expect(createIconSelectionSchema(catalog, '').parse('')).toBe('');
    expect(createIconSelectionSchema(catalog, 'old-icon').safeParse('different-old-icon').success).toBe(false);
    expect(createIconSelectionSchema(catalog).safeParse('old-icon').success).toBe(false);
  });

  it('keeps exact backend keys in create and PATCH payloads', () => {
    expect(createHomeRequestSchema.parse({ name: 'New home', icon: 'home-outline' }).icon).toBe('home-outline');
    expect(
      createDeviceRequestSchema.parse({ homeId: 'home-id', name: 'New device', icon: 'hardware-chip-outline' }).icon,
    ).toBe('hardware-chip-outline');
    expect(updateHomeRequestSchema.parse({ icon: 'home-outline' }).icon).toBe('home-outline');
    expect(updateDeviceRequestSchema.parse({ icon: 'lock-closed-outline' }).icon).toBe('lock-closed-outline');
  });

  it.each([null, ''])('preserves empty PATCH icon values %j', (icon) => {
    expect(updateHomeRequestSchema.parse({ icon }).icon).toBe(icon);
    expect(updateDeviceRequestSchema.parse({ icon }).icon).toBe(icon);
  });
});
