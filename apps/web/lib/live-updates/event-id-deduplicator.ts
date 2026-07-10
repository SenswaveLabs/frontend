export class EventIdDeduplicator {
  private readonly eventIds = new Map<string, number>();

  constructor(
    private readonly capacity = 1000,
    private readonly ttlMs = 5 * 60 * 1000,
  ) {
    if (!Number.isInteger(capacity) || capacity < 1) {
      throw new Error('Event ID deduplicator capacity must be a positive integer.');
    }
    if (!Number.isInteger(ttlMs) || ttlMs < 1) {
      throw new Error('Event ID deduplicator TTL must be a positive integer.');
    }
  }

  accept(eventId: string): boolean {
    const now = Date.now();
    this.removeExpiredEventIds(now);
    if (this.eventIds.has(eventId)) return false;

    this.eventIds.set(eventId, now + this.ttlMs);
    while (this.eventIds.size > this.capacity) {
      const oldestEventId = this.eventIds.keys().next().value;
      if (!oldestEventId) break;
      this.eventIds.delete(oldestEventId);
    }

    return true;
  }

  clear(): void {
    this.eventIds.clear();
  }

  private removeExpiredEventIds(now: number): void {
    for (const [eventId, expiresAt] of this.eventIds) {
      if (expiresAt > now) return;
      this.eventIds.delete(eventId);
    }
  }
}
