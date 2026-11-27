import { View } from 'react-native';
import { AppText } from '@/components/ui';
import { capitalize } from '@/core/utils/format';
import type { LeaveBalance, LeaveType } from './types';

const style: Record<LeaveType, [string, string]> = {
  casual: ['bg-info-soft', 'text-info-dark'],
  sick: ['bg-warning-soft', 'text-warning-dark'],
  earned: ['bg-accent-soft', 'text-accent-dark'],
};

export function BalanceRow({ balances }: { balances: LeaveBalance[] }) {
  return (
    <View className="flex-row gap-3">
      {balances.map((b) => (
        <View key={b.type} className={`flex-1 items-center rounded-2xl py-4 ${style[b.type][0]}`}>
          <AppText className={`text-3xl font-bold ${style[b.type][1]}`}>{b.available}</AppText>
          <AppText className="mt-1 font-semibold">{capitalize(b.type)}</AppText>
          <AppText variant="caption">of {b.total} days</AppText>
        </View>
      ))}
    </View>
  );
}
