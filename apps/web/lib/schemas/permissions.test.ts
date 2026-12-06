import { describe, expect, it } from 'vitest';
import { dashboardDevicesResponseSchema } from '@/lib/schemas/dashboard-devices';
import { deviceDetailsSchema, getDevicesResponseSchema } from '@/lib/schemas/devices';
import { getHomesResponseSchema, homeDtoSchema } from '@/lib/schemas/homes';

const ids = {
  home: '11111111-1111-4111-8111-111111111111',
  device: '22222222-2222-4222-8222-222222222222',
};

describe('Backend permission objects', () => {
  it('maps v2 home permissions and keeps v1 flat flags', () => {
    const v2 = getHomesResponseSchema.parse({
      items: [{ id: ids.home, name: 'Home', permissions: { manages: true, owns: false } }],
    });
    expect(v2.items[0]).toMatchObject({ canManage: true, isOwner: false });

    const v1 = homeDtoSchema.parse({ id: ids.home, name: 'Home', isOwner: true, canManage: true });
    expect(v1).toMatchObject({ canManage: true, isOwner: true });
  });

  it('maps device list item and page permissions', () => {
    const parsed = getDevicesResponseSchema.parse({
      items: [
        {
          id: ids.device,
          name: 'Lamp',
          icon: 'bulb-outline',
          createdAtUtc: '2026-01-01T00:00:00Z',
          updatedAtUtc: '2026-01-01T00:00:00Z',
          permissions: { manages: true, owns: true },
          room: null,
          home: { id: ids.home, name: 'Home', icon: 'home-outline' },
        },
      ],
      page: 1,
      pageSize: 10,
      totalCount: 1,
      permissions: { creates: true },
    });
    expect(parsed.canCreate).toBe(true);
    expect(parsed.items[0]).toMatchObject({ canAct: false, canManage: true, isOwner: true });
  });

  it('maps device details and its home permissions', () => {
    const parsed = deviceDetailsSchema.parse({
      id: ids.device,
      name: 'Lamp',
      icon: 'bulb-outline',
      room: null,
      home: { id: ids.home, name: 'Home', icon: 'home-outline', permissions: { manages: false, owns: false } },
      createdAtUtc: '2026-01-01T00:00:00Z',
      updatedAtUtc: '2026-01-01T00:00:00Z',
      permissions: { acts: true, manages: false, owns: false },
    });
    expect(parsed).toMatchObject({ canAct: true, canManage: false, isOwner: false });
    expect(parsed.home).toMatchObject({ canManage: false, isOwner: false });
  });

  it('maps display devices home object and permissions', () => {
    const parsed = dashboardDevicesResponseSchema.parse({
      items: [
        {
          id: ids.device,
          home: { id: ids.home, name: 'Home' },
          roomId: null,
          name: 'Lamp',
          icon: 'bulb-outline',
          tile: { type: 'Default' },
          presence: { type: 'Default' },
          createdAtUtc: '2026-01-01T00:00:00Z',
          updatedAtUtc: '2026-01-01T00:00:00Z',
          permissions: { acts: true, manages: true, owns: false },
        },
      ],
      page: 1,
      pageSize: 24,
      totalCount: 1,
      permissions: { creates: false },
    });
    expect(parsed.canCreate).toBe(false);
    expect(parsed.items[0]).toMatchObject({
      homeId: ids.home,
      homeName: 'Home',
      canAct: true,
      canManage: true,
      isOwner: false,
    });
  });
});
