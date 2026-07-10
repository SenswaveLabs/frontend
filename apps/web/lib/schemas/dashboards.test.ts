import { describe, expect, it } from 'vitest';
import { dashboardsV2ResponseSchema, gridConfigurationSchema } from '@/lib/schemas/dashboards';

const ids = {
  first: '11111111-1111-4111-8111-111111111111',
  second: '22222222-2222-4222-8222-222222222222',
};

describe('grid dashboard validation', () => {
  it.each([1, 2, 5])('accepts a %s-column grid', (columns) => {
    expect(
      gridConfigurationSchema.safeParse({
        rows: 2,
        columns,
        positionedWidgets: [{ widgetId: ids.first, row: 0, column: 0, rowSpan: 1, columnSpan: 1 }],
      }).success,
    ).toBe(true);
  });

  it('rejects duplicates, overlap, out-of-bounds spans, and non-integer positions', () => {
    const invalid = {
      rows: 2,
      columns: 2,
      positionedWidgets: [
        { widgetId: ids.first, row: 0, column: 0, rowSpan: 1, columnSpan: 2 },
        { widgetId: ids.first, row: 0, column: 1, rowSpan: 1, columnSpan: 1 },
        { widgetId: ids.second, row: 1.5, column: 0, rowSpan: 2, columnSpan: 1 },
      ],
    };
    expect(gridConfigurationSchema.safeParse(invalid).success).toBe(false);
  });

  it('accepts an empty v2 dashboard page with its effective permissions', () => {
    expect(
      dashboardsV2ResponseSchema.safeParse({
        items: [],
        page: 1,
        pageSize: 20,
        totalCount: 0,
        canManage: false,
        isOwner: false,
      }).success,
    ).toBe(true);
  });
});
