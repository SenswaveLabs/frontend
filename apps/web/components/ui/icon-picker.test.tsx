import { Children, createElement, isValidElement, type ReactElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { IconPicker } from '@/components/ui/icon-picker';
import type { useIconCatalog } from '@/hooks/api/use-icon-catalog';

const captured = vi.hoisted(() => ({ content: null as ReactNode }));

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

function catalog(overrides: Partial<ReturnType<typeof useIconCatalog>> = {}): ReturnType<typeof useIconCatalog> {
  return {
    icons: ['home-outline'],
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
      createElement(IconPicker, { resource: 'homes', catalog: catalog(), value: 'home-outline', onChange: vi.fn() }),
    );
    expect(html).toContain('aria-label="Home (home-outline)"');
    expect(html).toContain('aria-pressed="true"');
    expect(html).not.toContain('warehouse');
    expect(html).not.toContain('bulb-outline');
  });

  it('offers Device keys and emits their exact case-sensitive backend value', () => {
    const onChange = vi.fn();
    const html = renderToStaticMarkup(
      createElement(IconPicker, {
        resource: 'devices',
        catalog: catalog({ icons: ['lock-closed-outline', 'Future.Device'] }),
        value: 'Future.Device',
        onChange,
      }),
    );
    expect(html).toContain('Lock (lock-closed-outline)');
    expect(html).not.toContain('home-outline');
    expect(clickChoice(captured.content, 'Future.Device (Future.Device)')).toBe(true);
    expect(onChange.mock.calls).toEqual([['Future.Device']]);
    expect(clickChoice(captured.content, 'Lock (lock-closed-outline)')).toBe(true);
    expect(onChange.mock.calls[1]).toEqual(['lock-closed-outline']);
  });

  it('does not mark a differently cased stored key as selected', () => {
    const html = renderToStaticMarkup(
      createElement(IconPicker, { resource: 'homes', catalog: catalog(), value: 'HOME-OUTLINE', onChange: vi.fn() }),
    );
    expect(html).not.toContain('aria-pressed="true"');
  });

  it('previews unknown Device values with the Device fallback and preserves the selection', () => {
    const onChange = vi.fn();
    const html = renderToStaticMarkup(
      createElement(IconPicker, {
        resource: 'devices',
        catalog: catalog({ icons: ['bulb-outline'] }),
        value: 'historical-device',
        onChange,
      }),
    );
    expect(html).toContain('historical-device');
    expect(html).toContain('lucide-cpu');
    expect(html).not.toContain('lucide-house');
    expect(onChange.mock.calls).toEqual([]);
  });

  it.each([
    [{ icons: undefined, isLoading: true }, 'Loading icons…'],
    [{ icons: undefined, error: new Error('Invalid catalog') }, 'Unable to load icons'],
    [{ icons: [] }, 'No icons available'],
  ])('handles unavailable catalogs without replacing an existing icon', (state, message) => {
    const onChange = vi.fn();
    const html = renderToStaticMarkup(
      createElement(IconPicker, {
        resource: 'homes',
        catalog: catalog(state),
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
