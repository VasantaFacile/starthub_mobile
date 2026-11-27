import { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

export function Card({ children, onPress, className = '', label }: { children: ReactNode; onPress?: () => void; className?: string; label?: string }) {
  const style = `rounded-2xl border border-line bg-surface p-4 ${className}`;
  if (!onPress) return <View className={style}>{children}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} className={`${style} active:opacity-70`}>
      {children}
    </Pressable>
  );
}
