import * as LocalAuthentication from 'expo-local-authentication';
import { Platform } from 'react-native';
import { store } from '@/app/store';
import { runExternalFlow } from './externalFlow';
import { hashPin, LockRecord, lockStore, matchesPin } from './lockStore';
import { DEFAULT_AUTO_LOCK_SEC, MAX_ATTEMPTS } from './policy';
import { configChanged, lockChanged, securityReset } from './securitySlice';

const publish = ({ pin, biometric, autoLockSec }: LockRecord) =>
  store.dispatch(configChanged({ hasPin: !!pin, biometric, autoLockSec }));

async function save(record: LockRecord) {
  await lockStore.write(record);
  publish(record);
}

const currentUserId = () => {
  const id = store.getState().auth.session?.user.id;
  if (!id) throw new Error('Not signed in');
  return id;
};

/** Called on app start for a saved session. Returns false if the session must not be trusted. */
export async function loadLock(userId: string): Promise<boolean> {
  try {
    const record = await lockStore.read();
    if (!record || record.userId !== userId) return true; // setup screen will be shown
    // The app may have been closed right after the last wrong attempt.
    if (record.failedAttempts >= MAX_ATTEMPTS) return false;
    publish(record);
    if (record.pin) store.dispatch(lockChanged(true));
    return true;
  } catch {
    return false;
  }
}

export async function clearLock() {
  store.dispatch(securityReset());
  try {
    await lockStore.clear();
  } catch {
    // The record is tied to a user id and is replaced at the next sign in.
  }
}

export async function createPin(pin: string, biometric: boolean) {
  const old = await lockStore.read();
  await save({
    userId: currentUserId(),
    pin: await hashPin(pin),
    biometric,
    autoLockSec: old?.autoLockSec ?? DEFAULT_AUTO_LOCK_SEC,
    failedAttempts: 0,
  });
}

export const skipPin = () =>
  save({ userId: currentUserId(), pin: null, biometric: false, autoLockSec: DEFAULT_AUTO_LOCK_SEC, failedAttempts: 0 });

export async function updateLock(change: Partial<Pick<LockRecord, 'biometric' | 'autoLockSec' | 'pin'>>) {
  const record = await lockStore.read();
  if (record) await save({ ...record, ...change });
}

export type PinResult = { ok: true } | { ok: false; remaining: number };

/** Every PIN check goes through here so that attempts are always counted. */
export async function checkPin(pin: string): Promise<PinResult> {
  const record = await lockStore.read();
  if (!record?.pin) return { ok: false, remaining: 0 };
  // Count first, so closing the app during the check does not give a free guess.
  const failedAttempts = record.failedAttempts + 1;
  await lockStore.write({ ...record, failedAttempts });
  if (failedAttempts <= MAX_ATTEMPTS && (await matchesPin(pin, record.pin))) {
    await lockStore.write({ ...record, failedAttempts: 0 });
    return { ok: true };
  }
  return { ok: false, remaining: Math.max(0, MAX_ATTEMPTS - failedAttempts) };
}

export async function biometricsAvailable() {
  if (Platform.OS === 'web') return false;
  try {
    return (await LocalAuthentication.hasHardwareAsync()) && (await LocalAuthentication.isEnrolledAsync());
  } catch {
    return false;
  }
}

/** Biometrics only: the backup is the app PIN, not the phone passcode. */
export async function promptBiometric(promptMessage: string) {
  try {
    const result = await runExternalFlow(() =>
      LocalAuthentication.authenticateAsync({ promptMessage, cancelLabel: 'Use PIN', disableDeviceFallback: true }),
    );
    return result.success;
  } catch {
    return false;
  }
}
