import { useNavigation } from '@react-navigation/native';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { Screen } from '@/components/layout/Screen';
import { AppText, Button, Input, toast } from '@/components/ui';
import { getErrorMessage } from '@/core/api/client';
import { authApi } from './api';

export function ForgotPasswordScreen() {
  const navigation = useNavigation();
  const [email, setEmail] = useState('');
  const send = useMutation({
    mutationFn: authApi.forgotPassword,
    onSuccess: () => {
      toast.success('If the account exists, a reset link has been sent.');
      navigation.goBack();
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
  return (
    <Screen title="Reset password" back>
      <AppText variant="muted" className="mb-4">Enter your work email and we will send you a reset link.</AppText>
      <Input label="Email" icon="mail-outline" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <Button title="Send reset link" loading={send.isPending} disabled={!email.includes('@')} onPress={() => send.mutate(email.trim())} />
    </Screen>
  );
}
