import type { Role } from '@/core/types';

/** What each role may do in the app. The server must enforce the same rules. */
const approver: Role[] = ['manager', 'hr', 'admin'];
export const PERMISSIONS = {
  'requests.approve': approver,
  'team.view': approver,
  'announcements.create': ['hr', 'admin'],
  'employees.manage': ['admin'],
} satisfies Record<string, Role[]>;

export type Permission = keyof typeof PERMISSIONS;
export const can = (role: Role | undefined, permission: Permission) =>
  !!role && (PERMISSIONS[permission] as Role[]).includes(role);
