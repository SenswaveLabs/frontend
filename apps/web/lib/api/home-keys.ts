const homesListPath = '/api/v2/homes';
const homeDataSourceStatePattern = /^\/api\/v1\/homes\/[^/]+\/datasource\/state$/;

export function homesListKey(page: number, size: number): string {
  return `${homesListPath}?page=${page}&size=${size}`;
}

/** Matches every page of the homes list, but not the details of a home, which share the path. */
export function isHomesListKey(key: unknown): boolean {
  return typeof key === 'string' && key.startsWith(`${homesListPath}?`);
}

export function homeDetailsKey(homeId: string): string {
  return `${homesListPath}/${homeId}`;
}

export type HomeDataSourceStateKey = [path: string, dataSourceId: string];

/** The data source is a part of the key, so a home that changes it never shows the state of the old one. */
export function homeDataSourceStateKey(homeId: string, dataSourceId: string): HomeDataSourceStateKey {
  return [`/api/v1/homes/${homeId}/datasource/state`, dataSourceId];
}

/** Without a data source it matches the state of every home. */
export function isHomeDataSourceStateKey(key: unknown, dataSourceId?: string): boolean {
  return (
    Array.isArray(key) &&
    typeof key[0] === 'string' &&
    homeDataSourceStatePattern.test(key[0]) &&
    (dataSourceId === undefined || key[1] === dataSourceId)
  );
}
