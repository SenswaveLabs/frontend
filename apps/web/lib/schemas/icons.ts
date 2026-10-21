import { z } from 'zod';

const iconCatalogEntrySchema = z
  .object({
    key: z
      .string()
      .min(1)
      .refine((key) => key.trim().length > 0),
    labelKey: z
      .string()
      .min(1)
      .refine((key) => key.trim().length > 0),
  })
  .strict();

export type IconCatalogEntry = z.infer<typeof iconCatalogEntrySchema>;

export const iconCatalogSchema = z
  .array(iconCatalogEntrySchema)
  .refine(
    (entries) => new Set(entries.map(({ key }) => key)).size === entries.length,
    'Icon catalog contains duplicate keys.',
  );

export function createIconSelectionSchema(catalog?: string[], currentIcon?: string | null) {
  return z
    .string()
    .refine(
      (icon) => (currentIcon !== undefined && (!icon || icon === currentIcon)) || catalog?.includes(icon),
      'Choose an icon from the available catalog.',
    );
}
