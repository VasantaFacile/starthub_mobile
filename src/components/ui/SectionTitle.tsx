import { Pressable, View } from 'react-native';
import { AppText } from './Text';

export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View className="mb-3 mt-5 flex-row items-center justify-between">
      <AppText variant="heading">{title}</AppText>
      {action && (
        <Pressable accessibilityRole="button" hitSlop={12} onPress={onAction}>
          <AppText className="font-semibold text-primary-dark">{action}</AppText>
        </Pressable>
      )}
    </View>
  );
}
