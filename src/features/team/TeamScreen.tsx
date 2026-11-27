import { useQuery } from '@tanstack/react-query';
import { View } from 'react-native';
import { ProtectedScreen } from '@/components/layout/ProtectedScreen';
import { AppText, Avatar, Badge, ListCard, ListRow, QueryView } from '@/components/ui';
import { http } from '@/core/api/client';
import { ENDPOINTS } from '@/core/api/endpoints';
import { useAuth } from '@/features/auth/useAuth';

interface Member { id: string; name: string; designation: string; status: 'in' | 'leave' | 'away' }
const STATUS = {
  in: { label: 'Checked in', tone: 'primary', box: 'bg-primary-soft' },
  leave: { label: 'On leave', tone: 'warning', box: 'bg-warning-soft' },
  away: { label: 'Not checked in', tone: 'neutral', box: 'bg-muted' },
} as const;

export function TeamScreen() {
  const { can } = useAuth();
  const query = useQuery({ queryKey: ['team'], queryFn: () => http.get<Member[]>(ENDPOINTS.team), enabled: can('team.view') });
  return (
    <ProtectedScreen title="Team today" back permission="team.view">
      <QueryView query={query} empty={{ title: 'No team members', icon: 'people-outline' }}>
        {(team) => (
          <>
            <View className="mb-4 flex-row gap-3">
              {(Object.keys(STATUS) as Member['status'][]).map((s) => (
                <View key={s} className={`flex-1 items-center rounded-2xl px-1 py-4 ${STATUS[s].box}`}>
                  <AppText className="text-3xl font-bold">{team.filter((m) => m.status === s).length}</AppText>
                  <AppText variant="caption" className="text-center">{STATUS[s].label}</AppText>
                </View>
              ))}
            </View>
            <ListCard data={team} keyOf={(m) => m.id} render={(m, divider) => (
              <ListRow divider={divider} left={<Avatar name={m.name} size={40} />} title={m.name} subtitle={m.designation} right={<Badge label={STATUS[m.status].label} tone={STATUS[m.status].tone} />} />
            )} />
          </>
        )}
      </QueryView>
    </ProtectedScreen>
  );
}
