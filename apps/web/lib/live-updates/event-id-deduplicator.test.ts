import { afterEach, describe, expect, it, vi } from 'vitest';
import { EventIdDeduplicator } from '@/lib/live-updates/event-id-deduplicator';

afterEach(() => {
  vi.useRealTimers();
});

describe('EventIdDeduplicator', () => {
  it('accepts an event once and ignores duplicate deliveries', () => {
    const deduplicator = new EventIdDeduplicator();

    expect(deduplicator.accept('event-1')).toBe(true);
    expect(deduplicator.accept('event-1')).toBe(false);
    expect(deduplicator.accept('event-2')).toBe(true);
  });

  it('evicts the oldest event ID when capacity is exceeded', () => {
    const deduplicator = new EventIdDeduplicator(2);

    expect(deduplicator.accept('event-1')).toBe(true);
    expect(deduplicator.accept('event-2')).toBe(true);
    expect(deduplicator.accept('event-3')).toBe(true);
    expect(deduplicator.accept('event-1')).toBe(true);
    expect(deduplicator.accept('event-3')).toBe(false);
  });

  it('can be reset when the authenticated session ends', () => {
    const deduplicator = new EventIdDeduplicator();
    expect(deduplicator.accept('event-1')).toBe(true);

    deduplicator.clear();

    expect(deduplicator.accept('event-1')).toBe(true);
  });

  it('accepts an event again after its deduplication TTL expires', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-08-26T10:00:00.000Z'));
    const deduplicator = new EventIdDeduplicator(1000, 1000);

    expect(deduplicator.accept('event-1')).toBe(true);
    expect(deduplicator.accept('event-1')).toBe(false);

    vi.advanceTimersByTime(1000);

    expect(deduplicator.accept('event-1')).toBe(true);
  });

  it('requires a positive integer capacity', () => {
    expect(() => new EventIdDeduplicator(0)).toThrow();
    expect(() => new EventIdDeduplicator(1.5)).toThrow();
    expect(() => new EventIdDeduplicator(1, 0)).toThrow();
    expect(() => new EventIdDeduplicator(1, 1.5)).toThrow();
  });
});
