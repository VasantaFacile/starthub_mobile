import { ReactNode, useEffect } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { Icon } from '@/components/ui';
import { useAppSelector } from '@/core/store/hooks';
import { colors } from '@/core/theme/colors';
import { useAuth } from '@/features/auth/useAuth';
import { LockScreen } from './LockScreen';
import { PinSetupScreen } from './PinSetupScreen';
import { isPinRequired } from './policy';
import { useAutoLock } from './useAutoLock';
import { usePrivacyScreen } from './usePrivacyScreen';

/**
 * Wraps the whole app. The lock is drawn over the navigator, so the user comes
 * back to the same screen (with any half-filled form) after unlocking.
 */
export function LockGate({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { config, locked, covered } = useAppSelector((s) => s.security);
  const privacy = useAppSelector((s) => s.settings.privacyScreen);
  useAutoLock();
  usePrivacyScreen(!!user && privacy);

  const needsSetup = !!user && (!config || (isPinRequired(user.role) && !config.hasPin));
  const blocked = !!user && (locked || needsSetup);

  useEffect(() => {
    if (!blocked) return;
    // Stop the Android back button from navigating behind the lock.
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => subscription.remove();
  }, [blocked]);

  return (
    <View className="flex-1 bg-canvas">
      <View
        className="flex-1"
        style={blocked ? { opacity: 0 } : undefined}
        pointerEvents={blocked ? 'none' : 'auto'}
        aria-hidden={blocked}
        importantForAccessibility={blocked ? 'no-hide-descendants' : 'auto'}
      >
        {children}
      </View>
      {blocked && <View style={styles.overlay}>{locked ? <LockScreen /> : <PinSetupScreen />}</View>}
      {!!user && covered && (
        <View style={styles.overlay} className="items-center justify-center bg-canvas">
          <Icon name="lock-closed" size={48} color={colors.primary.DEFAULT} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, zIndex: 10, elevation: 10 },
});
