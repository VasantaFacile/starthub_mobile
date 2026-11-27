import { useRef, useState } from 'react';
import { PIN_LENGTH } from './policy';

/** Collects digits and submits automatically once the PIN is complete. */
export function usePinEntry(onComplete: (pin: string) => Promise<string | void>) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const running = useRef(false);

  const onChange = async (next: string) => {
    if (running.current) return;
    setError('');
    setValue(next);
    if (next.length < PIN_LENGTH) return;
    running.current = true;
    setBusy(true);
    try {
      setError((await onComplete(next)) ?? '');
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      running.current = false;
      setBusy(false);
      setValue('');
    }
  };
  return { value, error, disabled: busy, onChange, length: PIN_LENGTH };
}
