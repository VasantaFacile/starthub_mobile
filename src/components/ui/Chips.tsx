import { Pressable, View } from 'react-native';
import { AppText } from './Text';

interface Props<T extends string> {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

export function Chips<T extends string>({ options, value, onChange }: Props<T>) {
  return (
    <View className="mb-4 flex-row flex-wrap gap-2">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(o.value)}
            className={`min-h-10 justify-center rounded-full border px-4 ${on ? 'border-primary bg-primary' : 'border-line bg-surface'}`}
          >
            <AppText className={`font-semibold ${on ? 'text-surface' : 'text-ink-soft'}`}>{o.label}</AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
