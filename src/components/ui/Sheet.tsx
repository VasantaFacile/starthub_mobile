import { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/core/theme/colors';
import { useIsShielded } from '@/features/security/useIsShielded';
import { Icon } from './Icon';
import { AppText } from './Text';
import { ToastHost } from './Toast';

/** Bottom sheet built on the core Modal. */
export function Sheet({ visible, onClose, title, children }: { visible: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const { bottom } = useSafeAreaInsets();
  const shielded = useIsShielded();
  return (
    <Modal visible={visible && !shielded} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView behavior="padding" className="flex-1 justify-end">
        <Pressable accessibilityLabel="Close" onPress={onClose} className="absolute inset-0 bg-black/40" />
        <View className="max-h-[85%] rounded-t-3xl bg-surface px-5 pt-3" style={{ paddingBottom: bottom + 16 }}>
          <View className="mb-3 h-1.5 w-10 self-center rounded-full bg-line" />
          <View className="mb-4 flex-row items-center justify-between">
            <AppText variant="heading">{title}</AppText>
            <Pressable accessibilityRole="button" accessibilityLabel="Close sheet" hitSlop={12} onPress={onClose}>
              <Icon name="close" size={24} color={colors.ink.soft} />
            </Pressable>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled">{children}</ScrollView>
        </View>
        <ToastHost />
      </KeyboardAvoidingView>
    </Modal>
  );
}
