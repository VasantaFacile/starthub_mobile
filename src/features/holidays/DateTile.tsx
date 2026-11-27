import { View } from 'react-native';
import { AppText } from '@/components/ui';
import { monthName } from '@/core/utils/date';

export function DateTile({ date }: { date: string }) {
  return (
    <View className="h-12 w-12 items-center justify-center rounded-xl bg-primary-soft">
      <AppText className="text-base font-bold leading-5 text-primary-dark">{Number(date.slice(8))}</AppText>
      <AppText className="text-xs text-primary-dark">{monthName(date)}</AppText>
    </View>
  );
}
