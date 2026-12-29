import { describe, expect, it } from 'vitest';
import {
  homeDataSourceStateKey,
  homeDetailsKey,
  homesListKey,
  isHomeDataSourceStateKey,
  isHomesListKey,
} from '@/lib/api/home-keys';

const ids = {
  home: '11111111-1111-4111-8111-111111111111',
  otherHome: '22222222-2222-4222-8222-222222222222',
  dataSource: '66666666-6666-4666-8666-666666666666',
  otherDataSource: '77777777-7777-4777-8777-777777777777',
};

describe('home cache keys', () => {
  it('reads the list and the details from v2, and the state from its own endpoint', () => {
    expect(homesListKey(2, 10)).toBe('/api/v2/homes?page=2&size=10');
    expect(homeDetailsKey(ids.home)).toBe(`/api/v2/homes/${ids.home}`);
    expect(homeDataSourceStateKey(ids.home, ids.dataSource)).toEqual([
      `/api/v1/homes/${ids.home}/datasource/state`,
      ids.dataSource,
    ]);
  });

  it('matches every page of the list without matching the details of a home', () => {
    expect(isHomesListKey(homesListKey(1, 10))).toBe(true);
    expect(isHomesListKey(homesListKey(3, 100))).toBe(true);
    expect(isHomesListKey(homeDetailsKey(ids.home))).toBe(false);
    expect(isHomesListKey(homeDataSourceStateKey(ids.home, ids.dataSource))).toBe(false);
    expect(isHomesListKey(undefined)).toBe(false);
  });

  it('matches the state of one data source in every home that uses it', () => {
    expect(isHomeDataSourceStateKey(homeDataSourceStateKey(ids.home, ids.dataSource), ids.dataSource)).toBe(true);
    expect(isHomeDataSourceStateKey(homeDataSourceStateKey(ids.otherHome, ids.dataSource), ids.dataSource)).toBe(true);
    expect(isHomeDataSourceStateKey(homeDataSourceStateKey(ids.home, ids.otherDataSource), ids.dataSource)).toBe(false);
  });

  it('matches every state when no data source is given, and nothing else', () => {
    expect(isHomeDataSourceStateKey(homeDataSourceStateKey(ids.home, ids.dataSource))).toBe(true);
    expect(isHomeDataSourceStateKey(homeDataSourceStateKey(ids.otherHome, ids.otherDataSource))).toBe(true);
    expect(isHomeDataSourceStateKey(homeDetailsKey(ids.home))).toBe(false);
    expect(isHomeDataSourceStateKey(['/api/v1/homes/icons', 'https://backend.example', 'account-one'])).toBe(false);
    expect(isHomeDataSourceStateKey(null)).toBe(false);
  });
});
