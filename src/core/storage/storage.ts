import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/** Encrypted storage on device; localStorage on web (development preview only). */
const web = Platform.OS === 'web';

export const storage = {
  async get<T>(key: string): Promise<T | null> {
    try {
      const raw = web ? globalThis.localStorage?.getItem(key) : await SecureStore.getItemAsync(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  },
  async set(key: string, value: unknown) {
    try {
      const raw = JSON.stringify(value);
      if (web) globalThis.localStorage?.setItem(key, raw);
      else await SecureStore.setItemAsync(key, raw);
    } catch {
      // Persisting is best effort.
    }
  },
  async remove(key: string) {
    try {
      if (web) globalThis.localStorage?.removeItem(key);
      else await SecureStore.deleteItemAsync(key);
    } catch {
      // ignore
    }
  },
};
