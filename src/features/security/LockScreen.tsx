import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, Button, IconBubble, PinPad, toast } from '@/components/ui';
import { useAppDispatch, useAppSelector } from '@/core/store/hooks';
import { logout } from '@/features/auth/session';
import { biometricsAvailable, checkPin, promptBiometric } from './lockService';
import { MAX_ATTEMPTS } from './policy';
import { lockChanged } from './securitySlice';
import { usePinEntry } from './usePinEntry';

export function LockScreen() {
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();
  const name = useAppSelector((s) => s.auth.session?.user.name.split(' ')[0]);
  const wantsBiometric = useAppSelector((s) => !!s.security.config?.biometric);
  const [canUseBiometric, setCanUseBiometric] = useState(false);
  const prompting = useRef(false);

  const useBiometric = useCallback(async () => {
    if (prompting.current || AppState.currentState !== 'active') return;
    prompting.current = true;
    if (await promptBiometric('Unlock Startup Hub')) dispatch(lockChanged(false));
    prompting.current = false;
  }, [dispatch]);

  useEffect(() => {
    if (!wantsBiometric) return;
    void biometricsAvailable().then((ok) => {
      setCanUseBiometric(ok);
      if (ok) void useBiometric();
    });
  }, [wantsBiometric, useBiometric]);

  const entry = usePinEntry(async (pin) => {
    const result = await checkPin(pin);
    if (result.ok) {
      dispatch(lockChanged(false));
      return;
    }
    if (result.remaining === 0) {
      toast.error(`Signed out after ${MAX_ATTEMPTS} wrong PIN attempts.`);
      await logout();
      return;
    }
    return `Wrong PIN. ${result.remaining} attempt${result.remaining === 1 ? '' : 's'} left.`;
  });

  return (
    <ScrollView className="flex-1 bg-canvas" contentContainerStyle={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 24, paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }}>
      <IconBubble name="lock-closed" size={72} />
      <AppText variant="title" className="mt-4">Welcome back{name ? `, ${name}` : ''}</AppText>
      <AppText variant="muted" className="mb-6 mt-1">Enter your PIN to unlock</AppText>
      <PinPad {...entry} extra={canUseBiometric ? { icon: 'finger-print', label: 'Use biometrics', onPress: useBiometric } : undefined} />
      <View className="mt-5">
        <Button title="Forgot PIN? Sign in again" variant="soft" small onPress={logout} />
      </View>
    </ScrollView>
  );
}
