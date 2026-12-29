import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { refreshHomeDataSourceStates, resetHomeDataSourceState, useHomeDataSourceState } from '@/hooks/api/use-homes';
import { homeDataSourceStateKey, homeDetailsKey } from '@/lib/api/home-keys';
import type { HomeDataSourceState } from '@/lib/schemas/homes';

interface SwrResult {
  data?: HomeDataSourceState;
  error?: Error;
  isValidating: boolean;
  mutate: () => Promise<undefined>;
}

const mocks = vi.hoisted(() => ({
  auth: { isAuthenticated: true },
  useSWR: vi.fn<(key: unknown) => SwrResult>(),
  mutate: vi.fn<(filter: (key: unknown) => boolean, ...rest: unknown[]) => Promise<unknown>>(),
}));

vi.mock('swr', () => ({ default: mocks.useSWR, mutate: mocks.mutate }));
vi.mock('@/lib/config', () => ({ config: { apiUrl: 'https://backend.example' } }));
vi.mock('@/stores/auth', () => ({
  useAuthStore: (selector: (state: typeof mocks.auth) => unknown) => selector(mocks.auth),
}));

const ids = {
  home: '11111111-1111-4111-8111-111111111111',
  dataSource: '66666666-6666-4666-8666-666666666666',
  otherDataSource: '77777777-7777-4777-8777-777777777777',
};

function renderState(homeId?: string, dataSourceId?: string) {
  let result: ReturnType<typeof useHomeDataSourceState> | undefined;
  function Probe() {
    result = useHomeDataSourceState(homeId, dataSourceId);
    return null;
  }
  renderToStaticMarkup(createElement(Probe));
  if (!result) throw new Error('State hook did not render.');
  return result;
}

function mockAnswer(answer: Partial<SwrResult>) {
  mocks.useSWR.mockReturnValue({ isValidating: false, mutate: async () => undefined, ...answer });
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.auth.isAuthenticated = true;
  mocks.mutate.mockResolvedValue([]);
  mockAnswer({});
});

describe('home data source state', () => {
  it('is requested only for a signed-in user and a home with a data source', () => {
    expect(renderState(ids.home, undefined)).toMatchObject({ status: null, isLoading: false });
    expect(renderState(undefined, ids.dataSource)).toMatchObject({ status: null, isLoading: false });
    mocks.auth.isAuthenticated = false;
    expect(renderState(ids.home, ids.dataSource)).toMatchObject({ status: null, isLoading: false });
    expect(mocks.useSWR.mock.calls.map(([key]) => key)).toEqual([null, null, null]);
  });

  it('separates loading, a known status and an unknown status', () => {
    expect(renderState(ids.home, ids.dataSource)).toMatchObject({ status: null, isLoading: true });
    expect(mocks.useSWR.mock.calls[0]?.[0]).toEqual(homeDataSourceStateKey(ids.home, ids.dataSource));

    mockAnswer({ data: { id: ids.dataSource, status: 'Connected' } });
    expect(renderState(ids.home, ids.dataSource)).toMatchObject({ status: 'Connected', isLoading: false });

    mockAnswer({ data: { id: ids.dataSource, status: null } });
    expect(renderState(ids.home, ids.dataSource)).toMatchObject({ status: null, isLoading: false });
  });

  it('does not keep the last known status after a failed request', () => {
    mockAnswer({ data: { id: ids.dataSource, status: 'Disconnected' }, error: new Error('Gateway timeout') });
    expect(renderState(ids.home, ids.dataSource)).toMatchObject({ status: null, isLoading: false });
  });

  it('drops only the state of the changed data source and leaves the home alone', () => {
    resetHomeDataSourceState(ids.dataSource);
    const [filter, ...rest] = mocks.mutate.mock.calls[0] ?? [];
    if (!filter) throw new Error('No state filter.');
    expect(rest).toEqual([undefined]);
    expect(filter(homeDataSourceStateKey(ids.home, ids.dataSource))).toBe(true);
    expect(filter(homeDataSourceStateKey(ids.home, ids.otherDataSource))).toBe(false);
    expect(filter(homeDetailsKey(ids.home))).toBe(false);
  });

  it('refreshes every state without dropping the last known one', () => {
    refreshHomeDataSourceStates();
    const [filter, ...rest] = mocks.mutate.mock.calls[0] ?? [];
    if (!filter) throw new Error('No state filter.');
    expect(rest).toEqual([]);
    expect(filter(homeDataSourceStateKey(ids.home, ids.dataSource))).toBe(true);
    expect(filter(homeDetailsKey(ids.home))).toBe(false);
  });
});
