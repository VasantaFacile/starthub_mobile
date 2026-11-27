import { useState } from 'react';
import { View } from 'react-native';
import { Screen } from '@/components/layout/Screen';
import { AppText, Button, IconBubble, toast } from '@/components/ui';
import { logout } from '@/features/auth/session';
import { useAuth } from '@/features/auth/useAuth';
import { biometricsAvailable, createPin, promptBiometric, skipPin } from './lockService';
import { NewPinForm } from './NewPinForm';
import { isPinRequired } from './policy';

/** Shown after sign in until a PIN exists (employees may skip). */
export function PinSetupScreen() {
  const { user } = useAuth();
  const [pin, setPin] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  if (!user) return null;
  const required = isPinRequired(user.role);

  const finish = async (value: string, biometric: boolean) => {
    setSaving(true);
    try {
      await createPin(value, biometric);
      toast.success('App lock is on');
    } catch {
      setSaving(false);
      toast.error('Could not save your PIN. Please try again.');
    }
  };
  const chosen = async (value: string) => {
    if (await biometricsAvailable()) setPin(value);
    else await finish(value, false);
  };
  const skip = () => skipPin().catch(() => toast.error('Could not save. Please try again.'));

  if (pin) {
    return (
      <Screen>
        <View className="mt-16 items-center">
          <IconBubble name="finger-print" size={88} />
          <AppText variant="title" className="mt-5">Unlock faster</AppText>
          <AppText variant="muted" className="mb-8 mt-2 text-center">Use your fingerprint or face. Your PIN stays as the backup.</AppText>
          <Button className="self-stretch" title="Enable biometrics" loading={saving} onPress={async () => (await promptBiometric('Enable biometric unlock')) && finish(pin, true)} />
          <Button className="mt-3 self-stretch" variant="outline" title="Not now" disabled={saving} onPress={() => finish(pin, false)} />
        </View>
      </Screen>
    );
  }
  return (
    <Screen>
      <View className="mb-6 mt-6 items-center">
        <IconBubble name="shield-checkmark" size={72} />
        <AppText variant="title" className="mt-4">Secure your account</AppText>
        <AppText variant="muted" className="mt-1 text-center">
          Salary and personal details are protected with an app lock.{required ? ' It is required for your role.' : ''}
        </AppText>
      </View>
      <NewPinForm onDone={chosen} />
      {!required && <Button className="mt-5" variant="soft" title="Skip for now" onPress={skip} />}
      <Button className="mt-3" variant="outline" title="Sign out" onPress={logout} />
    </Screen>
  );
}
