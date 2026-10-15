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
import { getDeviceIconComponent, getHomeIconComponent, getIconOption } from '@/lib/icons';
import { createDeviceRequestSchema, updateDeviceRequestSchema } from '@/lib/schemas/devices';
import { createHomeRequestSchema, updateHomeRequestSchema } from '@/lib/schemas/homes';
import { deviceIconCatalog, homeIconCatalog } from '@/lib/schemas/icon-catalogs.fixture';
import { createIconSelectionSchema, iconCatalogSchema } from '@/lib/schemas/icons';

function renderGlyph(icon: LucideIcon) {
  return renderToStaticMarkup(createElement(icon)).replace(/^<svg[^>]*>|<\/svg>$/g, '');
}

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

  it.each(homeIconCatalog)('presents Home catalog key %s without changing its value', (key) => {
    const option = getIconOption(key, 'homes');
    expect(option.name).toBe(key);
    expect(option.label).not.toBe(key);
  });

  it.each(deviceIconCatalog)('presents Device catalog key %s without changing its value', (key) => {
    const option = getIconOption(key, 'devices');
    expect(option.name).toBe(key);
    expect(option.label).not.toBe(key);
  });

  it('uses a unique glyph for every current Home catalog key', () => {
    const glyphs = homeIconCatalog.map((key) => renderGlyph(getIconOption(key, 'homes').icon));
    expect(new Set(glyphs).size).toBe(homeIconCatalog.length);
  });

  it('uses a unique glyph for every current Device catalog key', () => {
    const glyphs = deviceIconCatalog.map((key) => renderGlyph(getIconOption(key, 'devices').icon));
    expect(new Set(glyphs).size).toBe(deviceIconCatalog.length);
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
    const catalog = iconCatalogSchema.parse(['Future.Device']);
    expect(createIconSelectionSchema(catalog).parse('Future.Device')).toBe('Future.Device');
  });

  it.each([null, {}, 'home', [1], [''], [' '], ['home', 'home']])('rejects malformed catalog %j', (response) => {
    expect(iconCatalogSchema.safeParse(response).success).toBe(false);
  });

  it('accepts empty catalogs without substituting local options', () => {
    expect(iconCatalogSchema.parse([])).toEqual([]);
    expect(createIconSelectionSchema([]).safeParse('home').success).toBe(false);
  });

  it.each([
    [homeIconCatalog, 'home'],
    [homeIconCatalog, 'home-outline'],
    [deviceIconCatalog, 'bulb-outline'],
  ])('validates supported defaults against the loaded catalog', (catalog, key) => {
    expect(createIconSelectionSchema(catalog).parse(key)).toBe(key);
    expect(createIconSelectionSchema(undefined).safeParse(key).success).toBe(false);
    expect(createIconSelectionSchema(['different-key']).safeParse(key).success).toBe(false);
  });

  it('rejects wrong-resource, differently cased and padded keys', () => {
    expect(createIconSelectionSchema(homeIconCatalog).safeParse('bulb-outline').success).toBe(false);
    expect(createIconSelectionSchema(deviceIconCatalog).safeParse('home').success).toBe(false);
    expect(createIconSelectionSchema(homeIconCatalog).safeParse('HOME').success).toBe(false);
    expect(createIconSelectionSchema(homeIconCatalog).safeParse(' home ').success).toBe(false);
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
