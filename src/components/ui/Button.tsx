import { ActivityIndicator, Pressable, View } from 'react-native';
import { colors } from '@/core/theme/colors';
import { Icon, IconName } from './Icon';
import { AppText } from './Text';

const styles = {
  primary: { box: 'bg-primary', text: 'text-surface', color: colors.surface },
  outline: { box: 'border border-line bg-surface', text: 'text-ink', color: colors.ink.DEFAULT },
  soft: { box: 'bg-primary-soft', text: 'text-primary-dark', color: colors.primary.dark },
  danger: { box: 'bg-danger-soft', text: 'text-danger-dark', color: colors.danger.dark },
} as const;

interface Props {
  title: string;
  onPress: () => void;
  variant?: keyof typeof styles;
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  small?: boolean;
  className?: string;
}

export function Button({ title, onPress, variant = 'primary', icon, loading, disabled, small, className = '' }: Props) {
  const s = styles[variant];
  const blocked = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!blocked, busy: !!loading }}
      disabled={blocked}
      onPress={onPress}
      className={`flex-row items-center justify-center rounded-xl active:opacity-80 ${small ? 'min-h-10 px-3' : 'min-h-12 px-4'} ${s.box} ${blocked ? 'opacity-50' : ''} ${className}`}
    >
      {loading ? (
        <ActivityIndicator color={s.color} />
      ) : (
        <>
          {icon && <View className="mr-2"><Icon name={icon} size={18} color={s.color} /></View>}
          <AppText className={`font-semibold ${s.text}`}>{title}</AppText>
        </>
      )}
    </Pressable>
  );
}
