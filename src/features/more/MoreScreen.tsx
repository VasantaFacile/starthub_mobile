import { useNavigation } from '@react-navigation/native';
import { View } from 'react-native';
import { HeaderActions } from '@/components/layout/HeaderActions';
import { ProtectedScreen } from '@/components/layout/ProtectedScreen';
import { Avatar, Button, Card, ListCard, ListRow, SectionTitle } from '@/components/ui';
import { logout } from '@/features/auth/session';
import { useAuth } from '@/features/auth/useAuth';
import { Action, ACTIONS } from '@/features/home/actions';

const SECTIONS: { title: string; items: Action[] }[] = [
  { title: 'Management', items: [ACTIONS.approvals, ACTIONS.team, ACTIONS.employees] },
  { title: 'My work', items: [ACTIONS.attendance, ACTIONS.expenses, ACTIONS.employment] },
  { title: 'Company', items: [ACTIONS.directory, ACTIONS.holidays, ACTIONS.celebrations, ACTIONS.announcements] },
];

export function MoreScreen() {
  const navigation = useNavigation();
  const { user, can } = useAuth();
  if (!user) return null;
  return (
    <ProtectedScreen tab title="More" right={<HeaderActions />}>
      <Card onPress={() => navigation.navigate('Profile')} label="Open my profile">
        <View className="-my-3">
          <ListRow left={<Avatar name={user.name} size={52} />} title={user.name} subtitle={`${user.designation}\n${user.email}`} />
        </View>
      </Card>
      {SECTIONS.map((s) => {
        const items = s.items.filter((i) => !i.permission || can(i.permission));
        if (!items.length) return null;
        return (
          <View key={s.title}>
            <SectionTitle title={s.title} />
            <ListCard data={items} keyOf={(i) => i.title} render={(i, divider) => (
              <ListRow divider={divider} icon={i.icon} tone={i.tone} title={i.title} subtitle={i.subtitle} onPress={() => navigation.navigate(i.route)} />
            )} />
          </View>
        );
      })}
      <SectionTitle title="Account" />
      <View className="rounded-2xl border border-line bg-surface px-4">
        <ListRow icon="settings-outline" title="Settings" onPress={() => navigation.navigate('Settings')} />
      </View>
      <Button title="Sign out" variant="danger" icon="log-out-outline" onPress={logout} className="mt-4" />
    </ProtectedScreen>
  );
}
