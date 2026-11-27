import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, IconName } from '@/components/ui';
import { colors } from '@/core/theme/colors';
import { HomeScreen } from '@/features/home/HomeScreen';
import { LeaveScreen } from '@/features/leave/LeaveScreen';
import { MoreScreen } from '@/features/more/MoreScreen';
import { PayslipsScreen } from '@/features/payslips/PayslipsScreen';
import type { TabParamList } from './types';

const Tab = createBottomTabNavigator<TabParamList>();

const ICONS: Record<keyof TabParamList, [IconName, IconName]> = {
  Home: ['home', 'home-outline'],
  Leave: ['calendar', 'calendar-outline'],
  Payslips: ['document-text', 'document-text-outline'],
  More: ['grid', 'grid-outline'],
};

export function TabNavigator() {
  const { bottom } = useSafeAreaInsets();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary.dark,
        tabBarInactiveTintColor: colors.ink.soft,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.line, height: 68 + bottom, paddingTop: 6, paddingBottom: bottom + 6 },
        tabBarLabelStyle: { fontSize: 12, lineHeight: 18, fontWeight: '600' },
        tabBarIcon: ({ focused, color }) => <Icon name={ICONS[route.name][focused ? 0 : 1]} size={23} color={color} />,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Leave" component={LeaveScreen} />
      <Tab.Screen name="Payslips" component={PayslipsScreen} options={{ title: 'Pay slips' }} />
      <Tab.Screen name="More" component={MoreScreen} />
    </Tab.Navigator>
  );
}
