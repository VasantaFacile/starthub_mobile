import { store } from '@/app/store';
import { setAuthBridge } from '@/core/api/client';
import { queryClient } from '@/core/query/queryClient';
import { storage } from '@/core/storage/storage';
import { clearLock, loadLock } from '@/features/security/lockService';
import { loadSettings } from '@/features/settings/settingsSlice';
import { authApi } from './api';
import { Session, signedIn, signedOut, tokensRefreshed } from './authSlice';

const KEY = 'starthub.session';

const persist = () => {
  const { session } = store.getState().auth;
  if (session) void storage.set(KEY, session);
};

export async function startSession(session: Session) {
  queryClient.clear();
  // A fresh password sign in always starts with a new PIN.
  await clearLock();
  store.dispatch(signedIn(session));
  await storage.set(KEY, session);
}

export async function endSession() {
  await storage.remove(KEY);
  store.dispatch(signedOut());
  await clearLock();
  queryClient.clear();
}

export async function logout() {
  try {
    await authApi.logout();
  } catch {
    // Sign out locally even if the server cannot be reached.
  }
  await endSession();
}

export const saveSession = persist;

export async function restoreSession() {
  setAuthBridge({
    getTokens: () => store.getState().auth.session,
    onTokens: (tokens) => {
      store.dispatch(tokensRefreshed(tokens));
      persist();
    },
    onSessionExpired: () => void endSession(),
  });
  await loadSettings(store.dispatch);
  const session = await storage.get<Session>(KEY);
  // The lock is loaded first, so protected content never shows before it.
  if (session && (await loadLock(session.user.id))) store.dispatch(signedIn(session));
  else await endSession();
}
