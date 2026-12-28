import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { useConsentStore } from '@/stores/consent';
import { apiClient } from './api-client';

vi.mock('@/lib/config', () => ({ config: { apiUrl: 'https://api.senswave.test' } }));

const respond = (status: number, body?: unknown) =>
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(body === undefined ? null : JSON.stringify(body), { status })),
  );

const problem = (code: string) => ({ title: 'Error', errors: [{ code, description: code }] });

describe('apiClient consents', () => {
  beforeEach(() => useConsentStore.setState({ isConsentRequired: false }));
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    ['451 with a body', 451, problem('NoConsents')],
    ['451 without a body', 451, undefined],
    ['403 of an older backend', 403, problem('NoConsents')],
  ])('asks for consents on %s', async (_, status, body) => {
    respond(status, body);

    await expect(apiClient.get('/api/v1/homes', z.unknown())).rejects.toMatchObject({ status });

    expect(useConsentStore.getState().isConsentRequired).toBe(true);
  });

  it.each([
    ['403 for a missing right', 403, problem('AccessDenied')],
    ['403 without a body', 403, undefined],
    ['404', 404, problem('HomeNotFound')],
  ])('does not ask for consents on %s', async (_, status, body) => {
    respond(status, body);

    await expect(apiClient.get('/api/v1/homes', z.unknown())).rejects.toMatchObject({ status });

    expect(useConsentStore.getState().isConsentRequired).toBe(false);
  });
});
