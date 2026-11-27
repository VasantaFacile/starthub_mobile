import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { colors } from '@/core/theme/colors';
import { addDays, fromISO, monthName, todayISO, toISO } from '@/core/utils/date';
import { Icon } from './Icon';
import { AppText } from './Text';

interface Props {
  from: string | null;
  to: string | null;
  onChange: (from: string, to: string | null) => void;
  single?: boolean;
  /** Dates to highlight, e.g. holidays. */
  marked?: string[];
}

/** Month calendar with single-date or range selection. No native dependency. */
export function Calendar({ from, to, onChange, single, marked = [] }: Props) {
  const [month, setMonth] = useState(() => `${(from ?? todayISO()).slice(0, 7)}-01`);
  const first = fromISO(month);
  const count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const cells: (string | null)[] = [
    ...Array<null>(first.getDay()).fill(null),
    ...Array.from({ length: count }, (_, i) => addDays(month, i)),
  ];
  while (cells.length % 7) cells.push(null);
  const shift = (n: number) => setMonth(toISO(new Date(first.getFullYear(), first.getMonth() + n, 1)));
  const select = (d: string) => {
    if (single || !from || to || d < from) onChange(d, null);
    else onChange(from, d);
  };
  const arrow = (n: number, name: 'chevron-back' | 'chevron-forward', label: string) => (
    <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={12} onPress={() => shift(n)}>
      <Icon name={name} size={22} color={colors.ink.DEFAULT} />
    </Pressable>
  );

  return (
    <View className="mb-4 rounded-2xl border border-line bg-surface p-3">
      <View className="mb-2 flex-row items-center justify-between">
        {arrow(-1, 'chevron-back', 'Previous month')}
        <AppText variant="subheading">{monthName(month)} {first.getFullYear()}</AppText>
        {arrow(1, 'chevron-forward', 'Next month')}
      </View>
      <View className="flex-row">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
          <AppText key={i} variant="caption" className="flex-1 text-center">{d}</AppText>
        ))}
      </View>
      {Array.from({ length: cells.length / 7 }, (_, w) => (
        <View key={w} className="flex-row">
          {cells.slice(w * 7, w * 7 + 7).map((d, i) => {
            if (!d) return <View key={i} className="h-10 flex-1" />;
            const edge = d === from || d === to;
            const inside = !!from && !!to && d > from && d < to;
            const dim = i === 0 || i === 6;
            return (
              <Pressable key={d} accessibilityRole="button" accessibilityLabel={d} accessibilityState={{ selected: edge || inside }} onPress={() => select(d)} className="h-10 flex-1 items-center justify-center">
                <View className={`h-9 w-9 items-center justify-center rounded-full ${edge ? 'bg-primary' : inside ? 'bg-primary-soft' : marked.includes(d) ? 'bg-accent-soft' : ''}`}>
                  <AppText className={edge ? 'font-bold text-surface' : dim ? 'text-ink-faint' : d === todayISO() ? 'font-bold text-primary-dark' : ''}>
                    {Number(d.slice(8))}
                  </AppText>
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}
