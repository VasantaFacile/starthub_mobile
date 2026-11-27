import { View } from 'react-native';
import { AppText, Card, SectionTitle } from '@/components/ui';
import { formatMoney, MASK } from '@/core/utils/format';
import type { SalaryBreakup } from './api';

export function SalaryBreakupCard({ data, visible }: { data: SalaryBreakup; visible: boolean }) {
  const money = (n: number) => (visible ? formatMoney(n) : MASK);
  const sections = [
    { title: 'Earnings', lines: data.earnings, total: data.gross },
    { title: 'Deductions', lines: data.deductions, total: data.totalDeductions },
  ];
  return (
    <>
      {sections.map((s) => (
        <View key={s.title}>
          <SectionTitle title={s.title} />
          <Card>
            {s.lines.map((l) => (
              <View key={l.label} className="flex-row justify-between py-2">
                <AppText variant="muted">{l.label}</AppText>
                <AppText>{money(l.amount)}</AppText>
              </View>
            ))}
            <View className="mt-1 flex-row justify-between border-t border-line pt-3">
              <AppText variant="subheading">Total</AppText>
              <AppText variant="subheading">{money(s.total)}</AppText>
            </View>
          </Card>
        </View>
      ))}
    </>
  );
}
