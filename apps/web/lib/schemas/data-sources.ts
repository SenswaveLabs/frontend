import { z } from 'zod';

export const brokerDtoSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    server: z.string().optional(),
    url: z.string().optional(),
    createdAt: z.string().nullable().optional(),
    createdAtUtc: z.string().nullable().optional(),
    updatedAt: z.string().nullable().optional(),
    updatedAtUtc: z.string().nullable().optional(),
  })
  .transform((data) => ({
    id: data.id,
    name: data.name,
    server: data.server ?? data.url ?? '',
    createdAt: data.createdAt ?? data.createdAtUtc ?? null,
    updatedAt: data.updatedAt ?? data.updatedAtUtc ?? null,
  }));

export const getBrokersResponseSchema = z.object({
  items: z.array(brokerDtoSchema),
});

export const createBrokerRequestSchema = z.object({
  name: z
    .string()
    .min(3, 'Name must be at least 3 characters long.')
    .max(50, 'Name must be at most 50 characters long.'),
  url: z.string().min(1, 'Host URL is required.'),
  port: z.coerce
    .number({ message: 'Port must be a number.' })
    .int('Port must be an integer.')
    .min(1, 'Port must be between 1 and 65535.')
    .max(65535, 'Port must be between 1 and 65535.'),
  clientName: z.string().min(1, 'Client name is required.'),
  protocolVersion: z.enum(['MqttV5', 'MqttV311', 'MqttV310']),
  useTls: z.boolean(),
  username: z.string().min(1, 'Username is required.'),
  password: z.string().min(1, 'Password is required.'),
});

export const protocolVersionLabels: Record<string, string> = {
  MqttV5: 'MQTT v5.0.0',
  MqttV311: 'MQTT v3.1.1',
  MqttV310: 'MQTT v3.1.0',
};

export function formatProtocolVersion(version?: string | null): string {
  if (!version) return '-';
  return protocolVersionLabels[version] ?? version;
}

export const updateBrokerRequestSchema = z.object({
  name: z
    .string()
    .min(3, 'Name must be at least 3 characters long.')
    .max(50, 'Name must be at most 50 characters long.')
    .optional(),
  url: z.string().min(1, 'Host URL is required.').optional(),
  port: z.coerce
    .number({ message: 'Port must be a number.' })
    .int('Port must be an integer.')
    .min(1, 'Port must be between 1 and 65535.')
    .max(65535, 'Port must be between 1 and 65535.')
    .optional(),
  clientName: z.string().min(1, 'Client name is required.').optional(),
  protocolVersion: z.enum(['MqttV5', 'MqttV311', 'MqttV310']).optional(),
  useTls: z.boolean().optional(),
  username: z.string().optional(),
  password: z.string().optional(),
});

export const startClientRequestSchema = z.object({
  username: z.string().min(1, 'Username is required.'),
  password: z.string().min(1, 'Password is required.'),
});

export const brokerCreatedResponseSchema = z.object({
  id: z.string(),
});

export const brokerDetailsDtoSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    url: z.string(),
    port: z.number(),
    clientName: z.string(),
    protocolVersion: z.string(),
    useTls: z.boolean(),
    username: z.string().nullable().optional(),
    createdAt: z.string().nullable().optional(),
    createdAtUtc: z.string().nullable().optional(),
    updatedAt: z.string().nullable().optional(),
    updatedAtUtc: z.string().nullable().optional(),
  })
  .transform((data) => ({
    ...data,
    createdAt: data.createdAt ?? data.createdAtUtc ?? null,
    updatedAt: data.updatedAt ?? data.updatedAtUtc ?? null,
  }));

export const ClientStatus = {
  Connected: 'Connected',
  Disconnected: 'Disconnected',
  Connecting: 'Connecting',
  Restarting: 'Restarting',
  Error: 'Error',
} as const;

export type ClientStatus = (typeof ClientStatus)[keyof typeof ClientStatus];

export function mapBackendStateToClientStatus(rawStatus?: string | null): ClientStatus {
  if (!rawStatus) return ClientStatus.Disconnected;

  if (rawStatus === 'Working' || rawStatus === ClientStatus.Connected) {
    return ClientStatus.Connected;
  } else if (rawStatus === 'Stopped' || rawStatus === 'NotStarted' || rawStatus === ClientStatus.Disconnected) {
    return ClientStatus.Disconnected;
  } else if (rawStatus === 'Restarting' || rawStatus === ClientStatus.Restarting) {
    return ClientStatus.Restarting;
  } else if (rawStatus === 'Connecting' || rawStatus.includes('ing')) {
    return ClientStatus.Connecting;
  } else if (rawStatus === 'Error' || rawStatus.includes('err') || rawStatus.includes('fail')) {
    return ClientStatus.Error;
  }

  return ClientStatus.Disconnected;
}

export const clientStateResponseSchema = z
  .object({
    connectionStatus: z.string(),
    latestSessionId: z.string().nullable().optional(),
  })
  .transform((data) => ({
    status: mapBackendStateToClientStatus(data.connectionStatus),
    latestSessionId:
      data.latestSessionId === '00000000-0000-0000-0000-000000000000' ? null : (data.latestSessionId ?? null),
    lastConnectedAt: null,
    errorMessage: null,
  }));

export const sessionDtoSchema = z
  .object({
    id: z.string(),
    createdAtUtc: z.string().nullable().optional(),
    updatedAtUtc: z.string().nullable().optional(),
    finished: z.boolean().optional(),
  })
  .transform((data) => ({
    id: data.id,
    createdAt: data.createdAtUtc ?? null,
    updatedAt: data.updatedAtUtc ?? null,
    isFinished: data.finished ?? false,
  }));

export const getSessionsResponseSchema = z.object({
  items: z.array(sessionDtoSchema),
  totalCount: z.number().optional(),
  page: z.number().optional(),
  pageSize: z.number().optional(),
});

export const sessionLogEventSchema = z
  .object({
    id: z.string().optional(),
    timestamp: z.string().nullable().optional(),
    createdAtUtc: z.string().nullable().optional(),
    createdAt: z.string().nullable().optional(),
    level: z.string().nullable().optional(),
    eventType: z.string().nullable().optional(),
    message: z.string().nullable().optional(),
    data: z.string().nullable().optional(),
    details: z.string().nullable().optional(),
  })
  .transform((item) => {
    const timestamp = item.timestamp ?? item.createdAtUtc ?? item.createdAt ?? '';
    const level = item.level ?? item.eventType ?? 'INFO';
    const message = item.message ?? item.eventType ?? 'Log event';
    const details = item.details ?? (item.data && item.data !== '{}' ? item.data : undefined);

    return {
      timestamp,
      level,
      message,
      details,
    };
  });

export const sessionDetailsResponseSchema = z
  .object({
    id: z.string(),
    brokerId: z.string().optional(),
    createdAt: z.string().nullable().optional(),
    createdAtUtc: z.string().nullable().optional(),
    updatedAt: z.string().nullable().optional(),
    updatedAtUtc: z.string().nullable().optional(),
    finishedAt: z.string().nullable().optional(),
    finishedAtUtc: z.string().nullable().optional(),
    logs: z.array(sessionLogEventSchema).default([]),
  })
  .transform((data) => ({
    id: data.id,
    brokerId: data.brokerId,
    createdAt: data.createdAt ?? data.createdAtUtc ?? null,
    updatedAt: data.updatedAt ?? data.updatedAtUtc ?? null,
    finishedAt: data.finishedAt ?? data.finishedAtUtc ?? null,
    logs: data.logs,
  }));

export const subscriptionDtoSchema = z
  .object({
    id: z.string(),
    topic: z.string(),
    createdAt: z.string().nullable().optional(),
    createdAtUtc: z.string().nullable().optional(),
    updatedAt: z.string().nullable().optional(),
    updatedAtUtc: z.string().nullable().optional(),
  })
  .transform((data) => ({
    id: data.id,
    topic: data.topic,
    createdAt: data.createdAt ?? data.createdAtUtc ?? null,
    updatedAt: data.updatedAt ?? data.updatedAtUtc ?? null,
  }));

export const getSubscriptionsResponseSchema = z.union([
  z.object({
    items: z.array(subscriptionDtoSchema),
  }),
  z.array(subscriptionDtoSchema).transform((items) => ({ items })),
]);

export const createSubscriptionRequestSchema = z.object({
  topic: z.string().min(1, 'Topic is required.').max(255, 'Topic must be at most 255 characters long.'),
});

export type BrokerDto = z.infer<typeof brokerDtoSchema>;
export type GetBrokersResponse = z.infer<typeof getBrokersResponseSchema>;
export type CreateBrokerRequest = z.infer<typeof createBrokerRequestSchema>;
export type UpdateBrokerRequest = z.infer<typeof updateBrokerRequestSchema>;
export type StartClientRequest = z.infer<typeof startClientRequestSchema>;
export type BrokerCreatedResponse = z.infer<typeof brokerCreatedResponseSchema>;
export type BrokerDetailsDto = z.infer<typeof brokerDetailsDtoSchema>;
export type ClientStateResponse = z.infer<typeof clientStateResponseSchema>;
export type SessionDto = z.infer<typeof sessionDtoSchema>;
export type GetSessionsResponse = z.infer<typeof getSessionsResponseSchema>;
export type SessionLogEvent = z.infer<typeof sessionLogEventSchema>;
export type SessionDetailsResponse = z.infer<typeof sessionDetailsResponseSchema>;
export type SubscriptionDto = z.infer<typeof subscriptionDtoSchema>;
export type GetSubscriptionsResponse = z.infer<typeof getSubscriptionsResponseSchema>;
export type CreateSubscriptionRequest = z.infer<typeof createSubscriptionRequestSchema>;
