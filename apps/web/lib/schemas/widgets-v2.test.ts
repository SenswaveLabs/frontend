import { describe, expect, it } from 'vitest';
import { widgetsV2ResponseSchema } from '@/lib/schemas/widgets';

const ids = {
  widget: '11111111-1111-4111-8111-111111111111',
  operation: '22222222-2222-4222-8222-222222222222',
};

describe('Widgets v2 contract', () => {
  it('accepts an empty paginated collection with resource permissions', () => {
    expect(
      widgetsV2ResponseSchema.safeParse({
        items: [],
        page: 1,
        pageSize: 20,
        totalCount: 0,
        permissions: { acts: false, manages: false, owns: false },
      }).success,
    ).toBe(true);
  });

  it('maps the permissions object to resource flags', () => {
    const parsed = widgetsV2ResponseSchema.parse({
      items: [],
      page: 1,
      pageSize: 20,
      totalCount: 0,
      permissions: { acts: true, manages: false, owns: false },
    });
    expect(parsed).toMatchObject({ canAct: true, canManage: false, isOwner: false });
  });

  it('requires pagination and effective permissions', () => {
    expect(
      widgetsV2ResponseSchema.safeParse({
        items: [
          {
            id: ids.widget,
            operationId: ids.operation,
            operationName: 'Power',
            operationType: 'Boolean',
            name: 'Power switch',
            type: 'Switch',
            enabled: true,
            configuration: {},
          },
        ],
        page: 1,
        pageSize: 20,
        totalCount: 1,
      }).success,
    ).toBe(false);
  });
});
