import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

export interface LockRecord {
  userId: string;
  /** Null when an employee chose to skip the PIN. */
  pin: { salt: string; hash: string } | null;
  biometric: boolean;
  autoLockSec: number;
  failedAttempts: number;
}

const KEY = 'starthub.lock';
const web = Platform.OS === 'web'; // development preview only

/**
 * Unlike the general storage helper these functions throw on failure, so a
 * read error can never be mistaken for "no PIN set".
 */
export const lockStore = {
  async read(): Promise<LockRecord | null> {
    const raw = web ? globalThis.localStorage.getItem(KEY) : await SecureStore.getItemAsync(KEY);
    return raw ? (JSON.parse(raw) as LockRecord) : null;
  },
  async write(record: LockRecord) {
    const raw = JSON.stringify(record);
    if (web) globalThis.localStorage.setItem(KEY, raw);
    else await SecureStore.setItemAsync(KEY, raw, { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY });
  },
  async clear() {
    if (web) globalThis.localStorage.removeItem(KEY);
    else await SecureStore.deleteItemAsync(KEY);
  },
};

const digest = (salt: string, pin: string) =>
  Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${pin}`);

/** The PIN itself is never stored. */
export async function hashPin(pin: string) {
  const bytes = await Crypto.getRandomBytesAsync(16);
  const salt = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return { salt, hash: await digest(salt, pin) };
}
export const matchesPin = async (pin: string, stored: { salt: string; hash: string }) =>
  (await digest(stored.salt, pin)) === stored.hash;
