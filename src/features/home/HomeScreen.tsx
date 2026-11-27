import { useNavigation } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { View } from 'react-native';
import { HeaderActions } from '@/components/layout/HeaderActions';
import { ProtectedScreen } from '@/components/layout/ProtectedScreen';
import { AppText, Button, Card, Icon, IconBubble, ListRow, QueryView, SectionTitle } from '@/components/ui';
import { http } from '@/core/api/client';
import { ENDPOINTS } from '@/core/api/endpoints';
import { colors } from '@/core/theme/colors';
import { formatDate, formatTime, fromISO, monthName, relativeDay, todayISO, weekday } from '@/core/utils/date';
import type { Announcement } from '@/features/announcements/AnnouncementsScreen';
import type { Attendance } from '@/features/attendance/hooks';
import { usePunch } from '@/features/attendance/hooks';
import { useAuth } from '@/features/auth/useAuth';
import { CelebrationList } from '@/features/celebrations/CelebrationList';
import type { Celebration } from '@/features/celebrations/hooks';
import { DateTile } from '@/features/holidays/DateTile';
import type { Holiday } from '@/features/holidays/hooks';
import { BalanceRow } from '@/features/leave/BalanceRow';
import type { LeaveBalance } from '@/features/leave/types';
import { Amount } from '@/features/payslips/Amount';
import type { PayslipSummary } from '@/features/payslips/api';
import { QuickActions } from './QuickActions';

interface Dashboard {
  balances: LeaveBalance[];
  latestPayslip: PayslipSummary | null;
  nextHoliday: Holiday | null;
  celebrations: Celebration[];
  pendingApprovals: number;
  attendance: Attendance | null;
  announcement: Announcement | null;
}

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

export function HomeScreen() {
  const navigation = useNavigation();
  const { user, can } = useAuth();
  const query = useQuery({ queryKey: ['dashboard'], queryFn: () => http.get<Dashboard>(ENDPOINTS.dashboard) });
  const punch = usePunch();
  if (!user) return null;

  return (
    <ProtectedScreen tab title={user.company} subtitle="Startup Hub" right={<HeaderActions />}>
      <QueryView query={query}>
        {(d) => (
          <>
            <View className="rounded-3xl bg-primary-dark p-5">
              <AppText className="text-primary-soft">{greeting()},</AppText>
              <AppText className="text-2xl font-bold text-surface">{user.name.split(' ')[0]} 👋</AppText>
              <AppText className="text-primary-soft">{weekday(todayISO())}, {formatDate(todayISO())}</AppText>
              <View className="mt-4 flex-row items-center justify-between rounded-2xl bg-surface p-3">
                <View className="flex-1">
                  <AppText variant="subheading">
                    {!d.attendance ? 'Not checked in' : d.attendance.checkOut ? 'Day complete' : 'Checked in'}
                  </AppText>
                  <AppText variant="caption">
                    {d.attendance ? `Since ${formatTime(d.attendance.checkIn)}` : 'Start your work day'}
                  </AppText>
                </View>
                {!d.attendance?.checkOut && (
                  <Button small title={d.attendance ? 'Check out' : 'Check in'} variant={d.attendance ? 'danger' : 'primary'} loading={punch.isPending} onPress={() => punch.mutate('Office')} />
                )}
              </View>
            </View>

            {can('requests.approve') && (
              <Card className="mt-4 border-warning-soft bg-warning-soft" onPress={() => navigation.navigate('Approvals')} label="Pending approvals">
                <View className="flex-row items-center gap-3">
                  <AppText className="text-3xl font-bold text-warning-dark">{d.pendingApprovals}</AppText>
                  <View className="flex-1">
                    <AppText variant="subheading">Pending approvals</AppText>
                    <AppText variant="caption">{d.pendingApprovals ? 'Tap to review' : 'You are all caught up'}</AppText>
                  </View>
                  <Icon name="chevron-forward" size={20} color={colors.warning.dark} />
                </View>
              </Card>
            )}

            <SectionTitle title="Quick actions" />
            <QuickActions />

            <SectionTitle title="Leave balance" action="History" onAction={() => navigation.navigate('Tabs', { screen: 'Leave' })} />
            <BalanceRow balances={d.balances} />
            <Button title="Apply Leave" icon="add" className="mt-3" onPress={() => navigation.navigate('ApplyLeave')} />

            {d.latestPayslip && (
              <>
                <SectionTitle title="Latest payslip" action="View all" onAction={() => navigation.navigate('Tabs', { screen: 'Payslips' })} />
                <Card>
                  <View className="flex-row items-center gap-3">
                    <IconBubble name="wallet-outline" />
                    <View className="flex-1">
                      <AppText variant="caption">{monthName(d.latestPayslip.month)} {fromISO(d.latestPayslip.month).getFullYear()} · Net pay</AppText>
                      <Amount value={d.latestPayslip.net} className="text-xl font-bold" />
                    </View>
                    <Button small variant="soft" title="View" onPress={() => navigation.navigate('PayslipDetail', { id: d.latestPayslip!.id })} />
                  </View>
                </Card>
              </>
            )}

            {d.nextHoliday && (
              <>
                <SectionTitle title="Next holiday" action="Calendar" onAction={() => navigation.navigate('Holidays')} />
                <View className="rounded-2xl border border-line bg-surface px-4">
                  <ListRow left={<DateTile date={d.nextHoliday.date} />} title={d.nextHoliday.name} subtitle={`${weekday(d.nextHoliday.date)} · ${relativeDay(d.nextHoliday.date)}`} />
                </View>
              </>
            )}

            <SectionTitle title="Today’s celebrations" action="Upcoming" onAction={() => navigation.navigate('Celebrations')} />
            {d.celebrations.length ? <CelebrationList items={d.celebrations} /> : <Card><AppText variant="muted">No celebrations today.</AppText></Card>}

            {d.announcement && (
              <>
                <SectionTitle title="Announcement" action="All" onAction={() => navigation.navigate('Announcements')} />
                <Card>
                  <AppText variant="subheading">{d.announcement.title}</AppText>
                  <AppText variant="muted" className="mt-1">{d.announcement.body}</AppText>
                </Card>
              </>
            )}
          </>
        )}
      </QueryView>
    </ProtectedScreen>
  );
}
