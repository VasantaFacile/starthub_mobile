import { useNavigation } from '@react-navigation/native';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { ProtectedScreen } from '@/components/layout/ProtectedScreen';
import { Button, Input, toast } from '@/components/ui';
import { getErrorMessage } from '@/core/api/client';
import { authApi } from '@/features/auth/api';

export function ChangePasswordScreen() {
  const navigation = useNavigation();
  const [currentPassword, setCurrent] = useState('');
  const [newPassword, setNew] = useState('');
  const [confirm, setConfirm] = useState('');
  const change = useMutation({
    mutationFn: authApi.changePassword,
    onSuccess: () => {
      toast.success('Password updated');
      navigation.goBack();
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
  const tooShort = !!newPassword && newPassword.length < 8;
  const mismatch = !!confirm && confirm !== newPassword;
  return (
    <ProtectedScreen title="Change password" back>
      <Input label="Current password" secureTextEntry value={currentPassword} onChangeText={setCurrent} autoCapitalize="none" />
      <Input label="New password" secureTextEntry value={newPassword} onChangeText={setNew} autoCapitalize="none" error={tooShort ? 'Use at least 8 characters.' : undefined} />
      <Input label="Confirm new password" secureTextEntry value={confirm} onChangeText={setConfirm} autoCapitalize="none" error={mismatch ? 'Passwords do not match.' : undefined} />
      <Button title="Update password" loading={change.isPending} disabled={!currentPassword || newPassword.length < 8 || confirm !== newPassword} onPress={() => change.mutate({ currentPassword, newPassword })} />
    </ProtectedScreen>
  );
}
