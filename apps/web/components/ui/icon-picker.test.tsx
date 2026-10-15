import { Children, createElement, isValidElement, type ReactElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { IconPicker } from '@/components/ui/icon-picker';
import type { useIconCatalog } from '@/hooks/api/use-icon-catalog';
import { deviceIconCatalog, homeIconCatalog } from '@/lib/schemas/icon-catalogs.fixture';

const captured = vi.hoisted(() => ({ content: null as ReactNode }));

function requiredEntry<T>(entry: T | undefined): T {
  if (entry === undefined) throw new Error('Expected an icon catalog fixture entry.');
  return entry;
}

// Server rendering cannot open portals; expose the real picker contents to the renderer.
vi.mock('@workspace/ui/popover', async () => {
  const { cloneElement } = await import('react');
  return {
    Popover: ({ children }: { children: ReactNode }) => children,
    PopoverContent: ({ children }: { children: ReactNode }) => {
      captured.content = children;
      return children;
    },
    PopoverTrigger: ({ render, children }: { render: ReactElement<{ children?: ReactNode }>; children: ReactNode }) =>
      cloneElement(render, {}, children),
  };
});

function clickChoice(node: ReactNode, label: string): boolean {
  for (const child of Children.toArray(node)) {
    if (!isValidElement<{ children?: ReactNode; 'aria-label'?: string; onClick?: () => void }>(child)) continue;
    if (child.type === 'button' && child.props['aria-label'] === label) {
      child.props.onClick?.();
      return true;
    }
    if (clickChoice(child.props.children, label)) return true;
  }
  return false;
}

function catalog(
  entries = [requiredEntry(homeIconCatalog[0])],
  overrides: Partial<ReturnType<typeof useIconCatalog>> = {},
): ReturnType<typeof useIconCatalog> {
  return {
    icons: entries.map(({ key }) => key),
    metadata: entries,
    isLoading: false,
    isRefreshing: false,
    error: undefined,
    refresh: vi.fn(),
    ...overrides,
  };
}

beforeEach(() => {
  captured.content = null;
});

describe('catalog-driven icon picker', () => {
  it('offers only fetched Home keys rather than the local presentation registry', () => {
    const html = renderToStaticMarkup(
      createElement(IconPicker, {
        resource: 'homes',
        catalog: catalog([requiredEntry(homeIconCatalog[0])]),
        value: 'home-outline',
        onChange: vi.fn(),
      }),
    );
    expect(html).toContain('aria-label="Home (home-outline)"');
    expect(html).toContain('aria-pressed="true"');
    expect(html).not.toContain('warehouse');
    expect(html).not.toContain('bulb-outline');
  });

  it('offers Device keys and emits their exact case-sensitive backend value', () => {
    const onChange = vi.fn();
    const entries = [
      requiredEntry(deviceIconCatalog.find(({ key }) => key === 'lock-closed-outline')),
      { key: 'Future.Device', labelKey: 'icons.devices.future-device' },
    ];
    const html = renderToStaticMarkup(
      createElement(IconPicker, {
        resource: 'devices',
        catalog: catalog(entries),
        value: 'Future.Device',
        onChange,
      }),
    );
    expect(html).toContain('Closed lock (lock-closed-outline)');
    expect(html).not.toContain('home-outline');
    expect(clickChoice(captured.content, 'Future.Device (Future.Device)')).toBe(true);
    expect(onChange.mock.calls).toEqual([['Future.Device']]);
    expect(clickChoice(captured.content, 'Closed lock (lock-closed-outline)')).toBe(true);
    expect(onChange.mock.calls[1]).toEqual(['lock-closed-outline']);
  });

  it('does not mark a differently cased stored key as selected', () => {
    const html = renderToStaticMarkup(
      createElement(IconPicker, {
        resource: 'homes',
        catalog: catalog([requiredEntry(homeIconCatalog[0])]),
        value: 'HOME-OUTLINE',
        onChange: vi.fn(),
      }),
    );
    expect(html).not.toContain('aria-pressed="true"');
  });

  it('previews unknown Device values with the Device fallback and preserves the selection', () => {
    const onChange = vi.fn();
    const entry = requiredEntry(deviceIconCatalog.find(({ key }) => key === 'bulb-outline'));
    const html = renderToStaticMarkup(
      createElement(IconPicker, {
        resource: 'devices',
        catalog: catalog([entry]),
        value: 'historical-device',
        onChange,
      }),
    );
    expect(html).toContain('historical-device');
    expect(html).toContain('lucide-cpu');
    expect(html).not.toContain('lucide-house');
    expect(onChange.mock.calls).toEqual([]);
  });

  it('uses the server-selected label for the visible and accessible picker labels', () => {
    const onChange = vi.fn();
    const html = renderToStaticMarkup(
      createElement(IconPicker, {
        resource: 'homes',
        catalog: catalog([{ key: 'home-outline', labelKey: 'icons.homes.business-outline' }]),
        value: 'home-outline',
        onChange,
      }),
    );
    expect(html).toContain('Business</span>');
    expect(html).toContain('aria-label="Business (home-outline)"');
    expect(html).toContain('title="Business (home-outline)"');
    expect(clickChoice(captured.content, 'Business (home-outline)')).toBe(true);
    expect(onChange.mock.calls).toEqual([['home-outline']]);
  });

  it.each([
    [{ icons: undefined, isLoading: true }, 'Loading icons…'],
    [{ icons: undefined, metadata: undefined, error: new Error('Invalid catalog') }, 'Unable to load icons'],
    [{ icons: [], metadata: [] }, 'No icons available'],
  ])('handles unavailable catalogs without replacing an existing icon', (state, message) => {
    const onChange = vi.fn();
    const html = renderToStaticMarkup(
      createElement(IconPicker, {
        resource: 'homes',
        catalog: catalog([], state),
        value: 'historical-home',
        onChange,
      }),
    );
    expect(html).toContain(message);
    expect(html).toContain('historical-home');
    expect(html).not.toContain('aria-label="Home (home-outline)"');
    expect(onChange.mock.calls).toEqual([]);
  });
});
