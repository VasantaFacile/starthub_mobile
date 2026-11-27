import { Pressable, View } from 'react-native';
import { colors } from '@/core/theme/colors';
import { Icon, IconName } from './Icon';
import { AppText } from './Text';

interface Props {
  value: string;
  length: number;
  onChange: (value: string) => void;
  disabled?: boolean;
  error?: string;
  /** Optional button in the bottom-left corner, e.g. biometrics. */
  extra?: { icon: IconName; label: string; onPress: () => void };
}

/** Number pad with progress dots. Avoids the system keyboard for PIN entry. */
export function PinPad({ value, length, onChange, disabled, error, extra }: Props) {
  const key = (label: string, content: React.ReactNode, onPress?: () => void) => (
    <Pressable
      key={label}
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled || !onPress}
      onPress={onPress}
      className={`h-16 w-20 items-center justify-center rounded-2xl active:bg-primary-soft ${onPress ? 'border border-line bg-surface' : ''} ${disabled ? 'opacity-50' : ''}`}
    >
      {content}
    </Pressable>
  );
  const digit = (d: string) =>
    key(`Digit ${d}`, <AppText className="text-2xl font-semibold">{d}</AppText>, () => value.length < length && onChange(value + d));

  return (
    <View className="items-center">
      <View accessible accessibilityLabel={`${value.length} of ${length} digits entered`} className="flex-row gap-4">
        {Array.from({ length }, (_, i) => (
          <View key={i} className={`h-4 w-4 rounded-full border-2 ${error ? 'border-danger' : 'border-primary'} ${i < value.length ? 'bg-primary' : ''}`} />
        ))}
      </View>
      <View accessibilityLiveRegion="polite" className="min-h-12 justify-center">
        {!!error && <AppText className="text-center font-semibold text-danger-dark">{error}</AppText>}
      </View>
      <View className="gap-3">
        {['123', '456', '789'].map((row) => (
          <View key={row} className="flex-row gap-3">{row.split('').map(digit)}</View>
        ))}
        <View className="flex-row gap-3">
          {extra
            ? key(extra.label, <Icon name={extra.icon} size={28} color={colors.primary.DEFAULT} />, extra.onPress)
            : <View className="h-16 w-20" />}
          {digit('0')}
          {key('Delete', <Icon name="backspace-outline" size={26} color={colors.ink.DEFAULT} />, () => onChange(value.slice(0, -1)))}
        </View>
      </View>
    </View>
  );
}
