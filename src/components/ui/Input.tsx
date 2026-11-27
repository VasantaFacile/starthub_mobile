import { useState } from 'react';
import { Pressable, TextInput, TextInputProps, View } from 'react-native';
import { colors } from '@/core/theme/colors';
import { Icon, IconName } from './Icon';
import { AppText } from './Text';

interface Props extends TextInputProps {
  label: string;
  icon?: IconName;
  error?: string;
}

export function Input({ label, icon, error, secureTextEntry, multiline, editable = true, ...props }: Props) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);
  return (
    <View className="mb-4">
      <AppText className="mb-1.5 font-semibold">{label}</AppText>
      <View
        className={`flex-row rounded-xl border px-3 ${multiline ? 'items-start' : 'items-center'} ${error ? 'border-danger' : focused ? 'border-primary' : 'border-line'} ${editable ? 'bg-surface' : 'bg-muted'}`}
      >
        {icon && <View className="mr-2"><Icon name={icon} size={18} color={colors.ink.faint} /></View>}
        <TextInput
          accessibilityLabel={label}
          className={`flex-1 text-base text-ink ${multiline ? 'min-h-24 py-3' : 'h-12'}`}
          style={multiline ? { textAlignVertical: 'top' } : undefined}
          placeholderTextColor={colors.ink.faint}
          secureTextEntry={secureTextEntry && hidden}
          multiline={multiline}
          editable={editable}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          {...props}
        />
        {secureTextEntry && (
          <Pressable accessibilityRole="button" accessibilityLabel={hidden ? 'Show password' : 'Hide password'} hitSlop={12} onPress={() => setHidden((h) => !h)}>
            <Icon name={hidden ? 'eye-outline' : 'eye-off-outline'} size={20} color={colors.ink.soft} />
          </Pressable>
        )}
      </View>
      {!!error && <AppText variant="caption" className="mt-1 text-danger-dark">{error}</AppText>}
    </View>
  );
}
