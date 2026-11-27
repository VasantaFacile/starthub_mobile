import { useNavigation } from '@react-navigation/native';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Screen } from '@/components/layout/Screen';
import { AppText, Button, Card, Chips, Icon, Input } from '@/components/ui';
import { getErrorMessage } from '@/core/api/client';
import { API_CONFIG } from '@/core/api/config';
import { DEMO_PASSWORD } from '@/core/api/mock/adapter';
import type { Role } from '@/core/types';
import { capitalize } from '@/core/utils/format';
import { colors } from '@/core/theme/colors';
import { authApi } from './api';
import { startSession } from './session';

const ROLES: Role[] = ['employee', 'manager', 'hr', 'admin'];

export function LoginScreen() {
  const navigation = useNavigation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const login = useMutation({ mutationFn: authApi.login, onSuccess: startSession });
  const submit = () => {
    if (email.trim() && password) login.mutate({ email: email.trim(), password });
  };

  return (
    <Screen>
      <View className="mb-8 mt-10 items-center">
        <View className="h-20 w-20 items-center justify-center rounded-3xl bg-primary">
          <Icon name="home-outline" size={40} color={colors.surface} />
        </View>
        <AppText variant="title" className="mt-4">Startup Hub</AppText>
        <AppText variant="muted" className="mt-1">Sign in to your workspace</AppText>
      </View>
      <Input label="Email" icon="mail-outline" value={email} onChangeText={setEmail} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" autoComplete="email" placeholder="you@company.com" />
      <Input label="Password" icon="lock-closed-outline" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" placeholder="Enter password" onSubmitEditing={submit} returnKeyType="go" />
      <Pressable accessibilityRole="button" hitSlop={10} onPress={() => navigation.navigate('ForgotPassword')} className="mb-4 self-end">
        <AppText className="font-semibold text-primary-dark">Forgot password?</AppText>
      </Pressable>
      {login.isError && <AppText className="mb-3 text-center text-danger-dark">{getErrorMessage(login.error)}</AppText>}
      <Button title="Sign in" onPress={submit} loading={login.isPending} disabled={!email.trim() || !password} />
      {API_CONFIG.useMock && (
        <Card className="mt-8">
          <AppText variant="subheading">Demo accounts</AppText>
          <AppText variant="caption" className="mb-3">Dummy data mode. Tap a role to fill in the form.</AppText>
          <Chips
            options={ROLES.map((r) => ({ value: r, label: r === 'hr' ? 'HR' : capitalize(r) }))}
            value={email.split('@')[0] as Role}
            onChange={(r) => {
              setEmail(`${r}@example.com`);
              setPassword(DEMO_PASSWORD);
            }}
          />
        </Card>
      )}
    </Screen>
  );
}
