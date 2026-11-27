import { useState } from 'react';
import { View } from 'react-native';
import { AppText, PinPad } from '@/components/ui';
import { isWeakPin, PIN_LENGTH } from './policy';
import { usePinEntry } from './usePinEntry';

/** "Choose a PIN" then "confirm it". Used by first-time setup and Change PIN. */
export function NewPinForm({ onDone }: { onDone: (pin: string) => Promise<void> | void }) {
  const [first, setFirst] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const entry = usePinEntry(async (pin) => {
    setNotice('');
    if (first === null) {
      if (isWeakPin(pin)) return 'Too easy to guess. Avoid repeats and sequences.';
      setFirst(pin);
      return;
    }
    if (pin !== first) {
      setFirst(null);
      setNotice('PINs did not match. Start again.');
      return;
    }
    await onDone(pin);
  });
  return (
    <View className="items-center">
      <AppText variant="heading">{first === null ? `Choose a ${PIN_LENGTH}-digit PIN` : 'Confirm your PIN'}</AppText>
      <AppText variant="muted" className="mb-6 mt-1 text-center">
        {first === null ? 'You will use it to unlock the app.' : 'Enter the same PIN again.'}
      </AppText>
      <PinPad {...entry} error={entry.error || notice} />
    </View>
  );
}
