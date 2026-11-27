import { useNavigation } from '@react-navigation/native';
import { ReactNode } from 'react';
import { KeyboardAvoidingView, Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, Icon } from '@/components/ui';
import { colors } from '@/core/theme/colors';

export interface ScreenProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  back?: boolean;
  /** Tab screens already sit above the tab bar, so they skip the bottom inset. */
  tab?: boolean;
  left?: ReactNode;
  right?: ReactNode;
  footer?: ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
}

/** Separate component so screens without a back button also work outside the navigator. */
function BackButton() {
  const navigation = useNavigation();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Go back" hitSlop={12} onPress={() => navigation.goBack()} className="mr-3">
      <Icon name="arrow-back" size={24} color={colors.ink.DEFAULT} />
    </Pressable>
  );
}

export function Screen({ children, title, subtitle, back, tab, left, right, footer, refreshing = false, onRefresh }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const bottom = tab ? 0 : insets.bottom;
  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1 bg-canvas" style={{ paddingTop: insets.top }}>
      {!!title && (
        <View className="min-h-16 flex-row items-center border-b border-line bg-surface px-4 py-2">
          {back && <BackButton />}
          {left && <View className="mr-3">{left}</View>}
          <View className="flex-1">
            <AppText variant="heading" numberOfLines={1}>{title}</AppText>
            {!!subtitle && <AppText variant="caption" numberOfLines={1}>{subtitle}</AppText>}
          </View>
          {right}
        </View>
      )}
      <ScrollView
        className="flex-1"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 16, paddingBottom: 24 + (footer ? 0 : bottom), width: '100%', maxWidth: 640, alignSelf: 'center' }}
        refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary.DEFAULT]} tintColor={colors.primary.DEFAULT} /> : undefined}
      >
        {children}
      </ScrollView>
      {footer && <View className="border-t border-line bg-surface px-4 pt-3" style={{ paddingBottom: 12 + bottom }}>{footer}</View>}
    </KeyboardAvoidingView>
  );
}
