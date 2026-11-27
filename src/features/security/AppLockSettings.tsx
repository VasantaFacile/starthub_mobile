import { useNavigation } from '@react-navigation/native';
import { Switch, View } from 'react-native';
import { AppText, Chips, ListRow, SectionTitle, toast } from '@/components/ui';
import { useAppSelector } from '@/core/store/hooks';
import { colors } from '@/core/theme/colors';
import { useAuth } from '@/features/auth/useAuth';
import { biometricsAvailable, promptBiometric, updateLock } from './lockService';
import { AUTO_LOCK_OPTIONS, isPinRequired } from './policy';

export function AppLockSettings() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const config = useAppSelector((s) => s.security.config);
  if (!user || !config) return null;
  const fail = () => toast.error('Could not save. Please try again.');

  const setBiometric = async (on: boolean) => {
    if (on) {
      if (!(await biometricsAvailable())) return toast.error('Set up fingerprint or face unlock on this phone first.');
      if (!(await promptBiometric('Enable biometric unlock'))) return;
    }
    await updateLock({ biometric: on }).catch(fail);
  };

  return (
    <>
      <SectionTitle title="App lock" />
      <View className="rounded-2xl border border-line bg-surface px-4">
        <ListRow icon="keypad-outline" title={config.hasPin ? 'Change PIN' : 'Set up PIN'} subtitle={config.hasPin ? 'App lock is on' : 'App lock is off'} onPress={() => navigation.navigate('ManagePin', { mode: 'set' })} />
        {config.hasPin && (
          <ListRow divider icon="finger-print" title="Biometric unlock" subtitle="Fingerprint or face" right={
            <Switch accessibilityLabel="Biometric unlock" value={config.biometric} onValueChange={setBiometric} trackColor={{ true: colors.primary.DEFAULT, false: colors.line }} thumbColor={colors.surface} />
          } />
        )}
        {config.hasPin && !isPinRequired(user.role) && (
          <ListRow divider icon="lock-open-outline" tone="danger" title="Turn off app lock" onPress={() => navigation.navigate('ManagePin', { mode: 'remove' })} />
        )}
      </View>
      {config.hasPin && (
        <>
          <AppText className="mb-2 mt-4 font-semibold">Lock after leaving the app</AppText>
          <Chips options={AUTO_LOCK_OPTIONS} value={String(config.autoLockSec) as (typeof AUTO_LOCK_OPTIONS)[number]['value']} onChange={(v) => void updateLock({ autoLockSec: Number(v) }).catch(fail)} />
        </>
      )}
    </>
  );
}
