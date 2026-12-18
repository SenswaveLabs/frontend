import { z } from 'zod';

// Backend permission objects. Missing flags default to false so controls stay disabled.

/** What the current user may do with a resource (`permissions` on devices and widgets). */
export const resourcePermissionsSchema = z.object({
  acts: z.boolean().default(false),
  manages: z.boolean().default(false),
  owns: z.boolean().default(false),
});

/** Manage/own permissions where acting does not apply (homes, dashboards, device list items). */
export const managementPermissionsSchema = z.object({
  manages: z.boolean().default(false),
  owns: z.boolean().default(false),
});

/** Page-level permissions of a list response. */
export const listPermissionsSchema = z.object({
  creates: z.boolean().default(false),
});

export type ResourcePermissions = z.infer<typeof resourcePermissionsSchema>;
export type ManagementPermissions = z.infer<typeof managementPermissionsSchema>;
export type ListPermissions = z.infer<typeof listPermissionsSchema>;

/** Maps backend resource permissions to the flags used across the UI. */
export const toResourceFlags = (permissions: ResourcePermissions) => ({
  canAct: permissions.acts,
  canManage: permissions.manages,
  isOwner: permissions.owns,
});

/** Maps backend management permissions to the flags used across the UI. */
export const toManagementFlags = (permissions: ManagementPermissions) => ({
  canManage: permissions.manages,
  isOwner: permissions.owns,
});
