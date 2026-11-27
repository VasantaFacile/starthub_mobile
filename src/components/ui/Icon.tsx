import { Ionicons } from '@expo/vector-icons';
import { ComponentProps } from 'react';
import { View } from 'react-native';
import { colors, Tone } from '@/core/theme/colors';

export type IconName = ComponentProps<typeof Ionicons>['name'];
export const Icon = Ionicons;

const bg: Record<Tone, string> = {
  primary: 'bg-primary-soft', danger: 'bg-danger-soft', warning: 'bg-warning-soft', info: 'bg-info-soft', accent: 'bg-accent-soft',
};

export function IconBubble({ name, tone = 'primary', size = 44 }: { name: IconName; tone?: Tone; size?: number }) {
  return (
    <View className={`items-center justify-center rounded-2xl ${bg[tone]}`} style={{ width: size, height: size }}>
      <Ionicons name={name} size={size * 0.48} color={colors[tone].DEFAULT} />
    </View>
  );
}
