import { useNavigation } from '@react-navigation/native';
import { Pressable, View } from 'react-native';
import { AppText, IconBubble } from '@/components/ui';
import type { Role } from '@/core/types';
import { useAuth } from '@/features/auth/useAuth';
import { Action, ACTIONS } from './actions';

/** Four shortcuts per role, most frequent first. Apply Leave has its own button. */
const BY_ROLE: Record<Role, (keyof typeof ACTIONS)[]> = {
  employee: ['attendance', 'expenses', 'directory', 'holidays'],
  manager: ['approvals', 'team', 'attendance', 'expenses'],
  hr: ['approvals', 'team', 'announce', 'attendance'],
  admin: ['approvals', 'employees', 'announce', 'team'],
};

export function QuickActions() {
  const navigation = useNavigation();
  const { user } = useAuth();
  if (!user) return null;
  return (
    <View className="flex-row rounded-2xl border border-line bg-surface py-4">
      {BY_ROLE[user.role].map((key) => {
        const a: Action = ACTIONS[key];
        return (
          <Pressable key={key} accessibilityRole="button" onPress={() => navigation.navigate(a.route)} className="flex-1 items-center active:opacity-60">
            <IconBubble name={a.icon} tone={a.tone} size={52} />
            <AppText variant="caption" className="mt-2 text-center font-semibold text-ink" numberOfLines={1}>{a.title}</AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
