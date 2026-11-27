import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import { View } from 'react-native';
import { HeaderActions } from '@/components/layout/HeaderActions';
import { ProtectedScreen } from '@/components/layout/ProtectedScreen';
import { AppText, Button, Card, Chips, EmptyState, QueryView, SectionTitle, Sheet, StatusBadge } from '@/components/ui';
import type { RequestStatus } from '@/core/types';
import { formatDate, formatRange } from '@/core/utils/date';
import { capitalize } from '@/core/utils/format';
import { BalanceRow } from './BalanceRow';
import { useCancelLeave, useLeaveBalance, useLeaves } from './hooks';
import type { LeaveRequest } from './types';

const FILTERS = (['all', 'pending', 'approved', 'rejected', 'cancelled'] as const).map((v) => ({ value: v, label: capitalize(v) }));

export function LeaveScreen() {
  const navigation = useNavigation();
  const balance = useLeaveBalance();
  const leaves = useLeaves();
  const cancel = useCancelLeave();
  const [filter, setFilter] = useState<RequestStatus | 'all'>('all');
  const [selected, setSelected] = useState<LeaveRequest | null>(null);

  return (
    <>
      <ProtectedScreen tab title="Leave" right={<HeaderActions />} footer={<Button title="Apply Leave" icon="add" onPress={() => navigation.navigate('ApplyLeave')} />}>
        <QueryView query={balance}>{(data) => <BalanceRow balances={data} />}</QueryView>
        <SectionTitle title="My requests" />
        <Chips options={FILTERS} value={filter} onChange={setFilter} />
        <QueryView query={leaves}>
          {(data) => {
            const rows = data.filter((l) => filter === 'all' || l.status === filter);
            if (!rows.length) return <EmptyState icon="calendar-outline" title="No leave requests" />;
            return (
              <View className="gap-3">
                {rows.map((l) => (
                  <Card key={l.id} onPress={() => setSelected(l)} label={`${l.type} leave ${l.status}`}>
                    <View className="flex-row items-start justify-between">
                      <View className="flex-1">
                        <AppText variant="subheading">{formatRange(l.from, l.to)}</AppText>
                        <AppText variant="caption">{capitalize(l.type)} · {l.days} day{l.days === 1 ? '' : 's'}</AppText>
                      </View>
                      <StatusBadge status={l.status} />
                    </View>
                    <AppText variant="muted" className="mt-2" numberOfLines={1}>{l.reason}</AppText>
                  </Card>
                ))}
              </View>
            );
          }}
        </QueryView>
      </ProtectedScreen>
      <Sheet visible={!!selected} title="Leave details" onClose={() => setSelected(null)}>
        {selected && (
          <View className="gap-2">
            <StatusBadge status={selected.status} />
            <AppText variant="subheading">{capitalize(selected.type)} leave · {selected.days} day(s)</AppText>
            <AppText>{formatDate(selected.from)} to {formatDate(selected.to)}</AppText>
            <AppText variant="muted">{selected.reason}</AppText>
            <AppText variant="caption">Applied on {formatDate(selected.appliedOn)}</AppText>
            {!!selected.comment && <AppText>Comment: {selected.comment}</AppText>}
            {selected.status === 'pending' && (
              <Button title="Cancel request" variant="danger" className="mt-3" loading={cancel.isPending} onPress={() => cancel.mutate(selected.id, { onSuccess: () => setSelected(null) })} />
            )}
          </View>
        )}
      </Sheet>
    </>
  );
}
