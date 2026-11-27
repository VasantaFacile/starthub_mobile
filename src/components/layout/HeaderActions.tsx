import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import { Modal, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, Avatar, Badge, Icon, IconName, ListRow } from '@/components/ui';
import { colors } from '@/core/theme/colors';
import { logout } from '@/features/auth/session';
import { useIsShielded } from '@/features/security/useIsShielded';
import { useAuth } from '@/features/auth/useAuth';
import { useNotifications } from '@/features/notifications/hooks';

/** Notification bell plus the avatar dropdown (Profile, Settings, Sign out). */
export function HeaderActions() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { top } = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const shielded = useIsShielded();
  const unread = useNotifications().data?.filter((n) => !n.read).length ?? 0;
  if (!user) return null;
  const go = (action: () => void) => () => {
    setOpen(false);
    action();
  };
  const items: { title: string; icon: IconName; onPress: () => void }[] = [
    { title: 'Profile', icon: 'person-outline', onPress: () => navigation.navigate('Profile') },
    { title: 'Settings', icon: 'settings-outline', onPress: () => navigation.navigate('Settings') },
    { title: 'Sign out', icon: 'log-out-outline', onPress: logout },
  ];

  return (
    <View className="flex-row items-center gap-3">
      <Pressable accessibilityRole="button" accessibilityLabel={`Notifications, ${unread} unread`} hitSlop={8} onPress={() => navigation.navigate('Notifications')}>
        <Icon name="notifications-outline" size={24} color={colors.ink.DEFAULT} />
        {unread > 0 && <View className="absolute right-0 top-0 h-2.5 w-2.5 rounded-full bg-danger" />}
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Account menu" onPress={() => setOpen(true)}>
        <Avatar name={user.name} size={40} />
      </Pressable>
      <Modal visible={open && !shielded} transparent animationType="fade" onRequestClose={() => setOpen(false)} statusBarTranslucent>
        <Pressable accessibilityLabel="Close menu" className="absolute inset-0 bg-black/20" onPress={() => setOpen(false)} />
        <View className="absolute right-3 w-64 rounded-2xl border border-line bg-surface px-4 py-2 shadow-lg" style={{ top: top + 60 }}>
          <View className="border-b border-line py-3">
            <AppText variant="subheading">{user.name}</AppText>
            <AppText variant="caption" className="mb-2">{user.email}</AppText>
            <Badge label={user.role === 'hr' ? 'HR' : user.role.toUpperCase()} tone="primary" />
          </View>
          {items.map((i) => <ListRow key={i.title} title={i.title} icon={i.icon} onPress={go(i.onPress)} />)}
        </View>
      </Modal>
    </View>
  );
}
