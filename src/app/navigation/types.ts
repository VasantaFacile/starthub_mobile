import type { NavigatorScreenParams } from '@react-navigation/native';

export type TabParamList = { Home: undefined; Leave: undefined; Payslips: undefined; More: undefined };

/** Signed-in screens that need no params. */
export type MainRoute =
  | 'ApplyLeave' | 'Approvals' | 'Attendance' | 'Expenses' | 'Directory' | 'Holidays' | 'Celebrations'
  | 'Employment' | 'Announcements' | 'Team' | 'ManageEmployees' | 'Notifications' | 'Profile' | 'Settings' | 'ChangePassword';

export type RootStackParamList = Record<MainRoute, undefined> & {
  Login: undefined;
  ForgotPassword: undefined;
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  PayslipDetail: { id: string };
  ManagePin: { mode: 'set' | 'remove' };
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
