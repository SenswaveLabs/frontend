import { describe, expect, it } from 'vitest';
import { getLiveUpdateEffects } from '@/lib/live-updates/event-effects';
import { parseLiveUpdateEvent } from '@/lib/live-updates/events';
import { gridConfigurationSchema } from '@/lib/schemas/dashboards';
import type { OperationDetails } from '@/lib/schemas/operations';
import { validateWidgetForOperation } from '@/lib/schemas/widget-operation-validation';
import type { CreateWidgetRequest } from '@/lib/schemas/widgets';

const mockIds = {
  home: '11111111-1111-4111-8111-111111111111',
  device: '22222222-2222-4222-8222-222222222222',
  operation: '33333333-3333-4333-8333-333333333333',
  widget: '44444444-4444-4444-8444-444444444444',
  dashboard: '55555555-5555-4555-8555-555555555555',
  dataSource: '66666666-6666-4666-8666-666666666666',
};

describe('Device feature end-to-end integration flow', () => {
  it('completes Operation -> Widget -> Dashboard -> Action -> SignalR invalidation flow', () => {
    // 1. Operation definition
    const booleanOperation: OperationDetails = {
      id: mockIds.operation,
      name: 'Light Relay',
      topic: 'home/living-room/light/state',
      type: 'Boolean',
      configuration: {
        isJson: false,
        jsonNames: [],
        saveOnUserAction: true,
      },
    };

    // 2. Validate widget creation against operation
    const createSwitchWidget: CreateWidgetRequest = {
      operationId: booleanOperation.id,
      name: 'Ceiling Light',
      type: 'Switch',
      configuration: {},
    };

    const validationResult = validateWidgetForOperation(createSwitchWidget, booleanOperation);
    expect(validationResult.success).toBe(true);

    // 3. Grid placement validation
    const gridConfig = {
      rows: 4,
      columns: 2,
      positionedWidgets: [
        {
          widgetId: mockIds.widget,
          row: 0,
          column: 0,
          rowSpan: 1,
          columnSpan: 2,
        },
      ],
    };

    const parsedGrid = gridConfigurationSchema.safeParse(gridConfig);
    expect(parsedGrid.success).toBe(true);

    // 4. Simulate action and receiving SignalR update event
    const actionUpdateEvent = parseLiveUpdateEvent('widgetsActionUpdate', {
      deviceId: mockIds.device,
      items: [mockIds.widget],
    });
    expect(actionUpdateEvent).not.toBeNull();

    if (!actionUpdateEvent) throw new Error('Event should parse.');

    // 5. Effects route to SWR dashboard invalidation
    const effects = getLiveUpdateEffects(actionUpdateEvent, mockIds.home);
    expect(effects).toEqual([
      {
        type: 'refresh-widget-actions',
        deviceId: mockIds.device,
        widgetIds: [mockIds.widget],
      },
    ]);
  });

  it('validates mobile single-column sorting preservation', () => {
    const positioned = [
      { widgetId: 'w2', row: 1, column: 0, rowSpan: 1, columnSpan: 1 },
      { widgetId: 'w1', row: 0, column: 1, rowSpan: 1, columnSpan: 1 },
      { widgetId: 'w3', row: 0, column: 0, rowSpan: 1, columnSpan: 1 },
    ];

    const sortedMobile = [...positioned].sort(
      (left, right) =>
        left.row - right.row || left.column - right.column || left.widgetId.localeCompare(right.widgetId),
    );

    expect(sortedMobile.map((p) => p.widgetId)).toEqual(['w3', 'w1', 'w2']);
  });

  it('verifies that data source disconnection and uninitialized state block widget actions', () => {
    const checkCanAct = ({
      deviceCanAct,
      deviceHomeId,
      currentHomeId,
      initializedHomeId,
      liveStatus,
      dataSourceStatus,
    }: {
      deviceCanAct: boolean;
      deviceHomeId: string;
      currentHomeId: string;
      initializedHomeId: string | null;
      liveStatus: string;
      dataSourceStatus: string;
    }) => {
      const isCorrectHomeInitialized =
        deviceHomeId === currentHomeId && initializedHomeId === currentHomeId && liveStatus === 'connected';

      const canAct = deviceCanAct && isCorrectHomeInitialized;
      const isDataSourceAvailable = isCorrectHomeInitialized && dataSourceStatus === 'Connected';

      const isWidgetActionAllowed = canAct && isDataSourceAvailable;
      return { isCorrectHomeInitialized, canAct, isDataSourceAvailable, isWidgetActionAllowed };
    };

    // Case 1: Fully connected and initialized with working data source
    const happyPath = checkCanAct({
      deviceCanAct: true,
      deviceHomeId: mockIds.home,
      currentHomeId: mockIds.home,
      initializedHomeId: mockIds.home,
      liveStatus: 'connected',
      dataSourceStatus: 'Connected',
    });
    expect(happyPath.isWidgetActionAllowed).toBe(true);

    // Case 2: Device from another home (current home not yet switched/initialized)
    const wrongHome = checkCanAct({
      deviceCanAct: true,
      deviceHomeId: 'different-home-id',
      currentHomeId: mockIds.home,
      initializedHomeId: mockIds.home,
      liveStatus: 'connected',
      dataSourceStatus: 'Connected',
    });
    expect(wrongHome.isWidgetActionAllowed).toBe(false);

    // Case 3: Reconnecting state
    const reconnecting = checkCanAct({
      deviceCanAct: true,
      deviceHomeId: mockIds.home,
      currentHomeId: mockIds.home,
      initializedHomeId: null,
      liveStatus: 'reconnecting',
      dataSourceStatus: 'Connected',
    });
    expect(reconnecting.isWidgetActionAllowed).toBe(false);

    // Case 4: Data source in Error / Disconnected state
    const badDataSource = checkCanAct({
      deviceCanAct: true,
      deviceHomeId: mockIds.home,
      currentHomeId: mockIds.home,
      initializedHomeId: mockIds.home,
      liveStatus: 'connected',
      dataSourceStatus: 'Disconnected',
    });
    expect(badDataSource.isWidgetActionAllowed).toBe(false);
  });
});
