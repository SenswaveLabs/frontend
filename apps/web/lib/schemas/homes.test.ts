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
  dataSources: [{ id: ids.dataSource, name: 'Broker' }],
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
    expect(homeDtoSchema.parse({ ...home, dataSources: [] }).dataSource).toBeNull();
  });

  it('maps the data source of a home in the list and never exposes a state', () => {
    const homeWithState = { ...home, dataSources: [{ ...home.dataSources[0], state: 'Working' }] };
    const dataSource = { id: ids.dataSource, name: 'Broker' };

    expect(homeDtoSchema.parse(homeWithState).dataSource).toEqual(dataSource);
    expect(getHomesResponseSchema.parse({ items: [homeWithState] }).items[0]?.dataSource).toEqual(dataSource);
  });
});

describe('home data source state schema', () => {
  it.each([
    ['Working', 'Connected'],
    ['Restarting', 'Restarting'],
    ['NotStarted', 'Disconnected'],
    ['Stopped', 'Disconnected'],
  ])('maps the general backend state %s to %s', (state, status) => {
    const answer = { state, dataSources: [{ id: ids.dataSource, state }] };
    expect(homeDataSourceStateSchema.parse(answer)).toEqual({ status });
  });

  it.each(['Empty', '', null, undefined])('treats the state %j as unknown instead of disconnected', (state) => {
    expect(homeDataSourceStateSchema.parse({ state, dataSources: [] }).status).toBeNull();
  });
});
