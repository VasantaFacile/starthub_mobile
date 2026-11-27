import { useEffect, useSyncExternalStore } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from './Text';

interface ToastData { id: number; message: string; error: boolean }
let current: ToastData | null = null;
const listeners = new Set<() => void>();
const emit = (next: ToastData | null) => {
  current = next;
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

export const toast = {
  success: (message: string) => emit({ id: Date.now(), message, error: false }),
  error: (message: string) => emit({ id: Date.now(), message, error: true }),
};

export function ToastHost() {
  const data = useSyncExternalStore(subscribe, () => current, () => current);
  const { top } = useSafeAreaInsets();
  useEffect(() => {
    if (!data) return;
    const timer = setTimeout(() => emit(null), 3000);
    return () => clearTimeout(timer);
  }, [data]);
  if (!data) return null;
  return (
    <View pointerEvents="none" accessibilityLiveRegion="polite" className="absolute left-4 right-4 z-50" style={{ top: top + 8 }}>
      <View className={`rounded-xl px-4 py-3 ${data.error ? 'bg-danger-dark' : 'bg-ink'}`}>
        <AppText className="text-center font-semibold text-surface">{data.message}</AppText>
      </View>
    </View>
  );
}
