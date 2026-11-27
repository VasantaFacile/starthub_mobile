import type { MainRoute } from '@/app/navigation/types';
import type { IconName } from '@/components/ui';
import type { Tone } from '@/core/theme/colors';
import type { Permission } from '@/features/auth/permissions';

export interface Action { title: string; route: MainRoute; icon: IconName; tone: Tone; permission?: Permission; subtitle: string }

/** One registry drives both Home quick actions and the More menu. */
export const ACTIONS = {
  applyLeave: { title: 'Apply Leave', route: 'ApplyLeave', icon: 'calendar-outline', tone: 'primary', subtitle: 'Request time off' },
  attendance: { title: 'Attendance', route: 'Attendance', icon: 'finger-print', tone: 'info', subtitle: 'Check in and out' },
  expenses: { title: 'Expenses', route: 'Expenses', icon: 'receipt-outline', tone: 'accent', subtitle: 'Submit and track claims' },
  directory: { title: 'Directory', route: 'Directory', icon: 'people-outline', tone: 'warning', subtitle: 'Call or email colleagues' },
  holidays: { title: 'Holidays', route: 'Holidays', icon: 'sunny-outline', tone: 'warning', subtitle: 'Holiday calendar' },
  celebrations: { title: 'Celebrations', route: 'Celebrations', icon: 'balloon-outline', tone: 'accent', subtitle: 'Birthdays and anniversaries' },
  employment: { title: 'Employment', route: 'Employment', icon: 'briefcase-outline', tone: 'primary', subtitle: 'Education, history, salary' },
  announcements: { title: 'Announcements', route: 'Announcements', icon: 'megaphone-outline', tone: 'info', subtitle: 'Company news' },
  approvals: { title: 'Approvals', route: 'Approvals', icon: 'checkmark-done-outline', tone: 'danger', subtitle: 'Leave and expense requests', permission: 'requests.approve' },
  team: { title: 'Team Today', route: 'Team', icon: 'stats-chart-outline', tone: 'info', subtitle: 'Who is in and who is away', permission: 'team.view' },
  announce: { title: 'Announce', route: 'Announcements', icon: 'megaphone-outline', tone: 'accent', subtitle: 'Post company news', permission: 'announcements.create' },
  employees: { title: 'Employees', route: 'ManageEmployees', icon: 'shield-checkmark-outline', tone: 'primary', subtitle: 'Activate or deactivate accounts', permission: 'employees.manage' },
} satisfies Record<string, Action>;
