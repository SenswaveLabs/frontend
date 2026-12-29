import { describe, expect, it } from 'vitest';
import { getLiveUpdateEffects } from '@/lib/live-updates/event-effects';
import {
  isDeletedDataSourceEventFor,
  isVersionedLiveUpdateEvent,
  liveUpdateTypes,
  parseLiveUpdateEvent,
} from '@/lib/live-updates/events';

const ids = {
  home: '11111111-1111-4111-8111-111111111111',
  device: '22222222-2222-4222-8222-222222222222',
  operation: '33333333-3333-4333-8333-333333333333',
  widget: '44444444-4444-4444-8444-444444444444',
  dashboard: '55555555-5555-4555-8555-555555555555',
  dataSource: '66666666-6666-4666-8666-666666666666',
  event: '77777777-7777-4777-8777-777777777777',
  subscription: '88888888-8888-4888-8888-888888888888',
  session: '99999999-9999-4999-8999-999999999999',
  room: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  sharing: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
  invitation: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
};

const occurredAtUtc = '2026-08-26T10:15:30.1234567Z';

const payloads = {
  devicesTopologyUpdate: {
    eventId: ids.event,
    homeId: ids.home,
    deviceId: ids.device,
    change: 'Created',
    occurredAtUtc,
  },
  homeAccessRevoked: { homeId: ids.home },
  deviceMetadataUpdate: { eventId: ids.event, deviceId: ids.device, occurredAtUtc },
  deviceOperationsConfigurationUpdate: {
    eventId: ids.event,
    deviceId: ids.device,
    operationId: ids.operation,
    change: 'Updated',
    occurredAtUtc,
  },
  deviceWidgetsConfigurationUpdate: {
    eventId: ids.event,
    deviceId: ids.device,
    widgetId: ids.widget,
    change: 'Updated',
    occurredAtUtc,
  },
  deviceDashboardsConfigurationUpdate: {
    eventId: ids.event,
    deviceId: ids.device,
    dashboardId: ids.dashboard,
    change: 'Updated',
    occurredAtUtc,
  },
  devicePermissionsUpdate: { eventId: ids.event, deviceId: ids.device, occurredAtUtc },
  widgetsActionUpdate: { deviceId: ids.device, items: [ids.widget] },
  deviceTileActionUpdate: { deviceId: ids.device },
  devicePresenceUpdate: { deviceId: ids.device },
  dataSourcesTopologyUpdate: {
    eventId: ids.event,
    dataSourceId: ids.dataSource,
    change: 'Created',
    occurredAtUtc,
  },
  dataSourceMetadataUpdate: { eventId: ids.event, dataSourceId: ids.dataSource, occurredAtUtc },
  dataSourceSubscriptionsUpdate: {
    eventId: ids.event,
    dataSourceId: ids.dataSource,
    subscriptionId: ids.subscription,
    change: 'Created',
    occurredAtUtc,
  },
  dataSourceSessionsUpdate: {
    eventId: ids.event,
    dataSourceId: ids.dataSource,
    sessionId: ids.session,
    change: 'Created',
    occurredAtUtc,
  },
  dataSourceStateUpdate: {
    eventId: ids.event,
    dataSourceId: ids.dataSource,
    state: 'Working',
    occurredAtUtc,
  },
  homesTopologyUpdate: { eventId: ids.event, homeId: ids.home, change: 'Created', occurredAtUtc },
  homeMetadataUpdate: { eventId: ids.event, homeId: ids.home, occurredAtUtc },
  homeRoomsUpdate: {
    eventId: ids.event,
    homeId: ids.home,
    roomId: ids.room,
    change: 'Updated',
    occurredAtUtc,
  },
  homeSharingsUpdate: {
    eventId: ids.event,
    homeId: ids.home,
    sharingId: ids.sharing,
    change: 'Deleted',
    occurredAtUtc,
  },
  homeSharingInvitationsUpdate: {
    eventId: ids.event,
    homeId: ids.home,
    invitationId: ids.invitation,
    change: 'Created',
    occurredAtUtc,
  },
  homeDataSourceUpdate: {
    eventId: ids.event,
    homeId: ids.home,
    dataSourceId: null,
    change: 'Deleted',
    occurredAtUtc,
  },
} as const;

describe('live update event contract', () => {
  it('accepts every exact backend event name and its minimum payload', () => {
    expect(liveUpdateTypes).toEqual(Object.keys(payloads));
    for (const updateType of liveUpdateTypes) {
      expect(parseLiveUpdateEvent(updateType, payloads[updateType])).toMatchObject({ updateType });
    }
  });

  it.each(['deviceTileActionUpdate', 'devicePresenceUpdate'] as const)(
    'refreshes the active home and device details after %s without event metadata',
    (updateType) => {
      const event = parseLiveUpdateEvent(updateType, payloads[updateType]);
      expect(event).toEqual({ updateType, deviceId: ids.device });
      if (!event) throw new Error('Runtime payload must parse successfully.');

      expect(isVersionedLiveUpdateEvent(event)).toBe(false);
      expect(getLiveUpdateEffects(event, ids.home)).toEqual([
        { type: 'refresh-devices', homeId: ids.home },
        { type: 'refresh-device-details', deviceId: ids.device },
      ]);
      expect(getLiveUpdateEffects(event, null)).toEqual([{ type: 'refresh-device-details', deviceId: ids.device }]);

      for (const payload of [null, {}, { deviceId: null }, { deviceId: 42 }, { deviceId: 'not-a-guid' }]) {
        expect(parseLiveUpdateEvent(updateType, payload)).toBeNull();
      }
    },
  );

  it('rejects misspelled event names and malformed payloads', () => {
    expect(parseLiveUpdateEvent('deviceTopologyUpdate', payloads.devicesTopologyUpdate)).toBeNull();
    expect(parseLiveUpdateEvent('homeDataSourceTopologyUpdate', payloads.devicesTopologyUpdate)).toBeNull();
    expect(parseLiveUpdateEvent('devicesTopologyUpdate', { homeId: 'not-a-guid' })).toBeNull();
    expect(parseLiveUpdateEvent('widgetsActionUpdate', { deviceId: ids.device, items: ['not-a-guid'] })).toBeNull();
    expect(
      parseLiveUpdateEvent('dataSourceStateUpdate', {
        ...payloads.dataSourceStateUpdate,
        eventId: 'not-a-guid',
      }),
    ).toBeNull();
    expect(
      parseLiveUpdateEvent('dataSourceStateUpdate', {
        ...payloads.dataSourceStateUpdate,
        occurredAtUtc: 'not-a-date',
      }),
    ).toBeNull();
    expect(
      parseLiveUpdateEvent('dataSourceStateUpdate', { ...payloads.dataSourceStateUpdate, state: 'Connected' }),
    ).toBeNull();
    expect(
      parseLiveUpdateEvent('dataSourcesTopologyUpdate', {
        ...payloads.dataSourcesTopologyUpdate,
        change: 'Updated',
      }),
    ).toBeNull();
    expect(
      parseLiveUpdateEvent('dataSourceSubscriptionsUpdate', {
        ...payloads.dataSourceSubscriptionsUpdate,
        change: 'Updated',
      }),
    ).toBeNull();
    expect(
      parseLiveUpdateEvent('dataSourceSessionsUpdate', {
        ...payloads.dataSourceSessionsUpdate,
        sessionId: 'not-a-guid',
      }),
    ).toBeNull();
    expect(
      parseLiveUpdateEvent('homeRoomsUpdate', {
        ...payloads.homeRoomsUpdate,
        change: 'Reset',
      }),
    ).toBeNull();
    expect(
      parseLiveUpdateEvent('homeDataSourceUpdate', {
        ...payloads.homeDataSourceUpdate,
        dataSourceId: 'not-a-guid',
      }),
    ).toBeNull();
    expect(
      parseLiveUpdateEvent('dataSourceSessionsUpdate', {
        ...payloads.dataSourceSessionsUpdate,
        change: 'Reset',
      }),
    ).toBeNull();
  });

  it('accepts nullable subscription IDs and every backend Data Source state', () => {
    expect(
      parseLiveUpdateEvent('dataSourceSubscriptionsUpdate', {
        ...payloads.dataSourceSubscriptionsUpdate,
        subscriptionId: null,
        change: 'Reset',
      }),
    ).toMatchObject({ subscriptionId: null, change: 'Reset' });

    for (const state of ['NotStarted', 'Working', 'Restarting', 'Stopped']) {
      expect(parseLiveUpdateEvent('dataSourceStateUpdate', { ...payloads.dataSourceStateUpdate, state })).toMatchObject(
        { state },
      );
    }
  });

  it('refreshes only the active home after a topology update and ignores late events from another home', () => {
    const event = parseLiveUpdateEvent('devicesTopologyUpdate', payloads.devicesTopologyUpdate);
    if (!event) throw new Error('Test payload must be valid.');

    expect(getLiveUpdateEffects(event, ids.home).map((effect) => effect.type)).toEqual([
      'refresh-devices',
      'refresh-home-details',
      'refresh-current-home',
      'refresh-subscription',
    ]);
    expect(getLiveUpdateEffects(event, '77777777-7777-4777-8777-777777777777')).toEqual([
      { type: 'refresh-devices', homeId: ids.home },
      { type: 'refresh-home-details', homeId: ids.home },
    ]);
    expect(getLiveUpdateEffects(event, null)).toEqual([
      { type: 'refresh-devices', homeId: ids.home },
      { type: 'refresh-home-details', homeId: ids.home },
    ]);
  });

  it('routes all configuration and runtime events to their corresponding selective effects', () => {
    const revoked = parseLiveUpdateEvent('homeAccessRevoked', payloads.homeAccessRevoked);
    const metadata = parseLiveUpdateEvent('deviceMetadataUpdate', payloads.deviceMetadataUpdate);
    const operation = parseLiveUpdateEvent(
      'deviceOperationsConfigurationUpdate',
      payloads.deviceOperationsConfigurationUpdate,
    );
    const widgets = parseLiveUpdateEvent('deviceWidgetsConfigurationUpdate', payloads.deviceWidgetsConfigurationUpdate);
    const dashboards = parseLiveUpdateEvent(
      'deviceDashboardsConfigurationUpdate',
      payloads.deviceDashboardsConfigurationUpdate,
    );
    const permissions = parseLiveUpdateEvent('devicePermissionsUpdate', payloads.devicePermissionsUpdate);
    const action = parseLiveUpdateEvent('widgetsActionUpdate', payloads.widgetsActionUpdate);
    const dataSource = parseLiveUpdateEvent('dataSourceStateUpdate', payloads.dataSourceStateUpdate);

    if (!revoked || !metadata || !operation || !widgets || !dashboards || !permissions || !action || !dataSource) {
      throw new Error('All test payloads must parse successfully.');
    }

    expect(getLiveUpdateEffects(revoked, ids.home)).toEqual([{ type: 'revoke-home-access', homeId: ids.home }]);
    expect(getLiveUpdateEffects(metadata, ids.home)).toEqual([
      { type: 'refresh-device-metadata', deviceId: ids.device },
    ]);
    expect(getLiveUpdateEffects(operation, ids.home)).toEqual([
      { type: 'refresh-operations', deviceId: ids.device },
      { type: 'refresh-operation-details', operationId: ids.operation, discard: false },
      { type: 'refresh-device-metadata', deviceId: ids.device },
      { type: 'refresh-widgets', deviceId: ids.device },
    ]);
    expect(getLiveUpdateEffects(widgets, ids.home)).toEqual([
      { type: 'refresh-widgets', deviceId: ids.device },
      { type: 'refresh-widget-details', widgetId: ids.widget, discard: false },
    ]);
    expect(getLiveUpdateEffects(dashboards, ids.home)).toEqual([{ type: 'refresh-widgets', deviceId: ids.device }]);
    expect(getLiveUpdateEffects(permissions, ids.home)).toEqual([
      { type: 'refresh-device-metadata', deviceId: ids.device },
      { type: 'refresh-device-sharings', deviceId: ids.device },
      { type: 'refresh-operations', deviceId: ids.device },
      { type: 'refresh-widgets', deviceId: ids.device },
    ]);
    expect(getLiveUpdateEffects(action, ids.home)).toEqual([]);
    expect(getLiveUpdateEffects(dataSource, ids.home)).toEqual([
      { type: 'refresh-data-source-client', dataSourceId: ids.dataSource },
      { type: 'refresh-home-data-source-state', dataSourceId: ids.dataSource },
    ]);
  });

  it('discards deleted resource details while always revalidating their lists', () => {
    const device = parseLiveUpdateEvent('devicesTopologyUpdate', {
      ...payloads.devicesTopologyUpdate,
      change: 'Deleted',
    });
    const operation = parseLiveUpdateEvent('deviceOperationsConfigurationUpdate', {
      ...payloads.deviceOperationsConfigurationUpdate,
      change: 'Deleted',
    });
    const widget = parseLiveUpdateEvent('deviceWidgetsConfigurationUpdate', {
      ...payloads.deviceWidgetsConfigurationUpdate,
      change: 'Deleted',
    });
    const dashboard = parseLiveUpdateEvent('deviceDashboardsConfigurationUpdate', {
      ...payloads.deviceDashboardsConfigurationUpdate,
      change: 'Deleted',
    });

    if (!device || !operation || !widget || !dashboard)
      throw new Error('All deleted payloads must parse successfully.');

    expect(getLiveUpdateEffects(device, ids.home)).toContainEqual({ type: 'refresh-devices', homeId: ids.home });
    expect(getLiveUpdateEffects(device, ids.home)).toContainEqual({
      type: 'discard-device-cache',
      deviceId: ids.device,
    });
    expect(getLiveUpdateEffects(operation, ids.home)).toContainEqual({
      type: 'refresh-operation-details',
      operationId: ids.operation,
      discard: true,
    });
    expect(getLiveUpdateEffects(widget, ids.home)).toContainEqual({
      type: 'refresh-widget-details',
      widgetId: ids.widget,
      discard: true,
    });
    expect(getLiveUpdateEffects(dashboard, ids.home)).toEqual([{ type: 'refresh-widgets', deviceId: ids.device }]);
  });

  it('routes Data Source invalidations to their corresponding REST resources', () => {
    const created = parseLiveUpdateEvent('dataSourcesTopologyUpdate', payloads.dataSourcesTopologyUpdate);
    const deleted = parseLiveUpdateEvent('dataSourcesTopologyUpdate', {
      ...payloads.dataSourcesTopologyUpdate,
      change: 'Deleted',
    });
    const metadata = parseLiveUpdateEvent('dataSourceMetadataUpdate', payloads.dataSourceMetadataUpdate);
    const subscriptions = parseLiveUpdateEvent('dataSourceSubscriptionsUpdate', payloads.dataSourceSubscriptionsUpdate);
    const sessions = parseLiveUpdateEvent('dataSourceSessionsUpdate', payloads.dataSourceSessionsUpdate);

    if (!created || !deleted || !metadata || !subscriptions || !sessions) {
      throw new Error('All Data Source invalidation payloads must parse successfully.');
    }

    expect(getLiveUpdateEffects(created, ids.home)).toEqual([{ type: 'refresh-data-source-list' }]);
    expect(getLiveUpdateEffects(deleted, ids.home)).toEqual([
      { type: 'refresh-data-source-list' },
      { type: 'discard-data-source-cache', dataSourceId: ids.dataSource },
    ]);
    expect(getLiveUpdateEffects(metadata, ids.home)).toEqual([
      { type: 'refresh-data-source-list' },
      { type: 'refresh-data-source-details', dataSourceId: ids.dataSource },
    ]);
    expect(getLiveUpdateEffects(subscriptions, ids.home)).toEqual([
      { type: 'refresh-data-source-subscriptions', dataSourceId: ids.dataSource },
    ]);
    expect(getLiveUpdateEffects(sessions, ids.home)).toEqual([
      { type: 'refresh-data-source-sessions', dataSourceId: ids.dataSource },
    ]);

    expect(isDeletedDataSourceEventFor(deleted, ids.dataSource)).toBe(true);
    expect(isDeletedDataSourceEventFor(deleted, ids.device)).toBe(false);
    expect(isDeletedDataSourceEventFor(created, ids.dataSource)).toBe(false);
  });

  it('reads the Data Source state again after the Home gets another Data Source, but not after a removal', () => {
    const parse = (change: string) => {
      const event = parseLiveUpdateEvent('homeDataSourceUpdate', {
        ...payloads.homeDataSourceUpdate,
        dataSourceId: ids.dataSource,
        change,
      });
      if (!event) throw new Error('Test payload must be valid.');
      return event;
    };
    const refreshHome = { type: 'refresh-home-data-source', homeId: ids.home, dataSourceId: ids.dataSource };
    const refreshState = { type: 'refresh-home-data-source-state', dataSourceId: ids.dataSource };

    expect(getLiveUpdateEffects(parse('Created'), ids.home)).toEqual([refreshHome, refreshState]);
    expect(getLiveUpdateEffects(parse('Updated'), ids.home)).toEqual([refreshHome, refreshState]);
    expect(getLiveUpdateEffects(parse('Deleted'), ids.home)).toEqual([refreshHome]);
    expect(getLiveUpdateEffects(parse('Updated'), ids.device)).toEqual([]);
  });

  it('routes Homes invalidations to REST cache refreshes without using event payload as state', () => {
    const topology = parseLiveUpdateEvent('homesTopologyUpdate', payloads.homesTopologyUpdate);
    const deletedTopology = parseLiveUpdateEvent('homesTopologyUpdate', {
      ...payloads.homesTopologyUpdate,
      change: 'Deleted',
    });
    const metadata = parseLiveUpdateEvent('homeMetadataUpdate', payloads.homeMetadataUpdate);
    const rooms = parseLiveUpdateEvent('homeRoomsUpdate', payloads.homeRoomsUpdate);
    const sharings = parseLiveUpdateEvent('homeSharingsUpdate', payloads.homeSharingsUpdate);
    const invitations = parseLiveUpdateEvent('homeSharingInvitationsUpdate', payloads.homeSharingInvitationsUpdate);
    const dataSource = parseLiveUpdateEvent('homeDataSourceUpdate', payloads.homeDataSourceUpdate);

    if (!topology || !deletedTopology || !metadata || !rooms || !sharings || !invitations || !dataSource) {
      throw new Error('All Homes invalidation payloads must parse successfully.');
    }

    expect(getLiveUpdateEffects(topology, ids.home)).toEqual([{ type: 'refresh-homes-list' }]);
    expect(getLiveUpdateEffects(deletedTopology, ids.home)).toEqual([
      { type: 'refresh-homes-list' },
      { type: 'revoke-home-access', homeId: ids.home },
    ]);
    expect(getLiveUpdateEffects(metadata, ids.home)).toEqual([{ type: 'refresh-home-details', homeId: ids.home }]);
    expect(getLiveUpdateEffects(rooms, ids.home)).toEqual([{ type: 'refresh-home-details', homeId: ids.home }]);
    expect(getLiveUpdateEffects(rooms, ids.device)).toEqual([]);
    expect(getLiveUpdateEffects(sharings, ids.home)).toEqual([
      { type: 'refresh-home-sharings', homeId: ids.home },
      { type: 'refresh-homes-list' },
    ]);
    expect(getLiveUpdateEffects(invitations, ids.home)).toEqual([
      { type: 'refresh-home-invitations', homeId: ids.home },
    ]);
    expect(getLiveUpdateEffects(dataSource, ids.home)).toEqual([
      { type: 'refresh-home-data-source', homeId: ids.home, dataSourceId: null },
    ]);
  });
});
