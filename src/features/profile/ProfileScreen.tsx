import { useMutation, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { View } from 'react-native';
import { ProtectedScreen } from '@/components/layout/ProtectedScreen';
import { AppText, Avatar, Button, Input, ListRow, QueryView, SectionTitle, toast } from '@/components/ui';
import { getErrorMessage, http } from '@/core/api/client';
import { ENDPOINTS } from '@/core/api/endpoints';
import { useAppDispatch } from '@/core/store/hooks';
import type { User } from '@/core/types';
import { formatDate } from '@/core/utils/date';
import { userUpdated } from '@/features/auth/authSlice';
import { saveSession } from '@/features/auth/session';

type Editable = Pick<User, 'name' | 'phone' | 'address' | 'emergencyContact'>;
const phoneOk = (v: string) => /^\+?[\d\s-]{8,16}$/.test(v.trim());

function ProfileForm({ user }: { user: User }) {
  const dispatch = useAppDispatch();
  const [draft, setDraft] = useState<Editable | null>(null);
  const save = useMutation({
    mutationFn: (body: Editable) => http.put<User>(ENDPOINTS.me, body),
    onSuccess: (updated) => {
      dispatch(userUpdated(updated));
      saveSession();
      setDraft(null);
      toast.success('Profile updated');
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
  const set = (key: keyof Editable) => (value: string) => setDraft((d) => d && { ...d, [key]: value });
  const value = draft ?? user;
  const valid = !!value.name.trim() && phoneOk(value.phone) && phoneOk(value.emergencyContact);

  return (
    <>
      <View className="items-center">
        <Avatar name={user.name} size={88} />
        <AppText variant="title" className="mt-3">{user.name}</AppText>
        <AppText variant="muted">{user.designation} · {user.department}</AppText>
      </View>
      <SectionTitle title="Personal details" action={draft ? 'Cancel' : 'Edit'} onAction={() => setDraft(draft ? null : { name: user.name, phone: user.phone, address: user.address, emergencyContact: user.emergencyContact })} />
      <Input label="Full name" icon="person-outline" editable={!!draft} value={value.name} onChangeText={set('name')} />
      <Input label="Phone" icon="call-outline" editable={!!draft} value={value.phone} onChangeText={set('phone')} keyboardType="phone-pad" error={draft && !phoneOk(value.phone) ? 'Enter a valid phone number.' : undefined} />
      <Input label="Address" icon="location-outline" editable={!!draft} value={value.address} onChangeText={set('address')} />
      <Input label="Emergency contact" icon="medkit-outline" editable={!!draft} value={value.emergencyContact} onChangeText={set('emergencyContact')} keyboardType="phone-pad" error={draft && !phoneOk(value.emergencyContact) ? 'Enter a valid phone number.' : undefined} />
      {draft && <Button title="Save changes" disabled={!valid} loading={save.isPending} onPress={() => save.mutate(draft)} />}
      <SectionTitle title="Work details" />
      <View className="rounded-2xl border border-line bg-surface px-4">
        <ListRow icon="mail-outline" title={user.email} subtitle="Work email" />
        <ListRow divider icon="business-outline" title={user.company} subtitle={user.plan} />
        <ListRow divider icon="calendar-outline" title={formatDate(user.joinedOn)} subtitle="Joined on" />
        <ListRow divider icon="gift-outline" title={formatDate(user.dateOfBirth)} subtitle="Date of birth" />
      </View>
    </>
  );
}

export function ProfileScreen() {
  const query = useQuery({ queryKey: ['me'], queryFn: () => http.get<User>(ENDPOINTS.me) });
  return (
    <ProtectedScreen title="My profile" back>
      <QueryView query={query}>{(user) => <ProfileForm user={user} />}</QueryView>
    </ProtectedScreen>
  );
}
