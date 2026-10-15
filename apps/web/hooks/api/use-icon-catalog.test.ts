import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { refreshIconCatalogs, useIconCatalog } from '@/hooks/api/use-icon-catalog';
import type { IconResource } from '@/lib/icons';
import { deviceIconCatalog, deviceIconKeys, homeIconCatalog, homeIconKeys } from '@/lib/schemas/icon-catalogs.fixture';
import type { IconCatalogEntry } from '@/lib/schemas/icons';

type CatalogKey = [string, string, string];
type CatalogFetcher = (key: CatalogKey) => Promise<IconCatalogEntry[]>;

const mocks = vi.hoisted(() => ({
  backend: 'https://backend.example',
  auth: {
    isAuthenticated: true,
    user: { id: 'account-one', email: 'user@example.com', theme: '', language: '', hasActiveConsent: true },
    token: { access: 'test-access-token', refresh: '' },
  },
  useSWR:
    vi.fn<
      (
        key: CatalogKey | null,
        fetcher: CatalogFetcher,
        options: unknown,
      ) => {
        data?: IconCatalogEntry[];
        error?: Error;
        isValidating: boolean;
        mutate: () => Promise<IconCatalogEntry[] | undefined>;
      }
    >(),
  mutate: vi.fn<(filter: (key: unknown) => boolean) => Promise<unknown>>(),
}));

vi.mock('swr', () => ({ default: mocks.useSWR, mutate: mocks.mutate }));
vi.mock('@/lib/config', () => ({
  config: {
    get apiUrl() {
      return mocks.backend;
    },
  },
}));
vi.mock('@/stores/auth', () => ({
  useAuthStore: Object.assign((selector: (state: typeof mocks.auth) => unknown) => selector(mocks.auth), {
    getState: () => mocks.auth,
  }),
}));

function renderCatalog(resource: IconResource = 'homes', enabled = true) {
  let result: ReturnType<typeof useIconCatalog> | undefined;
  function Probe() {
    result = useIconCatalog(resource, enabled);
    return null;
  }
  renderToStaticMarkup(createElement(Probe));
  if (!result) throw new Error('Catalog hook did not render.');
  return result;
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.auth.isAuthenticated = true;
  mocks.auth.user.id = 'account-one';
  mocks.backend = 'https://backend.example';
  mocks.useSWR.mockReturnValue({ isValidating: false, mutate: async () => undefined });
  mocks.mutate.mockResolvedValue([]);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('resource icon catalogs', () => {
  it.each([
    ['homes', '/api/v1/homes/icons', homeIconCatalog, homeIconKeys],
    ['devices', '/api/v1/devices/icons', deviceIconCatalog, deviceIconKeys],
  ] as const)(
    'fetches and validates authenticated %s metadata while exposing exact keys',
    async (resource, path, entries, keys) => {
      const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify(entries)));
      vi.stubGlobal('fetch', fetch);
      mocks.useSWR.mockReturnValue({ data: entries, isValidating: false, mutate: async () => entries });
      const result = renderCatalog(resource);
      const call = mocks.useSWR.mock.calls[0];
      if (!call?.[0]) throw new Error('Catalog did not register a cache key.');
      expect(call[0]).toEqual([path, 'https://backend.example', 'account-one']);
      expect(await call[1](call[0])).toEqual(entries);
      expect(result).toMatchObject({ metadata: entries, icons: keys });
      expect(fetch.mock.calls[0]?.[0]).toBe(`https://backend.example${path}`);
      expect(fetch.mock.calls[0]?.[1].headers.get('Authorization')).toBe('Bearer test-access-token');
      expect(keys).toEqual(entries.map(({ key }) => key));
    },
  );

  it.each(
    [null, { icons: ['home'] }, ['home-outline'], ['home-outline', 1], [{ key: 'home-outline' }]].map((response) => ({
      response,
    })),
  )('rejects malformed or old API response %j', async ({ response }) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(response))));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    renderCatalog();
    const call = mocks.useSWR.mock.calls[0];
    if (!call?.[0]) throw new Error('Missing catalog request.');
    await expect(call[1](call[0])).rejects.toThrow();
  });

  it('scopes cache keys to both the backend and account', () => {
    renderCatalog();
    mocks.auth.user.id = 'account-two';
    renderCatalog();
    mocks.backend = 'https://other-backend.example';
    renderCatalog();
    expect(mocks.useSWR.mock.calls.map(([key]) => key)).toEqual([
      ['/api/v1/homes/icons', 'https://backend.example', 'account-one'],
      ['/api/v1/homes/icons', 'https://backend.example', 'account-two'],
      ['/api/v1/homes/icons', 'https://other-backend.example', 'account-two'],
    ]);
  });

  it('does not fetch until authentication, account and an enabled consumer are present', () => {
    mocks.auth.isAuthenticated = false;
    renderCatalog();
    mocks.auth.isAuthenticated = true;
    mocks.auth.user.id = '';
    renderCatalog();
    mocks.auth.user.id = 'account-one';
    renderCatalog('homes', false);
    expect(mocks.useSWR.mock.calls.map(([key]) => key)).toEqual([null, null, null]);
  });

  it('exposes loading without offering local fallback choices', () => {
    expect(renderCatalog()).toMatchObject({ icons: undefined, metadata: undefined, isLoading: true });
  });

  it('discards stale options after catalog failure while retaining a retry action', async () => {
    const refresh = vi.fn(async () => homeIconCatalog);
    const error = new Error('Catalog unavailable');
    mocks.useSWR.mockReturnValue({ data: homeIconCatalog, error, isValidating: false, mutate: refresh });
    const result = renderCatalog();
    expect(result).toMatchObject({ icons: undefined, metadata: undefined, error, isLoading: false });
    expect(await result.refresh()).toEqual(homeIconCatalog);
  });

  it('refreshes only both resource catalogs for the current backend and account', () => {
    void refreshIconCatalogs();
    const filter = mocks.mutate.mock.calls[0]?.[0];
    if (!filter) throw new Error('No catalog refresh filter.');
    expect(filter(['/api/v1/homes/icons', 'https://backend.example', 'account-one'])).toBe(true);
    expect(filter(['/api/v1/devices/icons', 'https://backend.example', 'account-one'])).toBe(true);
    expect(filter(['/api/v1/homes/icons', 'https://backend.example', 'account-two'])).toBe(false);
    expect(filter(['/api/v1/devices/icons', 'https://other-backend.example', 'account-one'])).toBe(false);
    expect(filter('/api/v1/homes/icons')).toBe(false);
    expect(filter(['/api/v1/widgets/icons', 'https://backend.example', 'account-one'])).toBe(false);
  });
});
