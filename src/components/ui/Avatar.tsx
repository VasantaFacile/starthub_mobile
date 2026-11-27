import { View } from 'react-native';
import { initials } from '@/core/utils/format';
import { AppText } from './Text';

export function Avatar({ name, size = 44 }: { name: string; size?: number }) {
  return (
    <View className="items-center justify-center rounded-full bg-primary-soft" style={{ width: size, height: size }}>
      <AppText className="font-bold text-primary-dark" style={{ fontSize: size * 0.36 }}>{initials(name)}</AppText>
    </View>
  );
}
