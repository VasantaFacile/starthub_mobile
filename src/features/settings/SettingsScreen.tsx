import { useNavigation } from '@react-navigation/native';
import { Switch, View } from 'react-native';
import { ProtectedScreen } from '@/components/layout/ProtectedScreen';
import { AppText, Button, ListRow, SectionTitle } from '@/components/ui';
import { API_CONFIG } from '@/core/api/config';
import { useAppDispatch, useAppSelector } from '@/core/store/hooks';
import { colors } from '@/core/theme/colors';
import { logout } from '@/features/auth/session';
import { AppLockSettings } from '@/features/security/AppLockSettings';
import { Settings, updateSettings } from './settingsSlice';

export function SettingsScreen() {
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const settings = useAppSelector((s) => s.settings);
  const set = (change: Partial<Settings>) => dispatch(updateSettings(settings, change));

  const toggle = (value: boolean, onChange: (v: boolean) => void, label: string) => (
    <Switch accessibilityLabel={label} value={value} onValueChange={onChange} trackColor={{ true: colors.primary.DEFAULT, false: colors.line }} thumbColor={colors.surface} />
  );

  return (
    <ProtectedScreen title="Settings" back>
      <AppLockSettings />
      <SectionTitle title="Privacy & security" />
      <View className="rounded-2xl border border-line bg-surface px-4">
        <ListRow icon="eye-off-outline" title="Hide salary amounts" subtitle="Tap an amount to reveal it" right={toggle(settings.hideAmounts, (v) => set({ hideAmounts: v }), 'Hide salary amounts')} />
        <ListRow divider icon="shield-outline" title="Hide in recent apps" subtitle="On Android this also blocks screenshots" right={toggle(settings.privacyScreen, (v) => set({ privacyScreen: v }), 'Hide in recent apps')} />
        <ListRow divider icon="key-outline" title="Change password" onPress={() => navigation.navigate('ChangePassword')} />
      </View>
      <SectionTitle title="Notifications" />
      <View className="rounded-2xl border border-line bg-surface px-4">
        <ListRow icon="notifications-outline" title="Push notifications" subtitle="Preference only until push is connected" right={toggle(settings.pushNotifications, (v) => set({ pushNotifications: v }), 'Push notifications')} />
      </View>
      <Button title="Sign out" variant="danger" icon="log-out-outline" onPress={logout} className="mt-6" />
      <AppText variant="caption" className="mt-4 text-center">Version 1.0.0 · {API_CONFIG.useMock ? 'Dummy data' : API_CONFIG.baseURL}</AppText>
    </ProtectedScreen>
  );
}
