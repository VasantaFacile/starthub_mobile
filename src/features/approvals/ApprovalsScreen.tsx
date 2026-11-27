import { useMutation, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { View } from 'react-native';
import { ProtectedScreen } from '@/components/layout/ProtectedScreen';
import { AppText, Avatar, Badge, Button, Card, Chips, EmptyState, Input, QueryView, Sheet, toast } from '@/components/ui';
import { formatRange } from '@/core/utils/date';
import { capitalize, formatMoney } from '@/core/utils/format';
import { useAuth } from '@/features/auth/useAuth';
import { Approval, approvalsApi, Decision } from './api';

export function ApprovalsScreen() {
  const { can } = useAuth();
  const query = useQuery({ queryKey: ['approvals'], queryFn: approvalsApi.list, enabled: can('requests.approve') });
  const [filter, setFilter] = useState<'all' | Approval['kind']>('all');
  const [rejecting, setRejecting] = useState<Approval | null>(null);
  const [comment, setComment] = useState('');
  const decide = useMutation({
    mutationFn: approvalsApi.decide,
    onSuccess: (_, v) => {
      toast.success(`Request ${v.decision}`);
      setRejecting(null);
      setComment('');
    },
    onError: (e) => toast.error(approvalsApi.message(e)),
  });
  const busy = (id: string, decision: Decision) => decide.isPending && decide.variables.id === id && decide.variables.decision === decision;

  return (
    <>
      <ProtectedScreen title="Approvals" back permission="requests.approve">
        <Chips options={[{ value: 'all', label: 'All' }, { value: 'leave', label: 'Leave' }, { value: 'expense', label: 'Expenses' }]} value={filter} onChange={setFilter} />
        <QueryView query={query}>
          {(data) => {
            const rows = data.filter((a) => filter === 'all' || a.kind === filter);
            if (!rows.length) return <EmptyState icon="checkmark-done-outline" title="All caught up" message="No requests are waiting for you." />;
            return (
              <View className="gap-3">
                {rows.map((a) => (
                  <Card key={a.id}>
                    <View className="flex-row items-center gap-3">
                      <Avatar name={a.employee} size={40} />
                      <View className="flex-1">
                        <AppText variant="subheading">{a.employee}</AppText>
                        <AppText variant="caption">{capitalize(a.title)}</AppText>
                      </View>
                      <Badge label={a.kind === 'leave' ? `${a.days} day(s)` : formatMoney(a.amount ?? 0)} tone={a.kind === 'leave' ? 'info' : 'accent'} />
                    </View>
                    <AppText className="mt-3 font-semibold">{formatRange(a.from, a.to)}</AppText>
                    <AppText variant="muted">{a.note}</AppText>
                    <View className="mt-3 flex-row gap-3">
                      <Button className="flex-1" small variant="danger" title="Reject" disabled={decide.isPending} onPress={() => setRejecting(a)} />
                      <Button className="flex-1" small title="Approve" icon="checkmark" disabled={decide.isPending} loading={busy(a.id, 'approved')} onPress={() => decide.mutate({ id: a.id, decision: 'approved' })} />
                    </View>
                  </Card>
                ))}
              </View>
            );
          }}
        </QueryView>
      </ProtectedScreen>
      <Sheet visible={!!rejecting} title="Reject request" onClose={() => setRejecting(null)}>
        <Input label={`Reason for ${rejecting?.employee ?? ''}`} value={comment} onChangeText={setComment} multiline placeholder="Add a short reason" />
        <Button title="Confirm rejection" variant="danger" disabled={!comment.trim()} loading={decide.isPending} onPress={() => rejecting && decide.mutate({ id: rejecting.id, decision: 'rejected', comment: comment.trim() })} />
      </Sheet>
    </>
  );
}
