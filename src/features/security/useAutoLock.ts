import { useEffect } from 'react';
import { AppState, Keyboard } from 'react-native';
import { store } from '@/app/store';
import { isExternalFlowActive } from './externalFlow';
import { EXTERNAL_FLOW_GRACE_SEC, shouldLock } from './policy';
import { coverChanged, lockChanged } from './securitySlice';

/** Locks the app when it returns after being in the background for too long. */
export function useAutoLock() {
  useEffect(() => {
    let left: { at: number; allowedSec: number } | null = null;
    const subscription = AppState.addEventListener('change', (state) => {
      const { auth, security } = store.getState();
      if (auth.status !== 'signedIn') {
        left = null;
        store.dispatch(coverChanged(false));
        return;
      }
      if (state === 'active') {
        if (left && security.config?.hasPin && shouldLock(left.at, Date.now(), left.allowedSec)) {
          Keyboard.dismiss();
          store.dispatch(lockChanged(true));
        }
        left = null;
        store.dispatch(coverChanged(false));
        return;
      }
      // 'inactive' (iOS app switcher, system prompts) only hides content.
      if (!isExternalFlowActive()) store.dispatch(coverChanged(true));
      if (state === 'background' && !left) {
        const chosen = security.config?.autoLockSec ?? 0;
        left = { at: Date.now(), allowedSec: isExternalFlowActive() ? Math.max(chosen, EXTERNAL_FLOW_GRACE_SEC) : chosen };
      }
    });
    return () => subscription.remove();
  }, []);
}
