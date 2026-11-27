import { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { colors, Tone } from '@/core/theme/colors';
import { Icon, IconBubble, IconName } from './Icon';
import { AppText } from './Text';

interface Props {
  title: string;
  subtitle?: string;
  icon?: IconName;
  tone?: Tone;
  left?: ReactNode;
  right?: ReactNode;
  onPress?: () => void;
  divider?: boolean;
}

export function ListRow({ title, subtitle, icon, tone, left, right, onPress, divider }: Props) {
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      disabled={!onPress}
      onPress={onPress}
      className={`min-h-14 flex-row items-center py-3 active:opacity-60 ${divider ? 'border-t border-line' : ''}`}
    >
      {(left || icon) && <View className="mr-3">{left ?? <IconBubble name={icon!} tone={tone} size={40} />}</View>}
      <View className="mr-2 flex-1">
        <AppText variant="subheading" numberOfLines={1}>{title}</AppText>
        {!!subtitle && <AppText variant="caption" numberOfLines={2}>{subtitle}</AppText>}
      </View>
      {right ?? (onPress && <Icon name="chevron-forward" size={18} color={colors.ink.faint} />)}
    </Pressable>
  );
}

/** A card containing rows, with dividers added automatically. */
export function ListCard<T>({ data, keyOf, render }: { data: T[]; keyOf: (item: T) => string; render: (item: T, divider: boolean) => ReactNode }) {
  return (
    <View className="rounded-2xl border border-line bg-surface px-4">
      {data.map((item, i) => <View key={keyOf(item)}>{render(item, i > 0)}</View>)}
    </View>
  );
}
