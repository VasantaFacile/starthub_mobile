import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, View } from 'react-native';
import { useAppSelector } from '@/core/store/hooks';
import { colors } from '@/core/theme/colors';
import { ManageEmployeesScreen } from '@/features/admin/ManageEmployeesScreen';
import { AnnouncementsScreen } from '@/features/announcements/AnnouncementsScreen';
import { ApprovalsScreen } from '@/features/approvals/ApprovalsScreen';
import { AttendanceScreen } from '@/features/attendance/AttendanceScreen';
import { ForgotPasswordScreen } from '@/features/auth/ForgotPasswordScreen';
import { LoginScreen } from '@/features/auth/LoginScreen';
import { CelebrationsScreen } from '@/features/celebrations/CelebrationsScreen';
import { DirectoryScreen } from '@/features/directory/DirectoryScreen';
import { EmploymentScreen } from '@/features/employment/EmploymentScreen';
import { ExpensesScreen } from '@/features/expenses/ExpensesScreen';
import { HolidaysScreen } from '@/features/holidays/HolidaysScreen';
import { ApplyLeaveScreen } from '@/features/leave/ApplyLeaveScreen';
import { NotificationsScreen } from '@/features/notifications/NotificationsScreen';
import { PayslipDetailScreen } from '@/features/payslips/PayslipDetailScreen';
import { ProfileScreen } from '@/features/profile/ProfileScreen';
import { ManagePinScreen } from '@/features/security/ManagePinScreen';
import { ChangePasswordScreen } from '@/features/settings/ChangePasswordScreen';
import { SettingsScreen } from '@/features/settings/SettingsScreen';
import { TeamScreen } from '@/features/team/TeamScreen';
import { TabNavigator } from './TabNavigator';
import type { MainRoute, RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

const MAIN: Record<MainRoute, () => React.JSX.Element | null> = {
  ApplyLeave: ApplyLeaveScreen, Approvals: ApprovalsScreen, Attendance: AttendanceScreen, Expenses: ExpensesScreen,
  Directory: DirectoryScreen, Holidays: HolidaysScreen, Celebrations: CelebrationsScreen, Employment: EmploymentScreen,
  Announcements: AnnouncementsScreen, Team: TeamScreen, ManageEmployees: ManageEmployeesScreen,
  Notifications: NotificationsScreen, Profile: ProfileScreen, Settings: SettingsScreen, ChangePassword: ChangePasswordScreen,
};

const theme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, primary: colors.primary.DEFAULT, background: colors.canvas, card: colors.surface, text: colors.ink.DEFAULT, border: colors.line },
};

export function RootNavigator() {
  const status = useAppSelector((s) => s.auth.status);
  if (status === 'loading') {
    return <View className="flex-1 items-center justify-center bg-canvas"><ActivityIndicator size="large" color={colors.primary.DEFAULT} /></View>;
  }
  return (
    <NavigationContainer theme={theme} documentTitle={{ formatter: () => 'Startup Hub' }}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {status === 'signedOut' ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Tabs" component={TabNavigator} />
            <Stack.Screen name="PayslipDetail" component={PayslipDetailScreen} />
            <Stack.Screen name="ManagePin" component={ManagePinScreen} />
            {(Object.keys(MAIN) as MainRoute[]).map((name) => <Stack.Screen key={name} name={name} component={MAIN[name]} />)}
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
