import { focusManager, QueryClientProvider } from '@tanstack/react-query';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { AppState, Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { ToastHost } from '@/components/ui';
import { queryClient } from '@/core/query/queryClient';
import { restoreSession } from '@/features/auth/session';
import { LockGate } from '@/features/security/LockGate';
import { RootNavigator } from './navigation/RootNavigator';
import { store } from './store';

// Keep the splash screen up until the saved session has been checked.
void SplashScreen.preventAutoHideAsync();

export default function App() {
  useEffect(() => {
    // Always hide the splash, even if restoring fails.
    void restoreSession().finally(() => SplashScreen.hide());
    if (Platform.OS === 'web') return;
    // Refetch stale data when the app returns to the foreground.
    const sub = AppState.addEventListener('change', (s) => focusManager.setFocused(s === 'active'));
    return () => sub.remove();
  }, []);

  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <SafeAreaProvider>
          <View className="flex-1 bg-canvas">
            <LockGate>
              <RootNavigator />
            </LockGate>
            <ToastHost />
          </View>
          <StatusBar style="dark" />
        </SafeAreaProvider>
      </QueryClientProvider>
    </Provider>
  );
}
