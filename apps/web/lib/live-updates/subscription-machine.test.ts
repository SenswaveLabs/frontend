import { describe, expect, it } from 'vitest';
import {
  type InitializeRequest,
  resolveInitializeResult,
  shouldStartInitialize,
} from '@/lib/live-updates/subscription-machine';

const requestA: InitializeRequest = { requestId: 1, homeId: 'A', connectionGeneration: 1 };
const requestB: InitializeRequest = { requestId: 2, homeId: 'B', connectionGeneration: 1 };

describe('live subscription state machine', () => {
  it('serializes Initialize(A) → select B → Initialized(A) → Initialize(B)', () => {
    expect(
      shouldStartInitialize({
        desiredHomeId: 'A',
        initializedHomeId: null,
        failedHomeId: null,
        activeRequest: null,
        isConnected: true,
      }),
    ).toBe(true);
    expect(
      resolveInitializeResult({
        activeRequest: requestA,
        desiredHomeId: 'B',
        connectionGeneration: 1,
        result: 'initialized',
      }),
    ).toEqual({ type: 'initialize-next' });
    expect(
      shouldStartInitialize({
        desiredHomeId: 'B',
        initializedHomeId: null,
        failedHomeId: null,
        activeRequest: null,
        isConnected: true,
      }),
    ).toBe(true);
    expect(
      resolveInitializeResult({
        activeRequest: requestB,
        desiredHomeId: 'B',
        connectionGeneration: 1,
        result: 'initialized',
      }),
    ).toEqual({ type: 'initialized', homeId: 'B' });
  });

  it('ignores a completion from a previous connection generation', () => {
    expect(
      resolveInitializeResult({
        activeRequest: requestA,
        desiredHomeId: 'A',
        connectionGeneration: 2,
        result: 'initialized',
      }),
    ).toEqual({ type: 'ignore' });
  });

  it('waits for an active request before initializing a newly selected home', () => {
    expect(
      shouldStartInitialize({
        desiredHomeId: 'B',
        initializedHomeId: null,
        failedHomeId: null,
        activeRequest: requestA,
        isConnected: true,
      }),
    ).toBe(false);
  });

  it('keeps a failed target unavailable until manual retry', () => {
    expect(
      resolveInitializeResult({
        activeRequest: requestB,
        desiredHomeId: 'B',
        connectionGeneration: 1,
        result: 'failed',
        reason: 'No access',
      }),
    ).toEqual({ type: 'failed', homeId: 'B', reason: 'No access' });
    expect(
      shouldStartInitialize({
        desiredHomeId: 'B',
        initializedHomeId: null,
        failedHomeId: 'B',
        activeRequest: null,
        isConnected: true,
      }),
    ).toBe(false);
  });

  it('requires Initialize again after reconnect and permits the post-reconnect refresh only after it succeeds', () => {
    expect(
      shouldStartInitialize({
        desiredHomeId: 'A',
        initializedHomeId: null,
        failedHomeId: null,
        activeRequest: null,
        isConnected: true,
      }),
    ).toBe(true);

    expect(
      resolveInitializeResult({
        activeRequest: requestA,
        desiredHomeId: 'A',
        connectionGeneration: 2,
        result: 'initialized',
      }),
    ).toEqual({ type: 'ignore' });
  });
});
