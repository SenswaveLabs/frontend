import { describe, expect, it } from 'vitest';
import { getHomesResponseSchema, homeDataSourceStateSchema, homeDtoSchema } from '@/lib/schemas/homes';

const ids = {
  home: '11111111-1111-4111-8111-111111111111',
  room: '22222222-2222-4222-8222-222222222222',
  dataSource: '66666666-6666-4666-8666-666666666666',
};

const home = {
  id: ids.home,
  name: 'Home',
  icon: 'home-outline',
  permissions: { manages: true, owns: false },
  dataSource: { id: ids.dataSource, name: 'Broker' },
  location: { latitude: 52.2, longitude: 21 },
  rooms: [{ id: ids.room, name: 'Kitchen', icon: 'bed-outline' }],
};

describe('home schema', () => {
  it('maps the details of a v2 home', () => {
    expect(homeDtoSchema.parse(home)).toMatchObject({
      id: ids.home,
      canManage: true,
      isOwner: false,
      dataSource: { id: ids.dataSource, name: 'Broker' },
      rooms: [{ id: ids.room, name: 'Kitchen' }],
    });
    expect(homeDtoSchema.parse({ ...home, dataSource: null }).dataSource).toBeNull();
  });

  it('never exposes a data source state, even when an older backend sends it', () => {
    const olderHome = { ...home, dataSource: { ...home.dataSource, state: 'Working' } };
    const dataSource = { id: ids.dataSource, name: 'Broker' };

    expect(homeDtoSchema.parse(olderHome).dataSource).toEqual(dataSource);
    expect(getHomesResponseSchema.parse({ items: [olderHome] }).items[0]?.dataSource).toEqual(dataSource);
  });
});

describe('home data source state schema', () => {
  it.each([
    ['Working', 'Connected'],
    ['Restarting', 'Restarting'],
    ['NotStarted', 'Disconnected'],
    ['Stopped', 'Disconnected'],
  ])('maps the backend state %s to %s', (state, status) => {
    expect(homeDataSourceStateSchema.parse({ id: ids.dataSource, state })).toEqual({ id: ids.dataSource, status });
  });

  it.each(['Empty', '', null, undefined])('treats the state %j as unknown instead of disconnected', (state) => {
    expect(homeDataSourceStateSchema.parse({ id: ids.dataSource, state }).status).toBeNull();
  });
});
