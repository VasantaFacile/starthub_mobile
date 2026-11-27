import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { AppText, Icon } from '@/components/ui';
import { useAppSelector } from '@/core/store/hooks';
import { colors } from '@/core/theme/colors';
import { formatMoney, MASK } from '@/core/utils/format';

/** Salary figure that stays hidden until tapped (controlled by Settings). */
export function Amount({ value, className = 'text-2xl font-bold' }: { value: number; className?: string }) {
  const hide = useAppSelector((s) => s.settings.hideAmounts);
  const [revealed, setRevealed] = useState(false);
  const visible = !hide || revealed;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={visible ? formatMoney(value) : 'Show amount'} disabled={!hide} hitSlop={8} onPress={() => setRevealed((r) => !r)}>
      <View className="flex-row items-center gap-2">
        <AppText className={className}>{visible ? formatMoney(value) : MASK}</AppText>
        {hide && <Icon name={revealed ? 'eye-off-outline' : 'eye-outline'} size={18} color={colors.ink.soft} />}
      </View>
    </Pressable>
  );
}
