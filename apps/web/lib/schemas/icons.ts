import { z } from 'zod';

export const iconCatalogSchema = z
  .array(
    z
      .string()
      .min(1)
      .refine((key) => key.trim().length > 0),
  )
  .refine((keys) => new Set(keys).size === keys.length, 'Icon catalog contains duplicate keys.');

export function createIconSelectionSchema(catalog?: string[], currentIcon?: string | null) {
  return z
    .string()
    .refine(
      (icon) => (currentIcon !== undefined && (!icon || icon === currentIcon)) || catalog?.includes(icon),
      'Choose an icon from the available catalog.',
    );
}
