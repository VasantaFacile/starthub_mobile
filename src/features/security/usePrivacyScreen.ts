import * as ScreenCapture from 'expo-screen-capture';
import { useEffect } from 'react';
import { Platform } from 'react-native';

const KEY = 'starthub';

/**
 * Hides the app in the recent-apps preview. On Android this uses FLAG_SECURE,
 * which also blocks screenshots and screen recording.
 */
export function usePrivacyScreen(enabled: boolean) {
  useEffect(() => {
    if (!enabled || Platform.OS === 'web') return;
    const ignore = () => {};
    if (Platform.OS === 'ios') {
      ScreenCapture.enableAppSwitcherProtectionAsync(1).catch(ignore);
      return () => void ScreenCapture.disableAppSwitcherProtectionAsync().catch(ignore);
    }
    ScreenCapture.preventScreenCaptureAsync(KEY).catch(ignore);
    return () => void ScreenCapture.allowScreenCaptureAsync(KEY).catch(ignore);
  }, [enabled]);
}
