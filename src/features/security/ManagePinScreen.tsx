import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { useState } from 'react';
import { View } from 'react-native';
import type { RootStackParamList } from '@/app/navigation/types';
import { ProtectedScreen } from '@/components/layout/ProtectedScreen';
import { AppText, PinPad, toast } from '@/components/ui';
import { logout } from '@/features/auth/session';
import { useAuth } from '@/features/auth/useAuth';
import { useAppSelector } from '@/core/store/hooks';
import { checkPin, createPin, updateLock } from './lockService';
import { NewPinForm } from './NewPinForm';
import { isPinRequired, MAX_ATTEMPTS } from './policy';
import { usePinEntry } from './usePinEntry';

/** Set, change or turn off the PIN. Anything that changes an existing PIN asks for it first. */
export function ManagePinScreen() {
  const { mode } = useRoute<RouteProp<RootStackParamList, 'ManagePin'>>().params;
  const navigation = useNavigation();
  const { user } = useAuth();
  const config = useAppSelector((s) => s.security.config);
  const [verified, setVerified] = useState(false);
  const needsCurrent = !!config?.hasPin && !verified;
  const done = (message: string) => {
    toast.success(message);
    navigation.goBack();
  };

  const current = usePinEntry(async (pin) => {
    const result = await checkPin(pin);
    if (!result.ok) {
      if (result.remaining > 0) return `Wrong PIN. ${result.remaining} left.`;
      toast.error(`Signed out after ${MAX_ATTEMPTS} wrong PIN attempts.`);
      await logout();
      return;
    }
    if (mode === 'remove') {
      if (!user || isPinRequired(user.role)) return 'Your role requires a PIN.';
      await updateLock({ pin: null, biometric: false });
      done('App lock turned off');
    } else setVerified(true);
  });

  return (
    <ProtectedScreen title={mode === 'remove' ? 'Turn off app lock' : config?.hasPin ? 'Change PIN' : 'Set PIN'} back>
      <View className="items-center pt-4">
        {needsCurrent ? (
          <>
            <AppText variant="heading" className="mb-6">Enter your current PIN</AppText>
            <PinPad {...current} />
          </>
        ) : (
          <NewPinForm
            onDone={async (pin) => {
              await createPin(pin, !!config?.biometric);
              done('PIN saved');
            }}
          />
        )}
      </View>
    </ProtectedScreen>
  );
}
