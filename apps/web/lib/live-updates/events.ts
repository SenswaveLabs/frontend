import { z } from 'zod';

const identifierSchema = z.string().uuid();
const occurredAtUtcSchema = z.iso.datetime({ offset: true });

const dataSourceEventSchema = z.object({
  eventId: identifierSchema,
  dataSourceId: identifierSchema,
  occurredAtUtc: occurredAtUtcSchema,
});

const homeEventSchema = z.object({
  eventId: identifierSchema,
  homeId: identifierSchema,
  occurredAtUtc: occurredAtUtcSchema,
});

const deviceEventSchema = z.object({
  eventId: identifierSchema,
  deviceId: identifierSchema,
  occurredAtUtc: occurredAtUtcSchema,
});

const homeChangeSchema = z.enum(['Created', 'Updated', 'Deleted']);

const liveUpdatePayloadSchemas = {
  devicesTopologyUpdate: deviceEventSchema.extend({
    homeId: identifierSchema,
    change: homeChangeSchema,
  }),
  homeAccessRevoked: z.object({ homeId: identifierSchema }),
  deviceMetadataUpdate: deviceEventSchema,
  deviceOperationsConfigurationUpdate: deviceEventSchema.extend({
    operationId: identifierSchema.optional(),
    change: homeChangeSchema,
  }),
  deviceWidgetsConfigurationUpdate: deviceEventSchema.extend({
    widgetId: identifierSchema.optional(),
    change: homeChangeSchema,
  }),
  deviceDashboardsConfigurationUpdate: deviceEventSchema.extend({
    dashboardId: identifierSchema.optional(),
    change: homeChangeSchema,
  }),
  devicePermissionsUpdate: deviceEventSchema,
  widgetsActionUpdate: z.object({ deviceId: identifierSchema, items: z.array(identifierSchema) }),
  deviceTileActionUpdate: z.object({ deviceId: identifierSchema }),
  devicePresenceUpdate: z.object({ deviceId: identifierSchema }),
  dataSourcesTopologyUpdate: dataSourceEventSchema.extend({
    change: z.enum(['Created', 'Deleted']),
  }),
  dataSourceMetadataUpdate: dataSourceEventSchema,
  dataSourceSubscriptionsUpdate: dataSourceEventSchema.extend({
    subscriptionId: identifierSchema.nullable().optional(),
    change: z.enum(['Created', 'Deleted', 'Reset']),
  }),
  dataSourceSessionsUpdate: dataSourceEventSchema.extend({
    sessionId: identifierSchema,
    change: z.enum(['Created', 'Updated', 'Finished', 'Deleted']),
  }),
  dataSourceStateUpdate: dataSourceEventSchema.extend({
    state: z.enum(['NotStarted', 'Working', 'Restarting', 'Stopped']),
  }),
  homesTopologyUpdate: homeEventSchema.extend({
    change: homeChangeSchema,
  }),
  homeMetadataUpdate: homeEventSchema,
  homeRoomsUpdate: homeEventSchema.extend({
    roomId: identifierSchema,
    change: homeChangeSchema,
  }),
  homeSharingsUpdate: homeEventSchema.extend({
    sharingId: identifierSchema,
    change: homeChangeSchema,
  }),
  homeSharingInvitationsUpdate: homeEventSchema.extend({
    invitationId: identifierSchema,
    change: homeChangeSchema,
  }),
  homeDataSourceUpdate: homeEventSchema.extend({
    dataSourceId: identifierSchema.nullable(),
    change: homeChangeSchema,
  }),
} as const;

export type LiveUpdateType = keyof typeof liveUpdatePayloadSchemas;

export type LiveUpdateEvent = {
  [Type in LiveUpdateType]: { updateType: Type } & z.infer<(typeof liveUpdatePayloadSchemas)[Type]>;
}[LiveUpdateType];

export type VersionedLiveUpdateEvent = Extract<LiveUpdateEvent, { eventId: string }>;

export const liveUpdateTypes = Object.keys(liveUpdatePayloadSchemas) as LiveUpdateType[];

export function parseLiveUpdateEvent(updateType: unknown, payload: unknown): LiveUpdateEvent | null {
  if (typeof updateType !== 'string' || !Object.hasOwn(liveUpdatePayloadSchemas, updateType)) {
    return null;
  }

  const typedUpdateType = updateType as LiveUpdateType;
  const result = liveUpdatePayloadSchemas[typedUpdateType].safeParse(payload);
  return result.success ? ({ updateType: typedUpdateType, ...result.data } as LiveUpdateEvent) : null;
}

export function isVersionedLiveUpdateEvent(event: LiveUpdateEvent): event is VersionedLiveUpdateEvent {
  return 'eventId' in event;
}

export function isDeletedDataSourceEventFor(event: LiveUpdateEvent, dataSourceId: string): boolean {
  return (
    event.updateType === 'dataSourcesTopologyUpdate' &&
    event.change === 'Deleted' &&
    event.dataSourceId === dataSourceId
  );
}
