import type { LiveUpdateEvent } from '@/lib/live-updates/events';

export type LiveUpdateEffect =
  | { type: 'refresh-homes-list' }
  | { type: 'refresh-home-details'; homeId: string }
  | { type: 'refresh-home-sharings'; homeId: string }
  | { type: 'refresh-home-invitations'; homeId: string }
  | { type: 'refresh-home-data-source'; homeId: string; dataSourceId: string | null }
  | { type: 'refresh-devices'; homeId?: string }
  | { type: 'refresh-current-home'; homeId: string }
  | { type: 'refresh-subscription'; homeId: string }
  | { type: 'revoke-home-access'; homeId: string }
  | { type: 'refresh-device-metadata'; deviceId: string }
  | { type: 'refresh-device-details'; deviceId: string }
  | { type: 'discard-device-cache'; deviceId: string }
  | { type: 'refresh-operations'; deviceId: string }
  | { type: 'refresh-operation-details'; operationId: string; discard: boolean }
  | { type: 'refresh-widgets'; deviceId: string }
  | { type: 'refresh-widget-details'; widgetId: string; discard: boolean }
  | { type: 'refresh-dashboards'; deviceId: string }
  | { type: 'refresh-dashboard-details'; dashboardId: string; discard: boolean }
  | { type: 'refresh-device-sharings'; deviceId: string }
  | { type: 'refresh-widget-actions'; deviceId: string; widgetIds: string[] }
  | { type: 'refresh-data-source-list' }
  | { type: 'discard-data-source-cache'; dataSourceId: string }
  | { type: 'refresh-data-source-details'; dataSourceId: string }
  | { type: 'refresh-data-source-subscriptions'; dataSourceId: string }
  | { type: 'refresh-data-source-sessions'; dataSourceId: string }
  | { type: 'refresh-data-source-client'; dataSourceId: string }
  | { type: 'refresh-current-home-for-data-source'; dataSourceId: string };

export function shouldRefreshCurrentHomeForDataSource(
  currentDataSourceId: string | null | undefined,
  updatedDataSourceId: string,
): boolean {
  return Boolean(currentDataSourceId && currentDataSourceId === updatedDataSourceId);
}

export function getLiveUpdateEffects(event: LiveUpdateEvent, currentHomeId: string | null): LiveUpdateEffect[] {
  switch (event.updateType) {
    case 'homesTopologyUpdate':
      return [
        { type: 'refresh-homes-list' },
        ...(event.change === 'Deleted' && event.homeId === currentHomeId
          ? [{ type: 'revoke-home-access' as const, homeId: event.homeId }]
          : []),
      ];
    case 'homeMetadataUpdate':
    case 'homeRoomsUpdate':
      return event.homeId === currentHomeId ? [{ type: 'refresh-home-details', homeId: event.homeId }] : [];
    case 'homeSharingsUpdate':
      return [{ type: 'refresh-home-sharings', homeId: event.homeId }, { type: 'refresh-homes-list' }];
    case 'homeSharingInvitationsUpdate':
      return [{ type: 'refresh-home-invitations', homeId: event.homeId }];
    case 'homeDataSourceUpdate':
      return event.homeId === currentHomeId
        ? [{ type: 'refresh-home-data-source', homeId: event.homeId, dataSourceId: event.dataSourceId }]
        : [];
    case 'devicesTopologyUpdate':
      return [
        { type: 'refresh-devices', homeId: event.homeId },
        { type: 'refresh-home-details', homeId: event.homeId },
        ...(event.change === 'Deleted' ? [{ type: 'discard-device-cache' as const, deviceId: event.deviceId }] : []),
        ...(event.homeId === currentHomeId
          ? [
              { type: 'refresh-current-home' as const, homeId: event.homeId },
              { type: 'refresh-subscription' as const, homeId: event.homeId },
            ]
          : []),
      ];
    case 'homeAccessRevoked':
      return [{ type: 'revoke-home-access', homeId: event.homeId }];
    case 'deviceMetadataUpdate':
      return [{ type: 'refresh-device-metadata', deviceId: event.deviceId }];
    case 'deviceOperationsConfigurationUpdate':
      return [
        { type: 'refresh-operations', deviceId: event.deviceId },
        ...(event.operationId
          ? [
              {
                type: 'refresh-operation-details' as const,
                operationId: event.operationId,
                discard: event.change === 'Deleted',
              },
            ]
          : []),
        { type: 'refresh-device-metadata', deviceId: event.deviceId },
        { type: 'refresh-widgets', deviceId: event.deviceId },
        { type: 'refresh-dashboards', deviceId: event.deviceId },
      ];
    case 'deviceWidgetsConfigurationUpdate':
      return [
        { type: 'refresh-widgets', deviceId: event.deviceId },
        ...(event.widgetId
          ? [{ type: 'refresh-widget-details' as const, widgetId: event.widgetId, discard: event.change === 'Deleted' }]
          : []),
        { type: 'refresh-dashboards', deviceId: event.deviceId },
      ];
    case 'deviceDashboardsConfigurationUpdate':
      return [
        { type: 'refresh-dashboards', deviceId: event.deviceId },
        ...(event.dashboardId
          ? [
              {
                type: 'refresh-dashboard-details' as const,
                dashboardId: event.dashboardId,
                discard: event.change === 'Deleted',
              },
            ]
          : []),
        { type: 'refresh-widgets', deviceId: event.deviceId },
      ];
    case 'devicePermissionsUpdate':
      return [
        { type: 'refresh-device-metadata', deviceId: event.deviceId },
        { type: 'refresh-device-sharings', deviceId: event.deviceId },
        { type: 'refresh-operations', deviceId: event.deviceId },
        { type: 'refresh-widgets', deviceId: event.deviceId },
        { type: 'refresh-dashboards', deviceId: event.deviceId },
      ];
    case 'widgetsActionUpdate':
      return [{ type: 'refresh-widget-actions', deviceId: event.deviceId, widgetIds: event.items }];
    case 'deviceTileActionUpdate':
    case 'devicePresenceUpdate':
      return [
        ...(currentHomeId ? [{ type: 'refresh-devices' as const, homeId: currentHomeId }] : []),
        { type: 'refresh-device-details', deviceId: event.deviceId },
      ];
    case 'dataSourcesTopologyUpdate':
      return event.change === 'Deleted'
        ? [
            { type: 'refresh-data-source-list' },
            { type: 'discard-data-source-cache', dataSourceId: event.dataSourceId },
          ]
        : [{ type: 'refresh-data-source-list' }];
    case 'dataSourceMetadataUpdate':
      return [
        { type: 'refresh-data-source-list' },
        { type: 'refresh-data-source-details', dataSourceId: event.dataSourceId },
      ];
    case 'dataSourceSubscriptionsUpdate':
      return [{ type: 'refresh-data-source-subscriptions', dataSourceId: event.dataSourceId }];
    case 'dataSourceSessionsUpdate':
      return [{ type: 'refresh-data-source-sessions', dataSourceId: event.dataSourceId }];
    case 'dataSourceStateUpdate':
      return [
        { type: 'refresh-data-source-client', dataSourceId: event.dataSourceId },
        { type: 'refresh-current-home-for-data-source', dataSourceId: event.dataSourceId },
      ];
  }
}
