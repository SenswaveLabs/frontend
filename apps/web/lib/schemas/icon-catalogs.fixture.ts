import geometry from './resource-icon-geometry.fixture.json';

// Test data only. The hook derives its selection keys from this V1 metadata shape.
export const homeIconCatalog = geometry.resources.homes.map(({ key, labelKey }) => ({ key, labelKey }));
export const deviceIconCatalog = geometry.resources.devices.map(({ key, labelKey }) => ({ key, labelKey }));
export const homeIconKeys = homeIconCatalog.map(({ key }) => key);
export const deviceIconKeys = deviceIconCatalog.map(({ key }) => key);
