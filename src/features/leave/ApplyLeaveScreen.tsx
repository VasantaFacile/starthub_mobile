import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import { Switch, View } from 'react-native';
import { ProtectedScreen } from '@/components/layout/ProtectedScreen';
import { AppText, Button, Calendar, Card, Chips, Input, ListRow, toast } from '@/components/ui';
import { colors } from '@/core/theme/colors';
import { formatRange, workingDays } from '@/core/utils/date';
import { capitalize } from '@/core/utils/format';
import { useHolidays } from '@/features/holidays/hooks';
import { useApplyLeave, useLeaveBalance } from './hooks';
import type { LeaveType } from './types';

const TYPES = (['casual', 'sick', 'earned'] as const).map((v) => ({ value: v, label: capitalize(v) }));

export function ApplyLeaveScreen() {
  const navigation = useNavigation();
  const apply = useApplyLeave();
  const holidays = useHolidays().data?.map((h) => h.date) ?? [];
  const balances = useLeaveBalance().data;
  const [type, setType] = useState<LeaveType>('casual');
  const [from, setFrom] = useState<string | null>(null);
  const [to, setTo] = useState<string | null>(null);
  const [halfDay, setHalfDay] = useState(false);
  const [reason, setReason] = useState('');

  const end = halfDay ? from : (to ?? from);
  const working = from && end ? workingDays(from, end, holidays) : 0;
  const days = halfDay && working ? 0.5 : working;
  const available = balances?.find((b) => b.type === type)?.available;
  const over = available !== undefined && days > available;

  const submit = () => {
    if (!from || !end) return;
    apply.mutate(
      { type, from, to: end, halfDay, reason: reason.trim() },
      {
        onSuccess: () => {
          toast.success('Leave request submitted');
          navigation.goBack();
        },
      },
    );
  };

  return (
    <ProtectedScreen
      title="Apply Leave"
      back
      footer={<Button title="Submit request" onPress={submit} loading={apply.isPending} disabled={!days || over || !reason.trim()} />}
    >
      <AppText className="mb-2 font-semibold">Leave type</AppText>
      <Chips options={TYPES} value={type} onChange={setType} />
      <AppText className="mb-2 font-semibold">{halfDay ? 'Select date' : 'Select start and end date'}</AppText>
      <Calendar from={from} to={halfDay ? null : to} single={halfDay} marked={holidays} onChange={(f, t) => { setFrom(f); setTo(t); }} />
      <View className="mb-4 rounded-2xl border border-line bg-surface px-4">
        <ListRow
          title="Half day"
          right={<Switch accessibilityLabel="Half day" value={halfDay} onValueChange={setHalfDay} trackColor={{ true: colors.primary.DEFAULT, false: colors.line }} thumbColor={colors.surface} />}
        />
      </View>
      <Card className={`mb-4 ${over ? 'border-danger bg-danger-soft' : 'bg-primary-faint'}`}>
        <AppText variant="subheading">
          {from && end ? `${formatRange(from, end)} · ${days} working day(s)` : 'No dates selected'}
        </AppText>
        <AppText variant="caption">
          {over ? 'Not enough balance. ' : ''}{available ?? '–'} {type} day(s) available. Weekends and holidays are not counted.
        </AppText>
      </Card>
      <Input label="Reason" value={reason} onChangeText={setReason} multiline maxLength={250} placeholder="Tell your manager why" />
    </ProtectedScreen>
  );
}
